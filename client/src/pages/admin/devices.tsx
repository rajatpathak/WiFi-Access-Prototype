import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Search,
  Wifi,
  Router,
  Server,
  RefreshCw,
  Download,
  Eye,
  Power,
  Cpu,
  HardDrive,
  Users,
  Activity,
} from "lucide-react";
import { type Device, type DeviceStatus, type DeviceType, centers } from "@shared/schema";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";

interface DevicesPageProps {
  selectedCenter: string;
}

const deviceTypeConfig: Record<DeviceType, { label: string; icon: typeof Wifi }> = {
  access_point: { label: "Access Point", icon: Wifi },
  switch: { label: "Switch", icon: Router },
  gateway: { label: "Gateway", icon: Server },
  controller: { label: "Controller", icon: Server },
};

const statusConfig: Record<DeviceStatus, { label: string; color: string }> = {
  online: { label: "Online", color: "bg-green-500" },
  offline: { label: "Offline", color: "bg-red-500" },
  warning: { label: "Warning", color: "bg-yellow-500" },
};

export default function DevicesPage({ selectedCenter }: DevicesPageProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);

  const { data: devices = [], isLoading } = useQuery<Device[]>({
    queryKey: ["/api/devices", selectedCenter],
  });

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-24" />)}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  const filteredDevices = devices.filter((device) => {
    const matchesSearch = device.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      device.ipAddress.includes(searchQuery) ||
      device.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = activeTab === "all" || device.type === activeTab;
    const matchesCenter = selectedCenter === "all" || device.centerId === selectedCenter;
    return matchesSearch && matchesType && matchesCenter;
  });

  const onlineCount = filteredDevices.filter(d => d.status === "online").length;
  const offlineCount = filteredDevices.filter(d => d.status === "offline").length;
  const warningCount = filteredDevices.filter(d => d.status === "warning").length;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">Device Monitoring</h1>
          <p className="text-sm text-muted-foreground">
            Monitor and manage network devices
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="sm" data-testid="button-refresh-devices">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button variant="outline" size="sm" data-testid="button-export-devices">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Devices</p>
                <p className="text-2xl font-bold" data-testid="stat-total-devices">{filteredDevices.length}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <Wifi className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Online</p>
                <p className="text-2xl font-bold text-green-600" data-testid="stat-online-devices">{onlineCount}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <Activity className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Warning</p>
                <p className="text-2xl font-bold text-yellow-600" data-testid="stat-warning-devices">{warningCount}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center">
                <Activity className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Offline</p>
                <p className="text-2xl font-bold text-red-600" data-testid="stat-offline-devices">{offlineCount}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                <Power className="h-5 w-5 text-red-600 dark:text-red-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <CardTitle className="text-lg">Network Devices</CardTitle>
              <CardDescription>Access points, switches, gateways, and controllers</CardDescription>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search devices..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 w-64"
                data-testid="input-search-devices"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-4">
              <TabsTrigger value="all" data-testid="tab-all-devices">
                All ({filteredDevices.length})
              </TabsTrigger>
              <TabsTrigger value="access_point" data-testid="tab-access-points">
                Access Points
              </TabsTrigger>
              <TabsTrigger value="switch" data-testid="tab-switches">
                Switches
              </TabsTrigger>
              <TabsTrigger value="gateway" data-testid="tab-gateways">
                Gateways
              </TabsTrigger>
              <TabsTrigger value="controller" data-testid="tab-controllers">
                Controllers
              </TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab}>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Device</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>IP Address</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Resources</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="w-12"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredDevices.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                          No devices found matching your criteria
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredDevices.map((device) => {
                        const TypeIcon = deviceTypeConfig[device.type].icon;
                        return (
                          <TableRow key={device.id} data-testid={`row-device-${device.id}`}>
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-md bg-muted flex items-center justify-center">
                                  <TypeIcon className="h-4 w-4" />
                                </div>
                                <div>
                                  <p className="font-medium font-mono text-sm">{device.name}</p>
                                  <p className="text-xs text-muted-foreground">{device.model}</p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="secondary" className="text-xs">
                                {deviceTypeConfig[device.type].label}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <span className="font-mono text-sm">{device.ipAddress}</span>
                            </TableCell>
                            <TableCell>
                              <div className="max-w-32">
                                <p className="text-sm truncate">{device.location}</p>
                                <p className="text-xs text-muted-foreground">
                                  {centers.find(c => c.id === device.centerId)?.name.replace("C-DAC ", "")}
                                </p>
                              </div>
                            </TableCell>
                            <TableCell>
                              {device.status !== "offline" ? (
                                <div className="space-y-1 w-24">
                                  <div className="flex items-center gap-2 text-xs">
                                    <Cpu className="h-3 w-3 text-muted-foreground" />
                                    <Progress value={device.cpuUsage} className="h-1.5 flex-1" />
                                    <span className="text-muted-foreground w-7">{device.cpuUsage}%</span>
                                  </div>
                                  <div className="flex items-center gap-2 text-xs">
                                    <HardDrive className="h-3 w-3 text-muted-foreground" />
                                    <Progress value={device.memoryUsage} className="h-1.5 flex-1" />
                                    <span className="text-muted-foreground w-7">{device.memoryUsage}%</span>
                                  </div>
                                </div>
                              ) : (
                                <span className="text-xs text-muted-foreground">N/A</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <span className={`w-2 h-2 rounded-full ${statusConfig[device.status].color}`} />
                                <span className="text-sm">{statusConfig[device.status].label}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Button 
                                variant="ghost" 
                                size="icon"
                                onClick={() => setSelectedDevice(device)}
                                data-testid={`button-view-device-${device.id}`}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <Dialog open={!!selectedDevice} onOpenChange={() => setSelectedDevice(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Device Details</DialogTitle>
            <DialogDescription>
              Complete information about the network device
            </DialogDescription>
          </DialogHeader>
          {selectedDevice && (
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 rounded-lg bg-muted/50">
                <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center">
                  {(() => {
                    const TypeIcon = deviceTypeConfig[selectedDevice.type].icon;
                    return <TypeIcon className="h-6 w-6 text-primary" />;
                  })()}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold font-mono">{selectedDevice.name}</h3>
                  <p className="text-sm text-muted-foreground">{selectedDevice.model}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${statusConfig[selectedDevice.status].color}`} />
                  <span className="text-sm font-medium">{statusConfig[selectedDevice.status].label}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">IP Address</p>
                  <p className="font-mono text-sm">{selectedDevice.ipAddress}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">MAC Address</p>
                  <p className="font-mono text-sm">{selectedDevice.macAddress}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Location</p>
                  <p className="text-sm">{selectedDevice.location}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Center</p>
                  <p className="text-sm">{centers.find(c => c.id === selectedDevice.centerId)?.name}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Firmware</p>
                  <p className="font-mono text-sm">{selectedDevice.firmware || "-"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Last Seen</p>
                  <p className="text-sm">{new Date(selectedDevice.lastSeen).toLocaleString()}</p>
                </div>
              </div>

              {selectedDevice.status !== "offline" && (
                <div className="space-y-3 pt-4 border-t">
                  <p className="text-sm font-medium">Resource Usage</p>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm flex items-center gap-2">
                        <Cpu className="h-4 w-4 text-muted-foreground" />
                        CPU Usage
                      </span>
                      <span className="text-sm font-mono">{selectedDevice.cpuUsage}%</span>
                    </div>
                    <Progress value={selectedDevice.cpuUsage} className="h-2" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm flex items-center gap-2">
                        <HardDrive className="h-4 w-4 text-muted-foreground" />
                        Memory Usage
                      </span>
                      <span className="text-sm font-mono">{selectedDevice.memoryUsage}%</span>
                    </div>
                    <Progress value={selectedDevice.memoryUsage} className="h-2" />
                  </div>
                  {selectedDevice.connectedClients !== undefined && (
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-sm flex items-center gap-2">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        Connected Clients
                      </span>
                      <span className="text-sm font-mono">{selectedDevice.connectedClients}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
