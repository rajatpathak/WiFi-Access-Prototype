import { useState, useEffect } from "react";
import { Switch, Route } from "wouter";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import Dashboard from "./dashboard";
import UsersPage from "./users";
import DevicesPage from "./devices";
import LogsPage from "./logs";
import AccessCodesPage from "./access-codes";
import SettingsPage from "./settings";
import AdminLogin from "./login";
import NotFound from "@/pages/not-found";

export default function AdminLayout() {
  const [selectedCenter, setSelectedCenter] = useState("all");
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const loggedIn = sessionStorage.getItem("adminLoggedIn") === "true";
    setIsLoggedIn(loggedIn);
  }, []);

  if (!isLoggedIn) {
    return <AdminLogin onLogin={() => setIsLoggedIn(true)} />;
  }

  const style = {
    "--sidebar-width": "17rem",
    "--sidebar-width-icon": "3.5rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar selectedCenter={selectedCenter} onCenterChange={setSelectedCenter} />
        <div className="flex flex-col flex-1 min-w-0">
          <header className="flex items-center justify-between gap-2 p-3 border-b bg-background sticky top-0 z-50">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <ThemeToggle />
          </header>
          <main className="flex-1 overflow-auto bg-muted/30">
            <Switch>
              <Route path="/admin" component={() => <Dashboard selectedCenter={selectedCenter} />} />
              <Route path="/admin/users" component={() => <UsersPage selectedCenter={selectedCenter} />} />
              <Route path="/admin/devices" component={() => <DevicesPage selectedCenter={selectedCenter} />} />
              <Route path="/admin/codes" component={() => <AccessCodesPage selectedCenter={selectedCenter} />} />
              <Route path="/admin/logs" component={() => <LogsPage selectedCenter={selectedCenter} />} />
              <Route path="/admin/settings" component={() => <SettingsPage selectedCenter={selectedCenter} />} />
              <Route component={NotFound} />
            </Switch>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
