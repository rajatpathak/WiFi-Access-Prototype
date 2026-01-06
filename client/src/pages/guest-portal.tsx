import { useState } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme-toggle";
import { 
  Smartphone, 
  UserCheck, 
  Key, 
  ArrowLeft, 
  ArrowRight, 
  Wifi, 
  CheckCircle2,
  Building2,
  Shield,
  Clock,
} from "lucide-react";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { centers, type AuthMethod, type Sponsor } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

type Step = "select-method" | "otp-phone" | "otp-verify" | "otp-details" | "sponsor-form" | "access-code" | "success";

const authMethods = [
  {
    id: "otp" as AuthMethod,
    title: "OTP via SMS",
    description: "Receive a one-time password on your mobile",
    icon: Smartphone,
  },
  {
    id: "sponsor" as AuthMethod,
    title: "Sponsor Approval",
    description: "Request access through a C-DAC employee",
    icon: UserCheck,
  },
  {
    id: "access_code" as AuthMethod,
    title: "Access Code",
    description: "Enter a pre-shared time-sensitive code",
    icon: Key,
  },
];

export default function GuestPortal() {
  const [step, setStep] = useState<Step>("select-method");
  const [selectedMethod, setSelectedMethod] = useState<AuthMethod | null>(null);
  const [selectedCenter, setSelectedCenter] = useState<string>("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    organization: "",
    purpose: "",
    sponsorId: "",
    accessCode: "",
  });

  const { data: sponsors = [] } = useQuery<Sponsor[]>({
    queryKey: ["/api/sponsors", selectedCenter],
    enabled: !!selectedCenter,
  });

  const sendOtpMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/auth/otp/request", { phone, centerId: selectedCenter });
      return response.json();
    },
    onSuccess: (data: { success: boolean; otp?: string }) => {
      if (data.otp) {
        setDevOtp(data.otp);
      }
      toast({ title: "OTP sent successfully" });
      setStep("otp-verify");
    },
    onError: () => {
      toast({ title: "Failed to send OTP", variant: "destructive" });
    },
  });

  const verifyOtpMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/auth/otp/verify", {
        phone,
        otp,
        name: formData.name,
        organization: formData.organization,
        purpose: formData.purpose,
        centerId: selectedCenter,
      });
    },
    onSuccess: () => {
      setStep("success");
    },
    onError: (error: Error) => {
      const message = error.message.includes("name") 
        ? "Name must be at least 2 characters" 
        : "Invalid or expired OTP";
      toast({ title: message, variant: "destructive" });
    },
  });

  const sponsorMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/auth/sponsor", {
        name: formData.name,
        email: formData.email,
        phone,
        organization: formData.organization,
        purpose: formData.purpose,
        sponsorId: formData.sponsorId,
        centerId: selectedCenter,
      });
    },
    onSuccess: () => {
      setStep("success");
    },
    onError: () => {
      toast({ title: "Failed to submit request", variant: "destructive" });
    },
  });

  const accessCodeMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/auth/access-code", {
        code: formData.accessCode,
        name: formData.name,
        phone,
        centerId: selectedCenter,
      });
    },
    onSuccess: () => {
      setStep("success");
    },
    onError: () => {
      toast({ title: "Invalid, expired, or exhausted access code", variant: "destructive" });
    },
  });

  const handleMethodSelect = (method: AuthMethod) => {
    setSelectedMethod(method);
    if (method === "otp") {
      setStep("otp-phone");
    } else if (method === "sponsor") {
      setStep("sponsor-form");
    } else if (method === "access_code") {
      setStep("access-code");
    }
  };

  const handleSendOtp = () => {
    if (!phone || phone.length < 10) {
      toast({ title: "Please enter a valid phone number", variant: "destructive" });
      return;
    }
    sendOtpMutation.mutate();
  };

  const handleVerifyOtp = () => {
    if (otp.length !== 6) {
      toast({ title: "Please enter complete OTP", variant: "destructive" });
      return;
    }
    setStep("otp-details");
  };

  const handleOtpComplete = () => {
    if (!formData.name) {
      toast({ title: "Please enter your name", variant: "destructive" });
      return;
    }
    verifyOtpMutation.mutate();
  };

  const handleSponsorSubmit = () => {
    if (!formData.name || !formData.email || !formData.sponsorId || !phone) {
      toast({ title: "Please fill all required fields", variant: "destructive" });
      return;
    }
    sponsorMutation.mutate();
  };

  const handleAccessCodeSubmit = () => {
    if (!formData.accessCode || !formData.name || !phone) {
      toast({ title: "Please fill all required fields", variant: "destructive" });
      return;
    }
    accessCodeMutation.mutate();
  };

  const handleBack = () => {
    if (step === "otp-phone" || step === "sponsor-form" || step === "access-code") {
      setStep("select-method");
      setSelectedMethod(null);
    } else if (step === "otp-verify") {
      setStep("otp-phone");
    } else if (step === "otp-details") {
      setStep("otp-verify");
    }
  };

  const renderSelectMethod = () => (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="center">Select C-DAC Center</Label>
        <Select value={selectedCenter} onValueChange={setSelectedCenter}>
          <SelectTrigger id="center" data-testid="select-guest-center">
            <SelectValue placeholder="Choose your location" />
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

      {selectedCenter && (
        <div className="space-y-3">
          <Label>Select Authentication Method</Label>
          <div className="grid gap-3">
            {authMethods.map((method) => (
              <button
                key={method.id}
                onClick={() => handleMethodSelect(method.id)}
                className="flex items-start gap-4 p-4 rounded-lg border bg-card text-left hover-elevate active-elevate-2 transition-colors"
                data-testid={`button-auth-${method.id}`}
              >
                <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <method.icon className="h-5 w-5 text-primary" />
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-medium text-sm">{method.title}</span>
                  <span className="text-xs text-muted-foreground">{method.description}</span>
                </div>
                <ArrowRight className="h-4 w-4 ml-auto self-center text-muted-foreground" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderOtpPhone = () => (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="phone">Mobile Number</Label>
        <Input
          id="phone"
          type="tel"
          placeholder="Enter 10-digit mobile number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          data-testid="input-phone"
        />
        <p className="text-xs text-muted-foreground">
          You will receive a 6-digit OTP on this number
        </p>
      </div>
      <div className="flex gap-3">
        <Button variant="outline" onClick={handleBack} data-testid="button-back">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <Button 
          className="flex-1" 
          onClick={handleSendOtp} 
          disabled={sendOtpMutation.isPending}
          data-testid="button-send-otp"
        >
          {sendOtpMutation.isPending ? "Sending..." : "Send OTP"}
        </Button>
      </div>
    </div>
  );

  const renderOtpVerify = () => (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="text-center space-y-2">
          <p className="text-sm text-muted-foreground">
            Enter the 6-digit code sent to
          </p>
          <p className="font-mono font-medium">{phone}</p>
        </div>
        {devOtp && (
          <div className="bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-md p-3">
            <p className="text-xs text-amber-700 dark:text-amber-300 text-center mb-2">
              Dev Mode - Your OTP:
            </p>
            <div className="flex items-center justify-center gap-2">
              <code className="text-lg font-mono font-bold text-amber-900 dark:text-amber-100 bg-amber-100 dark:bg-amber-900 px-3 py-1 rounded" data-testid="text-dev-otp">
                {devOtp}
              </code>
              <Button 
                size="sm" 
                variant="outline" 
                onClick={() => {
                  setOtp(devOtp);
                  toast({ title: "OTP filled" });
                }}
                data-testid="button-fill-otp"
              >
                Fill
              </Button>
            </div>
          </div>
        )}
        <div className="flex justify-center">
          <InputOTP
            maxLength={6}
            value={otp}
            onChange={setOtp}
            data-testid="input-otp"
          >
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>
        </div>
        <button className="text-xs text-primary hover:underline w-full text-center">
          Resend OTP
        </button>
      </div>
      <div className="flex gap-3">
        <Button variant="outline" onClick={handleBack} data-testid="button-back">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <Button 
          className="flex-1" 
          onClick={handleVerifyOtp} 
          disabled={otp.length !== 6}
          data-testid="button-verify-otp"
        >
          Verify OTP
        </Button>
      </div>
    </div>
  );

  const renderOtpDetails = () => (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Full Name *</Label>
          <Input
            id="name"
            placeholder="Enter your full name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            data-testid="input-name"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="org">Organization</Label>
          <Input
            id="org"
            placeholder="Your company/institution"
            value={formData.organization}
            onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
            data-testid="input-organization"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="purpose">Purpose of Visit</Label>
          <Textarea
            id="purpose"
            placeholder="Brief description of your visit"
            value={formData.purpose}
            onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
            className="resize-none"
            rows={3}
            data-testid="input-purpose"
          />
        </div>
      </div>
      <div className="flex gap-3">
        <Button variant="outline" onClick={handleBack} data-testid="button-back">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <Button 
          className="flex-1" 
          onClick={handleOtpComplete} 
          disabled={verifyOtpMutation.isPending}
          data-testid="button-complete-otp"
        >
          {verifyOtpMutation.isPending ? "Connecting..." : "Complete Registration"}
        </Button>
      </div>
    </div>
  );

  const renderSponsorForm = () => (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="sponsor-name">Your Full Name *</Label>
          <Input
            id="sponsor-name"
            placeholder="Enter your full name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            data-testid="input-sponsor-name"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="sponsor-email">Email Address *</Label>
          <Input
            id="sponsor-email"
            type="email"
            placeholder="your.email@example.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            data-testid="input-sponsor-email"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="sponsor-phone">Mobile Number *</Label>
          <Input
            id="sponsor-phone"
            type="tel"
            placeholder="Enter mobile number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            data-testid="input-sponsor-phone"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="sponsor-org">Organization *</Label>
          <Input
            id="sponsor-org"
            placeholder="Your company/institution"
            value={formData.organization}
            onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
            data-testid="input-sponsor-org"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="sponsor-select">Select Sponsor (C-DAC Employee) *</Label>
          <Select 
            value={formData.sponsorId} 
            onValueChange={(value) => setFormData({ ...formData, sponsorId: value })}
          >
            <SelectTrigger id="sponsor-select" data-testid="select-sponsor">
              <SelectValue placeholder="Choose your sponsor" />
            </SelectTrigger>
            <SelectContent>
              {sponsors.map((sponsor) => (
                <SelectItem key={sponsor.id} value={sponsor.id}>
                  {sponsor.name} - {sponsor.department}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="sponsor-purpose">Purpose of Visit *</Label>
          <Textarea
            id="sponsor-purpose"
            placeholder="Describe the purpose of your visit"
            value={formData.purpose}
            onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
            className="resize-none"
            rows={3}
            data-testid="input-sponsor-purpose"
          />
        </div>
      </div>
      <div className="flex gap-3">
        <Button variant="outline" onClick={handleBack} data-testid="button-back">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <Button 
          className="flex-1" 
          onClick={handleSponsorSubmit} 
          disabled={sponsorMutation.isPending}
          data-testid="button-submit-sponsor"
        >
          {sponsorMutation.isPending ? "Submitting..." : "Submit Request"}
        </Button>
      </div>
    </div>
  );

  const renderAccessCode = () => (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="access-name">Full Name *</Label>
          <Input
            id="access-name"
            placeholder="Enter your full name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            data-testid="input-access-name"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="access-phone">Mobile Number *</Label>
          <Input
            id="access-phone"
            type="tel"
            placeholder="Enter mobile number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            data-testid="input-access-phone"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="access-code">Access Code *</Label>
          <Input
            id="access-code"
            placeholder="Enter the access code provided to you"
            value={formData.accessCode}
            onChange={(e) => setFormData({ ...formData, accessCode: e.target.value.toUpperCase() })}
            className="font-mono text-lg tracking-widest"
            data-testid="input-access-code"
          />
          <p className="text-xs text-muted-foreground">
            Access codes are time-sensitive and case-insensitive
          </p>
        </div>
      </div>
      <div className="flex gap-3">
        <Button variant="outline" onClick={handleBack} data-testid="button-back">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <Button 
          className="flex-1" 
          onClick={handleAccessCodeSubmit} 
          disabled={accessCodeMutation.isPending}
          data-testid="button-submit-access-code"
        >
          {accessCodeMutation.isPending ? "Verifying..." : "Connect to Wi-Fi"}
        </Button>
      </div>
    </div>
  );

  const renderSuccess = () => (
    <div className="text-center space-y-6 py-4">
      <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 mx-auto flex items-center justify-center">
        <CheckCircle2 className="h-8 w-8 text-green-600 dark:text-green-400" />
      </div>
      <div className="space-y-2">
        <h3 className="text-xl font-semibold" data-testid="text-success-title">
          {selectedMethod === "sponsor" ? "Request Submitted" : "Connected Successfully"}
        </h3>
        <p className="text-sm text-muted-foreground">
          {selectedMethod === "sponsor" 
            ? "Your sponsor will receive a notification. You'll be connected once approved."
            : "You are now connected to C-DAC Guest Wi-Fi network."}
        </p>
      </div>
      
      {selectedMethod !== "sponsor" && (
        <div className="bg-muted/50 rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-center gap-2 text-sm">
            <Wifi className="h-4 w-4 text-primary" />
            <span className="font-medium">CDAC-Guest-{selectedCenter.toUpperCase()}</span>
          </div>
          <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span>Valid for 8 hours</span>
            </div>
            <div className="flex items-center gap-1">
              <Shield className="h-3 w-3" />
              <span>Secure Connection</span>
            </div>
          </div>
        </div>
      )}

      <div className="pt-4">
        <Button 
          variant="outline" 
          onClick={() => {
            setStep("select-method");
            setSelectedMethod(null);
            setPhone("");
            setOtp("");
            setFormData({
              name: "",
              email: "",
              organization: "",
              purpose: "",
              sponsorId: "",
              accessCode: "",
            });
          }}
          data-testid="button-start-over"
        >
          Start Over
        </Button>
      </div>
    </div>
  );

  const getTitle = () => {
    switch (step) {
      case "select-method": return "Guest Wi-Fi Access";
      case "otp-phone": return "OTP Authentication";
      case "otp-verify": return "Verify OTP";
      case "otp-details": return "Complete Registration";
      case "sponsor-form": return "Sponsor Approval Request";
      case "access-code": return "Access Code Login";
      case "success": return selectedMethod === "sponsor" ? "Request Submitted" : "Connected";
      default: return "Guest Wi-Fi Access";
    }
  };

  const getDescription = () => {
    switch (step) {
      case "select-method": return "Connect to C-DAC secure wireless network";
      case "otp-phone": return "We'll send a verification code to your mobile";
      case "otp-verify": return "Enter the code sent to your phone";
      case "otp-details": return "Just a few more details to complete";
      case "sponsor-form": return "Your sponsor will approve your access request";
      case "access-code": return "Enter the code shared with you";
      case "success": return "";
      default: return "";
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
            <Building2 className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-semibold text-sm">C-DAC GuestAuth</span>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/admin">
            <Badge variant="secondary" className="cursor-pointer" data-testid="link-admin-portal">
              Admin Portal
            </Badge>
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center space-y-1">
            <CardTitle className="text-2xl" data-testid="text-portal-title">{getTitle()}</CardTitle>
            {getDescription() && (
              <CardDescription data-testid="text-portal-description">{getDescription()}</CardDescription>
            )}
          </CardHeader>
          <CardContent>
            {step === "select-method" && renderSelectMethod()}
            {step === "otp-phone" && renderOtpPhone()}
            {step === "otp-verify" && renderOtpVerify()}
            {step === "otp-details" && renderOtpDetails()}
            {step === "sponsor-form" && renderSponsorForm()}
            {step === "access-code" && renderAccessCode()}
            {step === "success" && renderSuccess()}
          </CardContent>
        </Card>
      </main>

      <footer className="text-center p-4 text-xs text-muted-foreground border-t">
        <p>Centre for Development of Advanced Computing (C-DAC)</p>
        <p>Department of Electronics and Information Technology, Government of India</p>
      </footer>
    </div>
  );
}
