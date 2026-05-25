import { useGetAdminStats, getGetAdminStatsQueryKey, useListUsers, getListUsersQueryKey, useDeleteUser, useListReports, getListReportsQueryKey, useVerifyReport } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shield, Trash2, CheckCircle, XCircle } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export default function Admin() {
  const { data: stats, isLoading: statsLoading } = useGetAdminStats({ query: { queryKey: getGetAdminStatsQueryKey() } });
  const { data: users, isLoading: usersLoading } = useListUsers({ query: { queryKey: getListUsersQueryKey() } });
  const { data: reports, isLoading: reportsLoading } = useListReports({}, { query: { queryKey: getListReportsQueryKey({}) } });
  
  const deleteUser = useDeleteUser();
  const verifyReport = useVerifyReport();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleDeleteUser = (id: number) => {
    if (confirm("Delete this user permanently?")) {
      deleteUser.mutate({ id }, {
        onSuccess: () => {
          toast({ title: "User deleted" });
          queryClient.invalidateQueries({ queryKey: getListUsersQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetAdminStatsQueryKey() });
        }
      });
    }
  };

  const handleVerifyReport = (id: number, status: 'verified' | 'rejected') => {
    verifyReport.mutate({ id, data: { status } }, {
      onSuccess: () => {
        toast({ title: `Report ${status}` });
        queryClient.invalidateQueries({ queryKey: getListReportsQueryKey({}) });
        queryClient.invalidateQueries({ queryKey: getGetAdminStatsQueryKey() });
      }
    });
  };

  if (statsLoading) {
    return <div className="space-y-4"><Skeleton className="h-32 w-full" /><Skeleton className="h-64 w-full" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Shield className="w-8 h-8 text-primary" />
        <h1 className="text-3xl font-bold tracking-tight">Admin Console</h1>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card><CardHeader className="py-4"><CardTitle className="text-sm font-medium">Total Users</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{stats?.totalUsers}</div></CardContent></Card>
        <Card><CardHeader className="py-4"><CardTitle className="text-sm font-medium">Active Alerts</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold text-destructive">{stats?.activeAlerts}</div></CardContent></Card>
        <Card><CardHeader className="py-4"><CardTitle className="text-sm font-medium">Pending Reports</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold text-orange-500">{stats?.pendingReports}</div></CardContent></Card>
        <Card><CardHeader className="py-4"><CardTitle className="text-sm font-medium">Verified Reports</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold text-green-500">{stats?.verifiedReports}</div></CardContent></Card>
      </div>

      <Tabs defaultValue="reports" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-md">
          <TabsTrigger value="reports">Pending Reports</TabsTrigger>
          <TabsTrigger value="users">Manage Users</TabsTrigger>
        </TabsList>
        
        <TabsContent value="reports" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Needs Verification</CardTitle>
            </CardHeader>
            <CardContent>
              {reportsLoading ? <Skeleton className="h-48" /> : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Type</TableHead>
                      <TableHead>Title</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {reports?.filter(r => r.status === 'pending').map(report => (
                      <TableRow key={report.id}>
                        <TableCell className="capitalize">{report.incidentType.replace('_', ' ')}</TableCell>
                        <TableCell className="font-medium max-w-[200px] truncate" title={report.description}>{report.title}</TableCell>
                        <TableCell><Badge variant="outline">{report.status}</Badge></TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" className="text-green-500 hover:text-green-600 hover:bg-green-100 dark:hover:bg-green-900/30" onClick={() => handleVerifyReport(report.id, 'verified')}>
                            <CheckCircle className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => handleVerifyReport(report.id, 'rejected')}>
                            <XCircle className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    {reports?.filter(r => r.status === 'pending').length === 0 && (
                      <TableRow><TableCell colSpan={4} className="text-center py-4">No pending reports.</TableCell></TableRow>
                    )}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>User Directory</CardTitle>
            </CardHeader>
            <CardContent>
              {usersLoading ? <Skeleton className="h-48" /> : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users?.map(user => (
                      <TableRow key={user.id}>
                        <TableCell className="font-medium">{user.name}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell><Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>{user.role}</Badge></TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => handleDeleteUser(user.id)} disabled={user.role === 'admin'}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
