import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Search,
  Download,
  RefreshCw,
  ChevronDown,
  Calendar,
  Shield,
  Wifi,
  User,
  Settings,
  Radio,
  AlertTriangle,
  Info,
  XCircle,
  AlertOctagon,
} from "lucide-react";
import { type LogEntry, type LogEventType, centers } from "@shared/schema";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";

interface LogsPageProps {
  selectedCenter: string;
}

const eventTypeConfig: Record<LogEventType, { label: string; icon: typeof Shield }> = {
  security: { label: "Security", icon: Shield },
  device: { label: "Device", icon: Wifi },
  client: { label: "Client", icon: User },
  admin: { label: "Admin", icon: Settings },
  radio: { label: "Radio", icon: Radio },
};

const severityConfig = {
  info: { label: "Info", icon: Info, color: "text-blue-600 dark:text-blue-400", bg: "bg-blue-100 dark:bg-blue-900/30" },
  warning: { label: "Warning", icon: AlertTriangle, color: "text-yellow-600 dark:text-yellow-400", bg: "bg-yellow-100 dark:bg-yellow-900/30" },
  error: { label: "Error", icon: XCircle, color: "text-red-600 dark:text-red-400", bg: "bg-red-100 dark:bg-red-900/30" },
  critical: { label: "Critical", icon: AlertOctagon, color: "text-red-700 dark:text-red-300", bg: "bg-red-200 dark:bg-red-800/30" },
};

export default function LogsPage({ selectedCenter }: LogsPageProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [expandedLogs, setExpandedLogs] = useState<Set<string>>(new Set());

  const { data: logs = [], isLoading } = useQuery<LogEntry[]>({
    queryKey: ["/api/logs", selectedCenter],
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

  const filteredLogs = logs.filter((log) => {
    const matchesSearch = log.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.source.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = activeTab === "all" || log.eventType === activeTab;
    const matchesSeverity = severityFilter === "all" || log.severity === severityFilter;
    const matchesCenter = selectedCenter === "all" || log.centerId === selectedCenter;
    return matchesSearch && matchesType && matchesSeverity && matchesCenter;
  });

  const toggleExpand = (id: string) => {
    const newExpanded = new Set(expandedLogs);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedLogs(newExpanded);
  };

  const securityCount = logs.filter(l => l.eventType === "security").length;
  const errorCount = logs.filter(l => l.severity === "error" || l.severity === "critical").length;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">Logs & Reports</h1>
          <p className="text-sm text-muted-foreground">
            View and analyze system logs and events
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="sm" data-testid="button-refresh-logs">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button variant="outline" size="sm" data-testid="button-export-csv">
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
          <Button variant="outline" size="sm" data-testid="button-export-pdf">
            <Download className="h-4 w-4 mr-2" />
            Export PDF
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Events</p>
                <p className="text-2xl font-bold" data-testid="stat-total-events">{mockLogs.length}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <Info className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Security Events</p>
                <p className="text-2xl font-bold" data-testid="stat-security-events">{securityCount}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                <Shield className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Errors/Critical</p>
                <p className="text-2xl font-bold text-red-600" data-testid="stat-error-events">{errorCount}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Time Range</p>
                <p className="text-lg font-medium">Last 24 Hours</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                <Calendar className="h-5 w-5 text-muted-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <CardTitle className="text-lg">Event Logs</CardTitle>
              <CardDescription>{filteredLogs.length} events found</CardDescription>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search logs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 w-64"
                  data-testid="input-search-logs"
                />
              </div>
              <Select value={severityFilter} onValueChange={setSeverityFilter}>
                <SelectTrigger className="w-32" data-testid="select-severity-filter">
                  <SelectValue placeholder="Severity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Severity</SelectItem>
                  <SelectItem value="info">Info</SelectItem>
                  <SelectItem value="warning">Warning</SelectItem>
                  <SelectItem value="error">Error</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-4">
              <TabsTrigger value="all" data-testid="tab-all-logs">All</TabsTrigger>
              <TabsTrigger value="security" data-testid="tab-security-logs">Security</TabsTrigger>
              <TabsTrigger value="device" data-testid="tab-device-logs">Device</TabsTrigger>
              <TabsTrigger value="client" data-testid="tab-client-logs">Client</TabsTrigger>
              <TabsTrigger value="admin" data-testid="tab-admin-logs">Admin</TabsTrigger>
              <TabsTrigger value="radio" data-testid="tab-radio-logs">Radio</TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab}>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12"></TableHead>
                      <TableHead>Timestamp</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Message</TableHead>
                      <TableHead>Source</TableHead>
                      <TableHead>Center</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredLogs.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                          No logs found matching your criteria
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredLogs.map((log) => {
                        const SeverityIcon = severityConfig[log.severity].icon;
                        const TypeIcon = eventTypeConfig[log.eventType].icon;
                        const isExpanded = expandedLogs.has(log.id);

                        return (
                          <Collapsible key={log.id} open={isExpanded} onOpenChange={() => toggleExpand(log.id)} asChild>
                            <>
                              <TableRow 
                                className="cursor-pointer" 
                                onClick={() => toggleExpand(log.id)}
                                data-testid={`row-log-${log.id}`}
                              >
                                <TableCell>
                                  <CollapsibleTrigger asChild>
                                    <Button variant="ghost" size="icon" className="h-6 w-6">
                                      <ChevronDown className={`h-4 w-4 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                                    </Button>
                                  </CollapsibleTrigger>
                                </TableCell>
                                <TableCell>
                                  <span className="text-sm font-mono">
                                    {new Date(log.timestamp).toLocaleString()}
                                  </span>
                                </TableCell>
                                <TableCell>
                                  <div className="flex items-center gap-2">
                                    <div className={`w-6 h-6 rounded-full ${severityConfig[log.severity].bg} flex items-center justify-center`}>
                                      <SeverityIcon className={`h-3 w-3 ${severityConfig[log.severity].color}`} />
                                    </div>
                                    <Badge variant="secondary" className="text-xs">
                                      <TypeIcon className="h-3 w-3 mr-1" />
                                      {eventTypeConfig[log.eventType].label}
                                    </Badge>
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <p className="text-sm max-w-xs truncate">{log.message}</p>
                                </TableCell>
                                <TableCell>
                                  <span className="text-sm font-mono">{log.source}</span>
                                </TableCell>
                                <TableCell>
                                  <span className="text-sm">
                                    {centers.find(c => c.id === log.centerId)?.name.replace("C-DAC ", "")}
                                  </span>
                                </TableCell>
                              </TableRow>
                              <CollapsibleContent asChild>
                                <TableRow className="bg-muted/30">
                                  <TableCell colSpan={6}>
                                    <div className="py-2 px-4">
                                      <p className="text-sm font-medium mb-2">Event Details</p>
                                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                        {log.details && Object.entries(log.details).map(([key, value]) => (
                                          <div key={key}>
                                            <p className="text-xs text-muted-foreground capitalize">{key.replace(/_/g, " ")}</p>
                                            <p className="font-mono text-xs truncate">{value}</p>
                                          </div>
                                        ))}
                                        {log.userId && (
                                          <div>
                                            <p className="text-xs text-muted-foreground">User ID</p>
                                            <p className="font-mono text-xs">{log.userId}</p>
                                          </div>
                                        )}
                                        {log.deviceId && (
                                          <div>
                                            <p className="text-xs text-muted-foreground">Device ID</p>
                                            <p className="font-mono text-xs">{log.deviceId}</p>
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  </TableCell>
                                </TableRow>
                              </CollapsibleContent>
                            </>
                          </Collapsible>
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
    </div>
  );
}
