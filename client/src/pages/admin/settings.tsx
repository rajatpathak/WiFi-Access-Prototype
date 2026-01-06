import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Clock,
  Shield,
  Bell,
  Database,
  Save,
  Globe,
  Mail,
  Server,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface SettingsPageProps {
  selectedCenter: string;
}

export default function SettingsPage({ selectedCenter }: SettingsPageProps) {
  const { toast } = useToast();

  const handleSave = () => {
    toast({ title: "Settings saved successfully" });
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">Configuration</h1>
          <p className="text-sm text-muted-foreground">
            Manage system settings and preferences
          </p>
        </div>
        <Button onClick={handleSave} data-testid="button-save-settings">
          <Save className="h-4 w-4 mr-2" />
          Save Changes
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center">
                <Clock className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg">Session Settings</CardTitle>
                <CardDescription>Configure guest session parameters</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Default Session Duration (hours)</Label>
              <Select defaultValue="8">
                <SelectTrigger data-testid="select-session-duration">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="4">4 hours</SelectItem>
                  <SelectItem value="8">8 hours</SelectItem>
                  <SelectItem value="12">12 hours</SelectItem>
                  <SelectItem value="24">24 hours</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Maximum Session Extension (hours)</Label>
              <Input type="number" defaultValue="4" data-testid="input-max-extension" />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Auto-disconnect Inactive Users</Label>
                <p className="text-xs text-muted-foreground">Disconnect users after 30 min inactivity</p>
              </div>
              <Switch defaultChecked data-testid="switch-auto-disconnect" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center">
                <Shield className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg">Security Settings</CardTitle>
                <CardDescription>Configure security and compliance options</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Require KYC Verification</Label>
                <p className="text-xs text-muted-foreground">As per Government regulations</p>
              </div>
              <Switch defaultChecked data-testid="switch-kyc" />
            </div>
            <div className="space-y-2">
              <Label>Session Log Retention (months)</Label>
              <Select defaultValue="6">
                <SelectTrigger data-testid="select-log-retention">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3">3 months</SelectItem>
                  <SelectItem value="6">6 months</SelectItem>
                  <SelectItem value="12">12 months</SelectItem>
                  <SelectItem value="24">24 months</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Block Rogue Access Points</Label>
                <p className="text-xs text-muted-foreground">Automatically block detected rogue APs</p>
              </div>
              <Switch defaultChecked data-testid="switch-block-rogue" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center">
                <Bell className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg">Notification Settings</CardTitle>
                <CardDescription>Configure alerts and notifications</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Email Alerts</Label>
                <p className="text-xs text-muted-foreground">Send alerts to admin email</p>
              </div>
              <Switch defaultChecked data-testid="switch-email-alerts" />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Security Alert Notifications</Label>
                <p className="text-xs text-muted-foreground">Immediate alerts for security events</p>
              </div>
              <Switch defaultChecked data-testid="switch-security-alerts" />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Device Offline Notifications</Label>
                <p className="text-xs text-muted-foreground">Alert when devices go offline</p>
              </div>
              <Switch defaultChecked data-testid="switch-offline-alerts" />
            </div>
            <Separator />
            <div className="space-y-2">
              <Label>Admin Email</Label>
              <Input 
                type="email" 
                defaultValue="admin@cdac.in" 
                data-testid="input-admin-email"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center">
                <Server className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg">Integration Settings</CardTitle>
                <CardDescription>Configure external integrations</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>LDAP Server URL</Label>
              <Input 
                placeholder="ldap://ldap.cdac.in:389" 
                data-testid="input-ldap-url"
              />
            </div>
            <div className="space-y-2">
              <Label>Syslog Server</Label>
              <Input 
                placeholder="syslog.cdac.in:514" 
                data-testid="input-syslog"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>SNMP Monitoring</Label>
                <p className="text-xs text-muted-foreground">Enable SNMP for external monitoring</p>
              </div>
              <Switch defaultChecked data-testid="switch-snmp" />
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center">
                <Globe className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg">Guest Portal Customization</CardTitle>
                <CardDescription>Customize the guest-facing portal</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Portal Title</Label>
                <Input 
                  defaultValue="C-DAC Guest Wi-Fi" 
                  data-testid="input-portal-title"
                />
              </div>
              <div className="space-y-2">
                <Label>Welcome Message</Label>
                <Input 
                  defaultValue="Welcome to C-DAC. Connect to our secure wireless network." 
                  data-testid="input-welcome-message"
                />
              </div>
              <div className="space-y-2">
                <Label>Support Email</Label>
                <Input 
                  type="email"
                  defaultValue="support@cdac.in" 
                  data-testid="input-support-email"
                />
              </div>
              <div className="space-y-2">
                <Label>Support Phone</Label>
                <Input 
                  type="tel"
                  defaultValue="+91-33-2357-9000" 
                  data-testid="input-support-phone"
                />
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Show Terms & Conditions</Label>
                <p className="text-xs text-muted-foreground">Require users to accept T&C before connecting</p>
              </div>
              <Switch defaultChecked data-testid="switch-terms" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
