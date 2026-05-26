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
import { ShieldAlert, MapPin, XCircle, MessageCircle, Phone } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

function buildWhatsAppMessage(lat: number | null, lng: number | null) {
  const loc =
    lat && lng
      ? `\nMy location: https://maps.google.com/?q=${lat},${lng}`
      : "";
  return encodeURIComponent(
    `EMERGENCY ALERT! I need immediate help. I triggered my SOS panic button on SafeGuard.${loc}\nPlease respond or call emergency services immediately.`
  );
}

function normalizePhone(phone: string) {
  return phone.replace(/[\s\-().+]/g, "");
}

export default function SOS() {
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [whatsappOpened, setWhatsappOpened] = useState(false);
  const [twilioStatus, setTwilioStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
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
      navigator.geolocation.getCurrentPosition(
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

  const initiateSos = () => setCountdown(3);
  const cancelSos = () => setCountdown(null);

  const openWhatsAppLinks = (alertId: number) => {
    if (!contacts || contacts.length === 0) return;
    const msg = buildWhatsAppMessage(coords?.lat ?? null, coords?.lng ?? null);
    contacts.forEach((contact, i) => {
      const phone = normalizePhone(contact.phone);
      setTimeout(() => {
        window.open(`https://wa.me/${phone}?text=${msg}`, "_blank");
      }, i * 600);
    });
    setWhatsappOpened(true);
  };

  const sendTwilioNotification = async (alertId: number) => {
    if (!contacts || contacts.length === 0) return;
    setTwilioStatus("sending");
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
        setTwilioStatus("sent");
      } else {
        setTwilioStatus("failed");
      }
    } catch {
      setTwilioStatus("failed");
    }
  };

  const fireSos = () => {
    triggerSosMutation.mutate(
      {
        data: {
          latitude: coords?.lat,
          longitude: coords?.lng,
          message: "EMERGENCY: User triggered SOS panic button.",
        },
      },
      {
        onSuccess: (alert) => {
          toast({
            variant: "destructive",
            title: "SOS Activated!",
            description: "Opening WhatsApp for all your emergency contacts.",
          });
          queryClient.invalidateQueries({ queryKey: getListAlertsQueryKey() });
          openWhatsAppLinks(alert.id);
          sendTwilioNotification(alert.id);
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
          toast({ title: "Alert Resolved", description: "You are now marked safe." });
          queryClient.invalidateQueries({ queryKey: getListAlertsQueryKey() });
          setWhatsappOpened(false);
          setTwilioStatus("idle");
        },
      }
    );
  };

  return (
    <div className="flex flex-col items-center max-w-2xl mx-auto space-y-10 pb-16">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-extrabold text-destructive">Emergency SOS</h1>
        <p className="text-muted-foreground">
          Tap the button — your contacts will be alerted via WhatsApp instantly.
        </p>
        {coords && (
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground bg-muted py-1 px-3 rounded-full mt-4 w-fit mx-auto">
            <MapPin className="w-4 h-4" />
            Location: {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}
          </div>
        )}
        {contacts && contacts.length > 0 && (
          <p className="text-sm text-muted-foreground">
            {contacts.length} emergency contact{contacts.length > 1 ? "s" : ""} will be notified
          </p>
        )}
        {contacts?.length === 0 && (
          <p className="text-sm text-amber-600 font-medium">
            No emergency contacts added yet — add contacts first!
          </p>
        )}
      </div>

      <div className="relative flex items-center justify-center">
        {countdown !== null && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-background/80 backdrop-blur-sm rounded-full w-80 h-80">
            <div className="text-7xl font-bold text-destructive mb-4 animate-pulse">{countdown}</div>
            <Button variant="outline" size="lg" onClick={cancelSos} className="text-xl">
              CANCEL
            </Button>
          </div>
        )}

        <button
          onClick={initiateSos}
          disabled={activeAlerts.length > 0 || triggerSosMutation.isPending}
          data-testid="button-sos"
          className={`w-72 h-72 rounded-full shadow-[0_0_80px_rgba(239,68,68,0.6)] flex flex-col items-center justify-center transition-all duration-200 ${
            activeAlerts.length > 0 || triggerSosMutation.isPending
              ? "bg-muted cursor-not-allowed"
              : "bg-destructive hover:bg-destructive/90 hover:scale-105 active:scale-95 cursor-pointer"
          }`}
        >
          <ShieldAlert className="w-24 h-24 text-destructive-foreground mb-2" />
          <span className="text-3xl font-black text-destructive-foreground">
            {activeAlerts.length > 0 ? "SOS ACTIVE" : "SOS"}
          </span>
          {triggerSosMutation.isPending && (
            <span className="text-sm text-destructive-foreground mt-1 opacity-80">Sending...</span>
          )}
        </button>
      </div>

      {/* WhatsApp Status */}
      {whatsappOpened && (
        <Card className="w-full border-green-500 bg-green-50 dark:bg-green-950/20">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <MessageCircle className="w-6 h-6 text-green-600" />
              <div>
                <p className="font-semibold text-green-700 dark:text-green-400">WhatsApp Links Opened</p>
                <p className="text-sm text-muted-foreground">
                  WhatsApp chats opened for {contacts?.length} contact{(contacts?.length ?? 0) > 1 ? "s" : ""}.
                  Send the pre-filled message to alert them.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Twilio Status */}
      {twilioStatus !== "idle" && (
        <Card className={`w-full ${
          twilioStatus === "sent" ? "border-blue-500 bg-blue-50 dark:bg-blue-950/20" :
          twilioStatus === "failed" ? "border-amber-500 bg-amber-50 dark:bg-amber-950/20" :
          "border-muted"
        }`}>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <Phone className="w-6 h-6 text-blue-600" />
              <div>
                {twilioStatus === "sending" && (
                  <>
                    <p className="font-semibold">Sending WhatsApp messages via Twilio...</p>
                    <p className="text-sm text-muted-foreground">Notifying your contacts directly.</p>
                  </>
                )}
                {twilioStatus === "sent" && (
                  <>
                    <p className="font-semibold text-blue-700 dark:text-blue-400">WhatsApp Messages Sent!</p>
                    <p className="text-sm text-muted-foreground">All contacts notified via Twilio.</p>
                  </>
                )}
                {twilioStatus === "failed" && (
                  <>
                    <p className="font-semibold text-amber-700 dark:text-amber-400">Auto-send unavailable</p>
                    <p className="text-sm text-muted-foreground">
                      Add TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN & TWILIO_WHATSAPP_FROM to enable automatic messages.
                    </p>
                  </>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Contacts quick reference */}
      {contacts && contacts.length > 0 && (
        <Card className="w-full">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Phone className="w-4 h-4" /> Your Emergency Contacts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {contacts.map((contact) => (
              <div key={contact.id} className="flex items-center justify-between py-2 border-b last:border-0">
                <div>
                  <p className="font-medium">{contact.name}</p>
                  <p className="text-sm text-muted-foreground">{contact.relationship} · {contact.phone}</p>
                </div>
                <a
                  href={`https://wa.me/${normalizePhone(contact.phone)}?text=${buildWhatsAppMessage(coords?.lat ?? null, coords?.lng ?? null)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid={`button-whatsapp-${contact.id}`}
                  className="flex items-center gap-1 text-green-600 hover:text-green-700 text-sm font-medium"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp
                </a>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Active alert panel */}
      {activeAlerts.length > 0 && (
        <Card className="w-full border-destructive bg-destructive/5">
          <CardHeader>
            <CardTitle className="text-destructive flex items-center gap-2">
              <ShieldAlert className="w-5 h-5" />
              Active Emergency
              <Badge variant="destructive" className="ml-auto animate-pulse">LIVE</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {activeAlerts.map((alert) => (
              <div
                key={alert.id}
                className="flex justify-between items-center bg-card p-4 rounded-lg border border-destructive/20"
              >
                <div>
                  <p className="font-bold">Alert Dispatched</p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(alert.createdAt).toLocaleTimeString()}
                  </p>
                </div>
                <Button
                  variant="outline"
                  className="border-destructive text-destructive hover:bg-destructive hover:text-white"
                  onClick={() => handleResolve(alert.id)}
                  disabled={resolveAlertMutation.isPending}
                  data-testid={`button-resolve-${alert.id}`}
                >
                  <XCircle className="w-4 h-4 mr-2" />
                  Mark Safe
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
