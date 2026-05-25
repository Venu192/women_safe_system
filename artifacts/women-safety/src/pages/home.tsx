import { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { ShieldAlert, Bell, Users, MapPin } from "lucide-react";

export default function Home() {
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (isAuthenticated) {
      setLocation("/dashboard");
    }
  }, [isAuthenticated, setLocation]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center space-y-12">
      <div className="space-y-6 max-w-3xl">
        <div className="flex justify-center mb-6">
          <div className="bg-primary/10 p-6 rounded-full">
            <ShieldAlert className="w-20 h-20 text-primary" />
          </div>
        </div>
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight">
          Fearless freedom.<br/>
          <span className="text-primary">Instant protection.</span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          SafeGuard is a mission-critical personal safety network. One tap alerts trusted contacts and local community members when you feel unsafe.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
          <Link href="/register">
            <Button size="lg" className="w-full sm:w-auto text-lg h-14 px-8">
              Create Free Account
            </Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline" className="w-full sm:w-auto text-lg h-14 px-8">
              Sign In
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-12 w-full max-w-5xl text-left">
        <div className="bg-card border border-border p-6 rounded-xl shadow-sm space-y-4">
          <div className="bg-destructive/10 w-12 h-12 rounded-lg flex items-center justify-center">
            <Bell className="text-destructive w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold">One-Tap SOS</h3>
          <p className="text-muted-foreground">
            Instantly broadcast your live location to emergency contacts with a single, unmissable panic button.
          </p>
        </div>
        
        <div className="bg-card border border-border p-6 rounded-xl shadow-sm space-y-4">
          <div className="bg-primary/10 w-12 h-12 rounded-lg flex items-center justify-center">
            <Users className="text-primary w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold">Trusted Network</h3>
          <p className="text-muted-foreground">
            Build your personal safety circle. Contacts receive instant SMS/push notifications when you trigger an alert.
          </p>
        </div>

        <div className="bg-card border border-border p-6 rounded-xl shadow-sm space-y-4">
          <div className="bg-orange-500/10 w-12 h-12 rounded-lg flex items-center justify-center">
            <MapPin className="text-orange-500 w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold">Community Intel</h3>
          <p className="text-muted-foreground">
            View real-time safety reports on the map. Avoid reported harassment areas or suspicious activities.
          </p>
        </div>
      </div>
    </div>
  );
}
