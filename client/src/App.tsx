import { useState, useEffect } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { useAuth } from "@/hooks/useAuth";
import Landing from "@/pages/landing";
import Dashboard from "@/pages/dashboard";
import Questions from "@/pages/questions";
import QPGPT from "@/pages/qpgpt";
import Generator from "@/pages/generator";
import Upload from "@/pages/upload";
import Categories from "@/pages/categories";
import Users from "@/pages/users";
import Approvals from "@/pages/approvals";
import Settings from "@/pages/settings";
import HelpCenter from "@/pages/help-center";
import Contact from "@/pages/contact";
import NotFound from "@/pages/not-found";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(!!localStorage.getItem("adminToken"));

  const isLoggedIn = isAuthenticated || isAdminLoggedIn;

  return (
    <Switch>
      {!isLoading && !isLoggedIn ? (
        <Route path="/" component={Landing} />
      ) : !isLoading && isLoggedIn ? (
        <>
          <Route path="/" component={Dashboard} />
          <Route path="/questions" component={Questions} />
          <Route path="/qpgpt" component={QPGPT} />
          <Route path="/generator" component={Generator} />
          <Route path="/upload" component={Upload} />
          <Route path="/categories" component={Categories} />
          <Route path="/users" component={Users} />
          <Route path="/approvals" component={Approvals} />
          <Route path="/settings" component={Settings} />
          <Route path="/help" component={HelpCenter} />
          <Route path="/contact" component={Contact} />
        </>
      ) : (
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading...</p>
          </div>
        </div>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function AppLayout() {
  const { isAuthenticated } = useAuth();
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(!!localStorage.getItem("adminToken"));

  useEffect(() => {
    const handleStorageChange = () => {
      setIsAdminLoggedIn(!!localStorage.getItem("adminToken"));
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  const isLoggedIn = isAuthenticated || isAdminLoggedIn;

  if (isLoggedIn) {
    return (
      <SidebarProvider style={style as React.CSSProperties}>
        <div className="flex h-screen w-full">
          <AppSidebar />
          <div className="flex flex-col flex-1 overflow-hidden">
            <header className="flex items-center justify-between p-4 border-b">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
            </header>
            <main className="flex-1 overflow-auto">
              <Router />
            </main>
          </div>
        </div>
      </SidebarProvider>
    );
  }

  return <Router />;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppLayout />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
