import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Shield, LogIn } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// Demo credentials for testing
const DEMO_USERNAME = "admin";
const DEMO_PASSWORD = "cdac2024";

interface AdminLoginProps {
  onLogin: () => void;
}

export default function AdminLogin({ onLogin }: AdminLoginProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [credentials, setCredentials] = useState({
    username: DEMO_USERNAME,
    password: DEMO_PASSWORD,
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    setIsLoading(true);
    
    // Simulate login delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    if (credentials.username === DEMO_USERNAME && credentials.password === DEMO_PASSWORD) {
      sessionStorage.setItem("adminLoggedIn", "true");
      toast({ title: "Login successful" });
      onLogin();
    } else {
      toast({ title: "Invalid credentials", variant: "destructive" });
    }
    
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-2">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
            <Shield className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-xl">Admin Portal</CardTitle>
          <CardDescription>
            Sign in to access the management dashboard
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-md p-3">
            <p className="text-xs text-amber-700 dark:text-amber-300 text-center">
              Demo Mode - Credentials pre-filled for testing
            </p>
          </div>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                placeholder="Enter username"
                value={credentials.username}
                onChange={(e) => setCredentials({ ...credentials, username: e.target.value })}
                data-testid="input-admin-username"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter password"
                value={credentials.password}
                onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                data-testid="input-admin-password"
              />
            </div>
          </div>
          
          <Button 
            className="w-full" 
            onClick={handleLogin}
            disabled={isLoading}
            data-testid="button-admin-login"
          >
            <LogIn className="h-4 w-4 mr-2" />
            {isLoading ? "Signing in..." : "Sign In"}
          </Button>
          
          <Button 
            variant="ghost" 
            className="w-full"
            onClick={() => setLocation("/")}
            data-testid="button-back-to-guest"
          >
            Back to Guest Portal
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
