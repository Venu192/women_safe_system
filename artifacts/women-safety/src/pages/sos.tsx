import { useState, useEffect } from "react";
import {
  useTriggerSos,
  useListAlerts,
  getListAlertsQueryKey,
  useResolveAlert,
  useListContacts,
  getListContactsQueryKey,
} from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import {
  ShieldAlert,
  MapPin,
  XCircle,
  MessageCircle,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Phone,
  User,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/auth";

type NotifyStatus = "idle" | "sending" | "sent" | "failed";

interface ContactStatus {
  id: number;
  name: string;
  phone: string;
  relationship: string;
  status: NotifyStatus;
}

function normalizePhone(phone: string) {
  return phone.replace(/[\s\-().+]/g, "");
}

function buildWhatsAppMessage(
  userName: string,
  lat: number | null,
  lng: number | null
) {
  const locationLine =
    lat && lng
      ? `📍 Live Location: https://maps.google.com/?q=${lat},${lng}`
      : "📍 Location: Not available";

  return (
    `🚨 *EMERGENCY SOS ALERT* 🚨\n\n` +
    `*${userName}* is in DANGER and needs immediate help!\n\n` +
    `She pressed the SOS panic button on SafeGuard.\n\n` +
    `${locationLine}\n\n` +
    `⚠️ Please call her immediately or contact emergency services (100/112).\n\n` +
    `— SafeGuard Emergency System`
  );
}

export default function SOS() {
  const { user } = useAuth();
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [contactStatuses, setContactStatuses] = useState<ContactStatus[]>([]);
  const [sosTriggered, setSosTriggered] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const triggerSosMutation = useTriggerSos();
  const resolveAlertMutation = useResolveAlert();

  const { data: alerts } = useListAlerts({
    query: { queryKey: getListAlertsQueryKey(), refetchInterval: 5000 },
  });
  const { data: contacts } = useListContacts({
    query: { queryKey: getListContactsQueryKey() },
  });

  const activeAlerts = alerts?.filter((a) => a.status === "active") || [];

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.watchPosition(
        (pos) => setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => {}
      );
    }
  }, []);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (countdown !== null && countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    } else if (countdown === 0) {
      fireSos();
      setCountdown(null);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const initiateSos = () => {
    if (!contacts || contacts.length === 0) {
      toast({
        variant: "destructive",
        title: "No contacts added",
        description: "Please add emergency contacts first before triggering SOS.",
      });
      return;
    }
    setContactStatuses(
      (contacts ?? []).map((c) => ({
        id: c.id,
        name: c.name,
        phone: c.phone,
        relationship: c.relationship,
        status: "idle",
      }))
    );
    setCountdown(3);
  };

  const cancelSos = () => {
    setCountdown(null);
    setContactStatuses([]);
  };

  const notifyContactsViaWhatsApp = (lat: number | null, lng: number | null) => {
    if (!contacts) return;
    const msg = encodeURIComponent(
      buildWhatsAppMessage(user?.name ?? "A SafeGuard user", lat, lng)
    );
    contacts.forEach((contact, i) => {
      const phone = normalizePhone(contact.phone);
      setTimeout(() => {
        window.open(`https://wa.me/${phone}?text=${msg}`, "_blank");
        setContactStatuses((prev) =>
          prev.map((cs) =>
            cs.id === contact.id ? { ...cs, status: "sent" } : cs
          )
        );
      }, i * 800);
    });
  };

  const notifyViaTwilio = async (alertId: number) => {
    if (!contacts || contacts.length === 0) return;
    setContactStatuses((prev) =>
      prev.map((cs) => ({ ...cs, status: "sending" }))
    );
    try {
      const token = localStorage.getItem("safeguard_token");
      const res = await fetch(`/api/alerts/${alertId}/notify-whatsapp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          latitude: coords?.lat ?? null,
          longitude: coords?.lng ?? null,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.sent > 0) {
          setContactStatuses((prev) =>
            prev.map((cs) => ({ ...cs, status: "sent" }))
          );
        }
      } else {
        notifyContactsViaWhatsApp(coords?.lat ?? null, coords?.lng ?? null);
      }
    } catch {
      notifyContactsViaWhatsApp(coords?.lat ?? null, coords?.lng ?? null);
    }
  };

  const fireSos = () => {
    triggerSosMutation.mutate(
      {
        data: {
          latitude: coords?.lat,
          longitude: coords?.lng,
          message: "EMERGENCY: SOS panic button activated.",
        },
      },
      {
        onSuccess: (alert) => {
          setSosTriggered(true);
          queryClient.invalidateQueries({ queryKey: getListAlertsQueryKey() });
          notifyViaTwilio(alert.id);
          toast({
            variant: "destructive",
            title: "SOS Activated!",
            description: "Notifying all your emergency contacts via WhatsApp.",
          });
        },
        onError: (err: unknown) => {
          const message = err instanceof Error ? err.message : "Unknown error";
          toast({
            variant: "destructive",
            title: "Failed to send SOS",
            description: message,
          });
        },
      }
    );
  };

  const handleResolve = (id: number) => {
    resolveAlertMutation.mutate(
      { id },
      {
        onSuccess: () => {
          toast({ title: "You are marked safe", description: "Emergency alert has been resolved." });
          queryClient.invalidateQueries({ queryKey: getListAlertsQueryKey() });
          setSosTriggered(false);
          setContactStatuses([]);
        },
      }
    );
  };

  const whatsappMessage = buildWhatsAppMessage(
    user?.name ?? "A SafeGuard user",
    coords?.lat ?? null,
    coords?.lng ?? null
  );

  return (
    <div className="flex flex-col items-center max-w-2xl mx-auto space-y-8 pb-16">

      {/* Header */}
      <div className="text-center space-y-2 w-full">
        <h1 className="text-4xl font-extrabold text-destructive tracking-tight">Emergency SOS</h1>
        <p className="text-muted-foreground text-sm">
          Hold the button — WhatsApp alerts will be sent to all your contacts instantly.
        </p>
        <div className="flex flex-wrap justify-center gap-2 mt-3">
          {coords ? (
            <Badge variant="outline" className="gap-1 text-green-600 border-green-300">
              <MapPin className="w-3 h-3" />
              Location acquired
            </Badge>
          ) : (
            <Badge variant="outline" className="gap-1 text-amber-600 border-amber-300">
              <MapPin className="w-3 h-3" />
              Getting location...
            </Badge>
          )}
          <Badge variant="outline" className="gap-1">
            <User className="w-3 h-3" />
            {contacts?.length ?? 0} contacts ready
          </Badge>
        </div>
      </div>

      {/* SOS Button */}
      <div className="relative flex items-center justify-center my-4">
        {countdown !== null && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-background/90 backdrop-blur-sm rounded-full w-72 h-72">
            <p className="text-sm text-muted-foreground mb-2 font-medium">Sending SOS in...</p>
            <div className="text-8xl font-black text-destructive animate-pulse">{countdown}</div>
            <Button variant="outline" size="lg" onClick={cancelSos} className="mt-4 font-bold">
              CANCEL
            </Button>
          </div>
        )}

        <button
          onClick={initiateSos}
          disabled={activeAlerts.length > 0 || triggerSosMutation.isPending}
          data-testid="button-sos"
          className={`w-72 h-72 rounded-full flex flex-col items-center justify-center transition-all duration-200 select-none ${
            activeAlerts.length > 0 || triggerSosMutation.isPending
              ? "bg-muted cursor-not-allowed opacity-60"
              : "bg-destructive shadow-[0_0_80px_rgba(239,68,68,0.55)] hover:shadow-[0_0_100px_rgba(239,68,68,0.75)] hover:scale-105 active:scale-95 cursor-pointer"
          }`}
        >
          <ShieldAlert className="w-20 h-20 text-white mb-3" />
          <span className="text-4xl font-black text-white tracking-widest">
            {activeAlerts.length > 0 ? "ACTIVE" : "SOS"}
          </span>
          <span className="text-white/70 text-xs mt-1 font-medium">
            {activeAlerts.length > 0 ? "Alert is live" : "Tap to alert contacts"}
          </span>
        </button>
      </div>

      {/* Contact notification status (shown after SOS) */}
      {contactStatuses.length > 0 && (
        <Card className="w-full border-destructive/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-green-600" />
              WhatsApp Notification Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {contactStatuses.map((cs) => (
              <div
                key={cs.id}
                className="flex items-center justify-between p-3 rounded-lg border bg-card"
                data-testid={`contact-status-${cs.id}`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center font-bold text-sm">
                    {cs.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{cs.name}</p>
                    <p className="text-xs text-muted-foreground">{cs.relationship} · {cs.phone}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {cs.status === "idle" && (
                    <Badge variant="outline" className="text-xs">Pending</Badge>
                  )}
                  {cs.status === "sending" && (
                    <Badge variant="outline" className="text-xs gap-1 text-amber-600 border-amber-400">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      Sending
                    </Badge>
                  )}
                  {cs.status === "sent" && (
                    <Badge className="text-xs gap-1 bg-green-600 hover:bg-green-700">
                      <CheckCircle2 className="w-3 h-3" />
                      Sent
                    </Badge>
                  )}
                  {cs.status === "failed" && (
                    <Badge variant="destructive" className="text-xs gap-1">
                      <AlertCircle className="w-3 h-3" />
                      Failed
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Active alert resolve panel */}
      {activeAlerts.length > 0 && (
        <Card className="w-full border-destructive bg-destructive/5">
          <CardHeader>
            <CardTitle className="text-destructive flex items-center gap-2 text-base">
              <ShieldAlert className="w-5 h-5" />
              Active Emergency Alert
              <Badge variant="destructive" className="ml-auto animate-pulse text-xs">LIVE</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {activeAlerts.map((alert) => (
              <div key={alert.id} className="flex justify-between items-center bg-card p-4 rounded-lg border border-destructive/20">
                <div>
                  <p className="font-bold text-sm">Alert sent at {new Date(alert.createdAt).toLocaleTimeString()}</p>
                  {alert.latitude && alert.longitude && (
                    <a
                      href={`https://maps.google.com/?q=${alert.latitude},${alert.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-primary underline flex items-center gap-1 mt-1"
                    >
                      <MapPin className="w-3 h-3" /> View location on map
                    </a>
                  )}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-destructive text-destructive hover:bg-destructive hover:text-white"
                  onClick={() => handleResolve(alert.id)}
                  disabled={resolveAlertMutation.isPending}
                  data-testid={`button-resolve-${alert.id}`}
                >
                  <XCircle className="w-4 h-4 mr-1" />
                  I am Safe
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Contacts list (idle state) */}
      {!sosTriggered && (
        <Card className="w-full">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Phone className="w-4 h-4 text-primary" />
              Contacts that will be alerted
            </CardTitle>
          </CardHeader>
          <CardContent>
            {contacts?.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground">
                <User className="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm font-medium">No emergency contacts yet</p>
                <p className="text-xs mt-1">Go to <a href="/contacts" className="text-primary underline">Emergency Contacts</a> to add trusted people.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {contacts?.map((contact) => (
                  <div key={contact.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/40">
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center font-bold text-sm text-primary">
                      {contact.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{contact.name}</p>
                      <p className="text-xs text-muted-foreground">{contact.relationship} · {contact.phone}</p>
                    </div>
                    <MessageCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Message preview */}
      <Card className="w-full bg-[#e7ffd0] dark:bg-green-950/30 border-green-300 dark:border-green-800">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-green-800 dark:text-green-300 flex items-center gap-2">
            <MessageCircle className="w-4 h-4" />
            WhatsApp Message Preview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-white dark:bg-green-900/40 rounded-2xl rounded-tl-none p-3 shadow-sm max-w-xs">
            <pre className="text-xs font-sans whitespace-pre-wrap text-gray-800 dark:text-green-100 leading-relaxed">
              {whatsappMessage}
            </pre>
            <p className="text-right text-[10px] text-muted-foreground mt-1">
              {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
