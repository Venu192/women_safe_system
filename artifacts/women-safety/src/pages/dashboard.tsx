import { useGetDashboardSummary, getGetDashboardSummaryQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShieldAlert, Users, FileText, BellRing, MapPin } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { data: summary, isLoading } = useGetDashboardSummary({
    query: { queryKey: getGetDashboardSummaryQueryKey() }
  });

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-500";
    if (score >= 50) return "text-orange-500";
    return "text-destructive";
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Overview</h1>
          <p className="text-muted-foreground">Your personal safety hub.</p>
        </div>
        <Link href="/sos">
          <Button size="lg" variant="destructive" className="font-bold gap-2 shadow-lg hover:scale-105 transition-transform">
            <ShieldAlert className="w-5 h-5" />
            ACTIVATE SOS
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Safety Score</CardTitle>
            <ShieldAlert className={`h-4 w-4 ${getScoreColor(summary?.safetyScore || 0)}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-4xl font-bold ${getScoreColor(summary?.safetyScore || 0)}`}>
              {summary?.safetyScore ?? 100}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Based on community reports</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Alerts</CardTitle>
            <BellRing className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-destructive">{summary?.activeAlerts || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">In your extended network</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Trusted Contacts</CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{summary?.totalContacts || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">People to notify in emergency</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Local Reports</CardTitle>
            <FileText className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{summary?.totalReports || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Safety incidents logged</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <Link href="/contacts">
              <Button variant="outline" className="w-full h-24 flex flex-col gap-2">
                <Users className="h-6 w-6" />
                Manage Contacts
              </Button>
            </Link>
            <Link href="/map">
              <Button variant="outline" className="w-full h-24 flex flex-col gap-2">
                <MapPin className="h-6 w-6" />
                Safety Map
              </Button>
            </Link>
            <Link href="/reports">
              <Button variant="outline" className="w-full h-24 flex flex-col gap-2">
                <FileText className="h-6 w-6" />
                Community Intel
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
