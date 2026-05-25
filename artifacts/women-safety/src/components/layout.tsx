import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { ThemeProvider } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import { Moon, Sun, ShieldAlert, Home, LayoutDashboard, Map as MapIcon, Users, FileText, User, Shield, LogOut, Menu } from "lucide-react";
import { useTheme } from "next-themes";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

function ModeToggle() {
  const { setTheme, theme } = useTheme();

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === "light" ? "dark" : "light")}
    >
      <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isAdmin, logout } = useAuth();
  const [location] = useLocation();

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, requiresAuth: true },
    { href: "/sos", label: "SOS", icon: ShieldAlert, requiresAuth: true, danger: true },
    { href: "/map", label: "Safety Map", icon: MapIcon, requiresAuth: true },
    { href: "/contacts", label: "Contacts", icon: Users, requiresAuth: true },
    { href: "/reports", label: "Reports", icon: FileText, requiresAuth: true },
    { href: "/profile", label: "Profile", icon: User, requiresAuth: true },
    { href: "/admin", label: "Admin", icon: Shield, requiresAuth: true, adminOnly: true },
  ];

  const visibleNavItems = navItems.filter(
    (item) =>
      (!item.requiresAuth || isAuthenticated) &&
      (!item.adminOnly || isAdmin)
  );

  const NavLinks = () => (
    <>
      {visibleNavItems.map((item) => {
        const Icon = item.icon;
        const isActive = location === item.href;
        return (
          <Link key={item.href} href={item.href}>
            <span
              className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors cursor-pointer ${
                isActive
                  ? item.danger ? "bg-destructive text-destructive-foreground" : "bg-primary text-primary-foreground"
                  : "hover:bg-muted"
              } ${item.danger && !isActive ? "text-destructive font-bold" : ""}`}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </span>
          </Link>
        );
      })}
    </>
  );

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <div className="min-h-screen bg-background text-foreground flex flex-col md:flex-row">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between p-4 border-b border-border sticky top-0 bg-background z-50">
          <div className="flex items-center gap-2 font-bold text-xl text-primary">
            <ShieldAlert className="h-6 w-6" />
            SafeGuard
          </div>
          <div className="flex items-center gap-2">
            <ModeToggle />
            {isAuthenticated && (
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <Menu className="h-6 w-6" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-[240px] flex flex-col pt-10">
                  <nav className="flex flex-col gap-2 flex-1">
                    <NavLinks />
                  </nav>
                  <div className="mt-auto">
                    <Button variant="ghost" className="w-full justify-start gap-3" onClick={logout}>
                      <LogOut className="h-5 w-5" />
                      Logout
                    </Button>
                  </div>
                </SheetContent>
              </Sheet>
            )}
          </div>
        </header>

        {/* Desktop Sidebar */}
        {isAuthenticated && (
          <aside className="hidden md:flex w-64 flex-col border-r border-border h-screen sticky top-0 p-4">
            <Link href="/dashboard">
              <span className="flex items-center gap-2 font-bold text-2xl text-primary mb-8 cursor-pointer">
                <ShieldAlert className="h-8 w-8" />
                SafeGuard
              </span>
            </Link>
            
            <nav className="flex flex-col gap-2 flex-1">
              <NavLinks />
            </nav>

            <div className="mt-auto flex flex-col gap-2">
              <div className="flex items-center justify-between px-2 mb-2">
                <span className="text-sm text-muted-foreground">Theme</span>
                <ModeToggle />
              </div>
              <Button variant="outline" className="w-full justify-start gap-3" onClick={logout}>
                <LogOut className="h-5 w-5" />
                Logout
              </Button>
            </div>
          </aside>
        )}

        {/* Main Content */}
        <main className="flex-1 flex flex-col min-w-0 pb-16 md:pb-0">
          {!isAuthenticated && (
            <header className="hidden md:flex items-center justify-between p-4 border-b border-border">
              <Link href="/">
                <span className="flex items-center gap-2 font-bold text-xl text-primary cursor-pointer">
                  <ShieldAlert className="h-6 w-6" />
                  SafeGuard
                </span>
              </Link>
              <ModeToggle />
            </header>
          )}
          <div className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">
            {children}
          </div>
        </main>

        {/* Mobile Bottom Nav (Optional, for quick SOS access) */}
        {isAuthenticated && (
          <div className="md:hidden fixed bottom-0 left-0 right-0 border-t border-border bg-background p-2 flex justify-around items-center z-50 pb-safe">
            <Link href="/dashboard">
              <span className={`flex flex-col items-center p-2 rounded-lg ${location === '/dashboard' ? 'text-primary' : 'text-muted-foreground'}`}>
                <LayoutDashboard className="h-6 w-6" />
              </span>
            </Link>
            <Link href="/sos">
              <span className={`flex flex-col items-center p-3 -mt-6 rounded-full bg-destructive text-destructive-foreground shadow-lg`}>
                <ShieldAlert className="h-8 w-8" />
              </span>
            </Link>
            <Link href="/map">
              <span className={`flex flex-col items-center p-2 rounded-lg ${location === '/map' ? 'text-primary' : 'text-muted-foreground'}`}>
                <MapIcon className="h-6 w-6" />
              </span>
            </Link>
          </div>
        )}
      </div>
    </ThemeProvider>
  );
}
