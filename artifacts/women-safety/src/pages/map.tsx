import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { useListAlerts, getListAlertsQueryKey, useListReports, getListReportsQueryKey, useUpdateLocation } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { MapPin, Navigation } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// Fix for default marker icons in Leaflet with bundlers
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const redIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const orangeIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-orange.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

function MapUpdater({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 14);
  }, [center, map]);
  return null;
}

export default function SafetyMap() {
  const [position, setPosition] = useState<[number, number] | null>(null);
  const { data: alerts } = useListAlerts({ query: { queryKey: getListAlertsQueryKey() } });
  const { data: reports } = useListReports({}, { query: { queryKey: getListReportsQueryKey({}) } });
  const updateLocation = useUpdateLocation();
  const { toast } = useToast();

  const locateUser = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          setPosition([lat, lng]);
          updateLocation.mutate({ data: { latitude: lat, longitude: lng } });
        },
        (err) => {
          toast({ variant: "destructive", title: "Location Error", description: err.message });
        }
      );
    } else {
      toast({ variant: "destructive", title: "Geolocation not supported" });
    }
  };

  useEffect(() => {
    locateUser();
  }, []);

  const defaultCenter: [number, number] = [40.7128, -74.0060]; // NY fallback

  return (
    <div className="space-y-4 h-[calc(100vh-10rem)] flex flex-col">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <MapPin className="w-8 h-8 text-primary" />
            Safety Map
          </h1>
          <p className="text-muted-foreground">Real-time alerts and community reports.</p>
        </div>
        <Button onClick={locateUser} variant="outline" className="gap-2">
          <Navigation className="w-4 h-4" />
          Locate Me
        </Button>
      </div>

      <div className="flex-1 rounded-xl overflow-hidden border border-border shadow-md z-0">
        <MapContainer center={position || defaultCenter} zoom={13} style={{ height: "100%", width: "100%" }}>
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; OpenStreetMap contributors'
          />
          {position && (
            <>
              <MapUpdater center={position} />
              <Marker position={position}>
                <Popup>Your current location</Popup>
              </Marker>
            </>
          )}

          {alerts?.map((alert) => 
            alert.latitude && alert.longitude && (
              <Marker key={`alert-${alert.id}`} position={[alert.latitude, alert.longitude]} icon={redIcon}>
                <Popup>
                  <div className="font-bold text-destructive">Emergency SOS</div>
                  <div>User ID: {alert.userId}</div>
                  <div className="text-xs text-muted-foreground mt-1">{new Date(alert.createdAt).toLocaleString()}</div>
                </Popup>
              </Marker>
            )
          )}

          {reports?.map((report) => 
            report.latitude && report.longitude && (
              <Marker key={`report-${report.id}`} position={[report.latitude, report.longitude]} icon={orangeIcon}>
                <Popup>
                  <div className="font-bold text-orange-500">{report.title}</div>
                  <div className="text-sm">{report.description}</div>
                  <div className="text-xs capitalize mt-1 border border-border inline-block px-1 rounded bg-muted">
                    {report.incidentType.replace('_', ' ')}
                  </div>
                </Popup>
              </Marker>
            )
          )}
        </MapContainer>
      </div>
    </div>
  );
}
