import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Key,
  Plus,
  Copy,
  Trash2,
  RefreshCw,
  Clock,
  Users,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { type AccessCode, centers } from "@shared/schema";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

interface AccessCodesPageProps {
  selectedCenter: string;
}

export default function AccessCodesPage({ selectedCenter }: AccessCodesPageProps) {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newCode, setNewCode] = useState({
    code: "",
    maxUses: 50,
    validHours: 24,
    centerId: selectedCenter === "all" ? "kolkata" : selectedCenter,
  });
  const { toast } = useToast();

  const { data: codes = [], isLoading } = useQuery<AccessCode[]>({
    queryKey: ["/api/codes", selectedCenter],
  });

  const createCodeMutation = useMutation({
    mutationFn: async (data: { code: string; maxUses: number; validHours: number; centerId: string }) => {
      const validFrom = new Date().toISOString();
      const validUntil = new Date(Date.now() + data.validHours * 3600000).toISOString();
      return apiRequest("POST", "/api/codes", {
        code: data.code,
        maxUses: data.maxUses,
        validFrom,
        validUntil,
        centerId: data.centerId,
        createdBy: "admin1",
        isActive: true,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/codes"] });
      toast({ title: "Access code created successfully" });
      setIsCreateOpen(false);
      setNewCode({ code: "", maxUses: 50, validHours: 24, centerId: selectedCenter === "all" ? "kolkata" : selectedCenter });
    },
    onError: () => {
      toast({ title: "Failed to create code", variant: "destructive" });
    },
  });

  const deleteCodeMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/codes/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/codes"] });
      toast({ title: "Access code deactivated" });
    },
    onError: () => {
      toast({ title: "Failed to deactivate code", variant: "destructive" });
    },
  });

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-24" />)}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  const filteredCodes = codes.filter((code) => {
    return selectedCenter === "all" || code.centerId === selectedCenter;
  });

  const activeCodesCount = filteredCodes.filter(c => c.isActive).length;
  const totalUsage = filteredCodes.reduce((acc, c) => acc + c.currentUses, 0);

  const generateRandomCode = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let code = "";
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setNewCode({ ...newCode, code });
  };

  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code);
    toast({ title: "Code copied to clipboard" });
  };

  const handleCreateCode = () => {
    if (!newCode.code) {
      toast({ title: "Please enter or generate a code", variant: "destructive" });
      return;
    }
    createCodeMutation.mutate(newCode);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">Access Codes</h1>
          <p className="text-sm text-muted-foreground">
            Generate and manage time-sensitive access codes
          </p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-code">
              <Plus className="h-4 w-4 mr-2" />
              Generate New Code
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Generate Access Code</DialogTitle>
              <DialogDescription>
                Create a new time-sensitive access code for guests
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Access Code</Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter or generate code"
                    value={newCode.code}
                    onChange={(e) => setNewCode({ ...newCode, code: e.target.value.toUpperCase() })}
                    className="font-mono tracking-widest"
                    data-testid="input-new-code"
                  />
                  <Button variant="outline" onClick={generateRandomCode} data-testid="button-generate-random">
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Max Uses</Label>
                  <Input
                    type="number"
                    value={newCode.maxUses}
                    onChange={(e) => setNewCode({ ...newCode, maxUses: parseInt(e.target.value) || 0 })}
                    data-testid="input-max-uses"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Valid For (Hours)</Label>
                  <Input
                    type="number"
                    value={newCode.validHours}
                    onChange={(e) => setNewCode({ ...newCode, validHours: parseInt(e.target.value) || 0 })}
                    data-testid="input-valid-hours"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Center</Label>
                <Select 
                  value={newCode.centerId} 
                  onValueChange={(value) => setNewCode({ ...newCode, centerId: value })}
                >
                  <SelectTrigger data-testid="select-code-center">
                    <SelectValue placeholder="Select center" />
                  </SelectTrigger>
                  <SelectContent>
                    {centers.map((center) => (
                      <SelectItem key={center.id} value={center.id}>
                        {center.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
              <Button 
                onClick={handleCreateCode} 
                disabled={createCodeMutation.isPending}
                data-testid="button-confirm-create"
              >
                {createCodeMutation.isPending ? "Creating..." : "Create Code"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Codes</p>
                <p className="text-2xl font-bold" data-testid="stat-active-codes">{activeCodesCount}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <Key className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Usage</p>
                <p className="text-2xl font-bold" data-testid="stat-total-usage">{totalUsage}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Codes</p>
                <p className="text-2xl font-bold" data-testid="stat-total-codes">{filteredCodes.length}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                <Clock className="h-5 w-5 text-muted-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Access Codes</CardTitle>
          <CardDescription>Manage time-sensitive guest access codes</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Center</TableHead>
                  <TableHead>Usage</TableHead>
                  <TableHead>Valid Until</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-24">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCodes.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No access codes found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredCodes.map((code) => {
                    const isExpired = new Date(code.validUntil) < new Date();
                    const usagePercent = (code.currentUses / code.maxUses) * 100;

                    return (
                      <TableRow key={code.id} data-testid={`row-code-${code.id}`}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-medium tracking-wider">{code.code}</span>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-6 w-6"
                              onClick={() => copyToClipboard(code.code)}
                              data-testid={`button-copy-${code.id}`}
                            >
                              <Copy className="h-3 w-3" />
                            </Button>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm">
                            {centers.find(c => c.id === code.centerId)?.name.replace("C-DAC ", "")}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-mono">
                              {code.currentUses}/{code.maxUses}
                            </span>
                            <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                              <div 
                                className={`h-full ${usagePercent > 80 ? "bg-yellow-500" : "bg-primary"}`}
                                style={{ width: `${usagePercent}%` }}
                              />
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm">
                            {new Date(code.validUntil).toLocaleString()}
                          </span>
                        </TableCell>
                        <TableCell>
                          {code.isActive && !isExpired ? (
                            <Badge variant="default" className="gap-1">
                              <CheckCircle className="h-3 w-3" />
                              Active
                            </Badge>
                          ) : (
                            <Badge variant="secondary" className="gap-1">
                              <XCircle className="h-3 w-3" />
                              {isExpired ? "Expired" : "Inactive"}
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button 
                              variant="ghost" 
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => deleteCodeMutation.mutate(code.id)}
                              disabled={deleteCodeMutation.isPending}
                              data-testid={`button-delete-${code.id}`}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
