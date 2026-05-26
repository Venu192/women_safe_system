import { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { ShieldAlert, Bell, Users, MapPin, Flame, Heart, Star } from "lucide-react";
import heroBg from "@/assets/hero-candle.png";

export default function Home() {
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (isAuthenticated) {
      setLocation("/dashboard");
    }
  }, [isAuthenticated, setLocation]);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background Image */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${heroBg})` }}
        />
        {/* Dark gradient overlay — left side darker for text, right shows image */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/30" />
        {/* Warm amber glow at bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-amber-950/40 to-transparent" />

        {/* Hero Content */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 py-24 flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1 text-left space-y-8 max-w-2xl">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-amber-500/20 border border-amber-400/40 text-amber-300 px-4 py-2 rounded-full text-sm font-medium backdrop-blur-sm">
              <Flame className="w-4 h-4" />
              Every woman deserves to feel safe
            </div>

            {/* Headline */}
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-white leading-tight">
              Your light<br />
              <span className="text-amber-400">never goes</span><br />
              out.
            </h1>

            <p className="text-xl text-white/80 max-w-xl leading-relaxed">
              SafeGuard stands with you in every moment of darkness.
              One tap sends your location and an emergency alert to everyone who cares for you.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link href="/register">
                <Button
                  size="lg"
                  className="w-full sm:w-auto text-lg h-14 px-10 bg-amber-500 hover:bg-amber-400 text-black font-bold shadow-lg shadow-amber-500/30 border-0"
                >
                  <ShieldAlert className="w-5 h-5 mr-2" />
                  Get Protected — Free
                </Button>
              </Link>
              <Link href="/login">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto text-lg h-14 px-10 border-white/40 text-white hover:bg-white/10 hover:border-white/60 backdrop-blur-sm"
                >
                  Sign In
                </Button>
              </Link>
            </div>

            {/* Trust Badges */}
            <div className="flex items-center gap-6 pt-2">
              <div className="flex items-center gap-1 text-amber-300 text-sm">
                <Star className="w-4 h-4 fill-amber-400" />
                <Star className="w-4 h-4 fill-amber-400" />
                <Star className="w-4 h-4 fill-amber-400" />
                <Star className="w-4 h-4 fill-amber-400" />
                <Star className="w-4 h-4 fill-amber-400" />
                <span className="text-white/60 ml-1">Trusted by thousands</span>
              </div>
              <div className="flex items-center gap-1 text-white/60 text-sm">
                <Heart className="w-4 h-4 text-rose-400 fill-rose-400" />
                Always by your side
              </div>
            </div>
          </div>

          {/* Right side: floating stats card */}
          <div className="flex-shrink-0 hidden lg:block">
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 space-y-4 w-64 shadow-2xl">
              <p className="text-white/60 text-sm font-medium uppercase tracking-wider">Live Protection</p>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-white/80 text-sm">Emergency Contacts</span>
                  <span className="text-amber-400 font-bold">Instant Alert</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-white/80 text-sm">Location Sharing</span>
                  <span className="text-green-400 font-bold">Live</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-white/80 text-sm">WhatsApp Notify</span>
                  <span className="text-blue-400 font-bold">Enabled</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-white/80 text-sm">Community Safety</span>
                  <span className="text-purple-400 font-bold">Active</span>
                </div>
              </div>
              <div className="border-t border-white/10 pt-4">
                <div className="text-center">
                  <p className="text-3xl font-extrabold text-amber-400">24/7</p>
                  <p className="text-white/60 text-xs mt-1">Always watching over you</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/40 animate-bounce">
          <span className="text-xs tracking-widest uppercase">Scroll</span>
          <div className="w-px h-8 bg-white/20" />
        </div>
      </div>

      {/* Features Section */}
      <div className="bg-background py-24 px-6">
        <div className="max-w-6xl mx-auto space-y-16">
          {/* Section heading */}
          <div className="text-center space-y-4">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium">
              <Flame className="w-4 h-4" />
              How SafeGuard protects you
            </div>
            <h2 className="text-4xl md:text-5xl font-extrabold">
              Your safety, <span className="text-primary">always lit.</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto">
              Three powerful layers of protection that activate the moment you need help.
            </p>
          </div>

          {/* Feature Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-card border border-border p-8 rounded-2xl shadow-sm space-y-5 hover:shadow-md hover:border-destructive/30 transition-all duration-300 group">
              <div className="bg-destructive/10 w-14 h-14 rounded-xl flex items-center justify-center group-hover:bg-destructive/20 transition-colors">
                <Bell className="text-destructive w-7 h-7" />
              </div>
              <h3 className="text-2xl font-bold">One-Tap SOS</h3>
              <p className="text-muted-foreground leading-relaxed">
                Press the panic button and your live location immediately reaches every emergency contact via WhatsApp — no typing, no fumbling.
              </p>
            </div>

            <div className="bg-card border border-border p-8 rounded-2xl shadow-sm space-y-5 hover:shadow-md hover:border-primary/30 transition-all duration-300 group">
              <div className="bg-primary/10 w-14 h-14 rounded-xl flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <Users className="text-primary w-7 h-7" />
              </div>
              <h3 className="text-2xl font-bold">Trusted Circle</h3>
              <p className="text-muted-foreground leading-relaxed">
                Add family and friends as emergency contacts. Everyone in your circle gets an instant alert with your precise GPS location.
              </p>
            </div>

            <div className="bg-card border border-border p-8 rounded-2xl shadow-sm space-y-5 hover:shadow-md hover:border-orange-500/30 transition-all duration-300 group">
              <div className="bg-orange-500/10 w-14 h-14 rounded-xl flex items-center justify-center group-hover:bg-orange-500/20 transition-colors">
                <MapPin className="text-orange-500 w-7 h-7" />
              </div>
              <h3 className="text-2xl font-bold">Safety Map</h3>
              <p className="text-muted-foreground leading-relaxed">
                Community-powered safety reports show unsafe areas in real time. Navigate smarter, avoid danger before it finds you.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Final CTA Banner */}
      <div className="relative bg-amber-950 py-20 px-6 overflow-hidden">
        <div className="absolute inset-0 opacity-20"
          style={{ backgroundImage: `url(${heroBg})`, backgroundSize: "cover", backgroundPosition: "center top" }} />
        <div className="absolute inset-0 bg-gradient-to-r from-amber-950/95 via-amber-950/80 to-amber-950/95" />
        <div className="relative z-10 max-w-3xl mx-auto text-center space-y-6">
          <Flame className="w-12 h-12 text-amber-400 mx-auto" />
          <h2 className="text-4xl md:text-5xl font-extrabold text-white">
            Your life is not dark.
          </h2>
          <p className="text-xl text-amber-200/80">
            You carry your own light. Let SafeGuard make sure the world sees it.
          </p>
          <Link href="/register">
            <Button
              size="lg"
              className="mt-4 text-lg h-14 px-12 bg-amber-400 hover:bg-amber-300 text-black font-bold shadow-xl shadow-amber-400/30 border-0"
            >
              Start Your Free Journey
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
