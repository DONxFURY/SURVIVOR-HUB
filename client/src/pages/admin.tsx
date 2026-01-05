import { useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { 
  Shield, LogOut, Server, Users, MousePointer, Star, 
  Trash2, Gamepad2, Swords, Drama 
} from "lucide-react";
import type { Server as ServerType } from "@shared/schema";

type Stats = {
  totalServers: number;
  byPlatform: Record<string, number>;
  byCategory: Record<string, number>;
  totalClicks: number;
};

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const authQuery = useQuery<{ loggedIn: boolean; username?: string }>({
    queryKey: ["/api/auth/me"],
  });

  const statsQuery = useQuery<Stats>({
    queryKey: ["/api/admin/stats"],
    enabled: authQuery.data?.loggedIn === true,
  });

  const serversQuery = useQuery<ServerType[]>({
    queryKey: ["/api/admin/servers"],
    enabled: authQuery.data?.loggedIn === true,
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/auth/logout");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      setLocation("/admin/login");
    },
  });

  const toggleFeaturedMutation = useMutation({
    mutationFn: async ({ id, isFeatured }: { id: number; isFeatured: boolean }) => {
      const res = await apiRequest("PATCH", `/api/admin/servers/${id}`, { isFeatured });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/servers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/servers"] });
      toast({ title: "Server updated" });
    },
  });

  const deleteServerMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/admin/servers/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/servers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/servers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({ title: "Server deleted" });
    },
  });

  useEffect(() => {
    if (authQuery.data && !authQuery.data.loggedIn) {
      setLocation("/admin/login");
    }
  }, [authQuery.data, setLocation]);

  if (authQuery.isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!authQuery.data?.loggedIn) {
    return null;
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "PVE": return <Gamepad2 className="w-4 h-4" />;
      case "PVP": return <Swords className="w-4 h-4" />;
      case "Roleplay": return <Drama className="w-4 h-4" />;
      default: return <Server className="w-4 h-4" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "PVE": return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30";
      case "PVP": return "bg-red-500/20 text-red-400 border-red-500/30";
      case "Roleplay": return "bg-purple-500/20 text-purple-400 border-purple-500/30";
      default: return "";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/50 bg-card/50 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Shield className="w-6 h-6 text-primary" />
            <h1 className="text-xl font-display">ADMIN CONTROL</h1>
          </div>
          <div className="flex items-center gap-4 flex-wrap">
            <span className="text-sm text-muted-foreground">
              Logged in as <span className="text-foreground">{authQuery.data.username}</span>
            </span>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setLocation("/")}
              data-testid="link-view-site"
            >
              View Site
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => logoutMutation.mutate()}
              data-testid="button-logout"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid gap-6 md:grid-cols-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Servers</CardTitle>
              <Server className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="stat-total-servers">
                {statsQuery.data?.totalServers ?? 0}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Clicks</CardTitle>
              <MousePointer className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="stat-total-clicks">
                {statsQuery.data?.totalClicks ?? 0}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">PlayStation</CardTitle>
              <Users className="w-4 h-4 text-blue-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="stat-playstation">
                {statsQuery.data?.byPlatform?.PlayStation ?? 0}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Xbox</CardTitle>
              <Users className="w-4 h-4 text-green-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="stat-xbox">
                {statsQuery.data?.byPlatform?.Xbox ?? 0}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Server className="w-5 h-5" />
              Server Management
            </CardTitle>
          </CardHeader>
          <CardContent>
            {serversQuery.isLoading ? (
              <div className="text-center py-8 text-muted-foreground">Loading servers...</div>
            ) : serversQuery.data?.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">No servers found</div>
            ) : (
              <div className="space-y-3">
                {serversQuery.data?.map((server) => (
                  <div 
                    key={server.id} 
                    className="flex items-center justify-between gap-4 p-4 rounded-md bg-muted/30 border border-border/50 flex-wrap"
                    data-testid={`server-row-${server.id}`}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-medium truncate">{server.name}</h3>
                        {server.isFeatured && (
                          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <Badge variant="outline" className="text-xs">
                          {server.platform}
                        </Badge>
                        <Badge variant="outline" className={`text-xs ${getCategoryColor(server.category)}`}>
                          {getCategoryIcon(server.category)}
                          <span className="ml-1">{server.category}</span>
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {server.clickCount ?? 0} clicks
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 flex-wrap">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">Featured</span>
                        <Switch
                          checked={server.isFeatured ?? false}
                          onCheckedChange={(checked) => 
                            toggleFeaturedMutation.mutate({ id: server.id, isFeatured: checked })
                          }
                          data-testid={`switch-featured-${server.id}`}
                        />
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          if (confirm("Are you sure you want to delete this server?")) {
                            deleteServerMutation.mutate(server.id);
                          }
                        }}
                        data-testid={`button-delete-${server.id}`}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
