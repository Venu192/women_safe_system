import { useState, useEffect } from "react";
import { useTriggerSos, useListAlerts, getListAlertsQueryKey, useResolveAlert } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { ShieldAlert, MapPin, XCircle } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SOS() {
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const triggerSosMutation = useTriggerSos();
  const resolveAlertMutation = useResolveAlert();
  
  const { data: alerts } = useListAlerts({
    query: { queryKey: getListAlertsQueryKey(), refetchInterval: 5000 }
  });

  const activeAlerts = alerts?.filter(a => a.status === 'active') || [];

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        },
        (err) => {
          console.error("Geo error:", err);
        }
      );
    }
  }, []);

  useEffect(() => {
    let timer: any;
    if (countdown !== null && countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    } else if (countdown === 0) {
      fireSos();
      setCountdown(null);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const initiateSos = () => {
    setCountdown(3);
  };

  const cancelSos = () => {
    setCountdown(null);
  };

  const fireSos = () => {
    triggerSosMutation.mutate({
      data: {
        latitude: coords?.lat,
        longitude: coords?.lng,
        message: "EMERGENCY: User triggered SOS panic button."
      }
    }, {
      onSuccess: () => {
        toast({
          variant: "destructive",
          title: "SOS Activated!",
          description: "Your contacts and local responders have been notified."
        });
        queryClient.invalidateQueries({ queryKey: getListAlertsQueryKey() });
      },
      onError: (err: any) => {
        toast({
          variant: "destructive",
          title: "Failed to send SOS",
          description: err.message
        });
      }
    });
  };

  const handleResolve = (id: number) => {
    resolveAlertMutation.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "Alert Resolved", description: "The emergency alert has been marked resolved." });
        queryClient.invalidateQueries({ queryKey: getListAlertsQueryKey() });
      }
    });
  };

  return (
    <div className="flex flex-col items-center max-w-2xl mx-auto space-y-12 pb-16">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-extrabold text-destructive">Emergency SOS</h1>
        <p className="text-muted-foreground">Tap the button to instantly notify your trusted contacts.</p>
        {coords && (
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground bg-muted py-1 px-3 rounded-full mt-4 w-fit mx-auto">
            <MapPin className="w-4 h-4" />
            Location acquired: {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}
          </div>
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
          disabled={activeAlerts.length > 0}
          className={`w-72 h-72 rounded-full shadow-[0_0_60px_rgba(239,68,68,0.5)] flex flex-col items-center justify-center transition-all ${
            activeAlerts.length > 0 
              ? "bg-muted cursor-not-allowed" 
              : "bg-destructive hover:bg-destructive/90 hover:scale-105 active:scale-95"
          }`}
        >
          <ShieldAlert className="w-24 h-24 text-destructive-foreground mb-2" />
          <span className="text-3xl font-black text-destructive-foreground">
            {activeAlerts.length > 0 ? "SOS ACTIVE" : "SOS"}
          </span>
        </button>
      </div>

      {activeAlerts.length > 0 && (
        <Card className="w-full border-destructive bg-destructive/5">
          <CardHeader>
            <CardTitle className="text-destructive flex items-center gap-2">
              <ShieldAlert className="w-5 h-5" /> Active Emergency
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {activeAlerts.map(alert => (
              <div key={alert.id} className="flex justify-between items-center bg-card p-4 rounded-lg border border-destructive/20">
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
