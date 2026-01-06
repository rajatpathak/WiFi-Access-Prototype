import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Users,
  Wifi,
  AlertTriangle,
  Building2,
  Clock,
  TrendingUp,
  Plus,
  Key,
  FileText,
  CheckCircle,
  XCircle,
  Loader2,
} from "lucide-react";
import { type DashboardStats, type LogEntry, type Device, type GuestUser, centers } from "@shared/schema";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";

function formatTimeAgo(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins} min ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  return `${Math.floor(diffHours / 24)} day${Math.floor(diffHours / 24) > 1 ? 's' : ''} ago`;
}

interface DashboardProps {
  selectedCenter: string;
}

export default function Dashboard({ selectedCenter }: DashboardProps) {
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/stats", selectedCenter],
  });

  const { data: logs = [] } = useQuery<LogEntry[]>({
    queryKey: ["/api/logs", selectedCenter],
  });

  const { data: devices = [] } = useQuery<Device[]>({
    queryKey: ["/api/devices", selectedCenter],
  });

  const { data: users = [] } = useQuery<GuestUser[]>({
    queryKey: ["/api/users", selectedCenter],
  });

  const displayStats = stats || {
    activeUsers: 0,
    devicesOnline: 0,
    devicesOffline: 0,
    pendingApprovals: 0,
    alertsCount: 0,
    totalCenters: 12,
  };

  const recentActivity = logs.slice(0, 5).map((log) => ({
    id: log.id,
    type: log.eventType === "client" ? "user_connected" : 
          log.eventType === "device" && log.severity === "error" ? "device_offline" :
          log.eventType === "admin" ? "code_generated" : "approval_pending",
    message: log.message,
    time: formatTimeAgo(new Date(log.timestamp)),
    center: centers.find(c => c.id === log.centerId)?.name.replace("C-DAC ", "") || log.centerId,
  }));

  const centerStats = centers.map((center) => {
    const centerDevices = devices.filter(d => d.centerId === center.id);
    const centerUsers = users.filter(u => u.centerId === center.id);
    const hasOffline = centerDevices.some(d => d.status === "offline");
    const hasWarning = centerDevices.some(d => d.status === "warning");
    return {
      id: center.id,
      users: centerUsers.length,
      devices: centerDevices.length,
      status: hasOffline ? "offline" : hasWarning ? "warning" : "online",
    };
  });

  const filteredCenterStats = selectedCenter === "all" 
    ? centerStats.filter(c => c.devices > 0 || c.users > 0)
    : centerStats.filter(c => c.id === selectedCenter);

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            {selectedCenter === "all" 
              ? "Overview of all C-DAC centers" 
              : `Overview of ${centers.find(c => c.id === selectedCenter)?.name || selectedCenter}`}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="sm" data-testid="button-generate-code">
            <Key className="h-4 w-4 mr-2" />
            Generate Code
          </Button>
          <Button size="sm" data-testid="button-add-user">
            <Plus className="h-4 w-4 mr-2" />
            Add User
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-active-users">{displayStats.activeUsers}</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              <TrendingUp className="h-3 w-3 text-green-500" />
              <span>+12% from last hour</span>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Devices Online</CardTitle>
            <Wifi className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-devices-online">{displayStats.devicesOnline}</div>
            <div className="flex items-center gap-2 mt-1">
              <Progress value={(displayStats.devicesOnline / (displayStats.devicesOnline + displayStats.devicesOffline)) * 100} className="h-1" />
              <span className="text-xs text-muted-foreground">{displayStats.devicesOffline} offline</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-pending">{displayStats.pendingApprovals}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Sponsor requests awaiting action
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-alerts">{displayStats.alertsCount}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {displayStats.alertsCount > 0 ? "Requires attention" : "All systems normal"}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Center Status</CardTitle>
              <CardDescription>Real-time status of C-DAC centers</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-2">
                {filteredCenterStats.map((center) => {
                  const centerInfo = centers.find(c => c.id === center.id);
                  return (
                    <div
                      key={center.id}
                      className="flex items-center gap-4 p-3 rounded-lg border bg-card hover-elevate"
                      data-testid={`card-center-${center.id}`}
                    >
                      <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Building2 className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-sm truncate">{centerInfo?.name || center.id}</p>
                          <span 
                            className={`w-2 h-2 rounded-full flex-shrink-0 ${
                              center.status === "online" ? "bg-green-500" : 
                              center.status === "warning" ? "bg-yellow-500" : "bg-red-500"
                            }`}
                          />
                        </div>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                          <span className="flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            {center.users} users
                          </span>
                          <span className="flex items-center gap-1">
                            <Wifi className="h-3 w-3" />
                            {center.devices} devices
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-lg">Quick Actions</CardTitle>
                  <CardDescription>Common administrative tasks</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-3">
                <Button variant="outline" className="h-auto py-4 flex-col gap-2" data-testid="button-quick-code">
                  <Key className="h-5 w-5" />
                  <span className="text-xs">Generate Access Code</span>
                </Button>
                <Button variant="outline" className="h-auto py-4 flex-col gap-2" data-testid="button-quick-users">
                  <Users className="h-5 w-5" />
                  <span className="text-xs">View All Users</span>
                </Button>
                <Button variant="outline" className="h-auto py-4 flex-col gap-2" data-testid="button-quick-logs">
                  <FileText className="h-5 w-5" />
                  <span className="text-xs">Export Logs</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Recent Activity</CardTitle>
            <CardDescription>Latest events across centers</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">No recent activity</p>
              ) : recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3" data-testid={`activity-${activity.id}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    activity.type === "user_connected" ? "bg-green-100 dark:bg-green-900/30" :
                    activity.type === "approval_pending" ? "bg-yellow-100 dark:bg-yellow-900/30" :
                    activity.type === "device_offline" ? "bg-red-100 dark:bg-red-900/30" :
                    "bg-blue-100 dark:bg-blue-900/30"
                  }`}>
                    {activity.type === "user_connected" && <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />}
                    {activity.type === "approval_pending" && <Loader2 className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />}
                    {activity.type === "device_offline" && <XCircle className="h-4 w-4 text-red-600 dark:text-red-400" />}
                    {activity.type === "code_generated" && <Key className="h-4 w-4 text-blue-600 dark:text-blue-400" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {activity.message}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                      <span>{activity.center}</span>
                      <span>·</span>
                      <span>{activity.time}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
