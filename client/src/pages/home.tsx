import { useState, useMemo } from "react";
import { Link } from "wouter";
import { useServers } from "@/hooks/use-servers";
import { ServerCard } from "@/components/server-card";
import { AddServerDialog } from "@/components/add-server-dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Gamepad2, Shield, Swords, Users, AlertCircle, Star } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";

type PlatformFilter = "PlayStation" | "Xbox" | undefined;
type CategoryFilter = "PVP" | "PVE" | "Roleplay" | undefined;

export default function Home() {
  const [search, setSearch] = useState("");
  const [platform, setPlatform] = useState<PlatformFilter>();
  const [category, setCategory] = useState<CategoryFilter>();

  // Debounced search could be implemented here, but for simplicity passing directly
  const { data: servers, isLoading, error } = useServers({
    search: search || undefined,
    platform,
    category
  });

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-body">
      {/* Hero Section */}
      <div className="relative border-b border-border/40 overflow-hidden">
        {/* Unsplash background with overlay */}
        <div className="absolute inset-0 z-0">
          {/* DayZ/Apocalyptic landscape */}
          <img 
            src="https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2670&auto=format&fit=crop"
            alt="Wasteland Background" 
            className="w-full h-full object-cover opacity-20 filter grayscale contrast-125"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
        </div>

        <div className="container relative z-10 mx-auto px-4 py-16 lg:py-32 flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-display text-white mb-4 sm:mb-6 tracking-tight drop-shadow-xl">
              SURVIVOR <span className="text-primary">HUB</span>
            </h1>
            <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8 sm:mb-10 font-light tracking-wide px-2">
              The premier directory for DayZ Console Servers. Find your next adventure in the wasteland, whether you seek blood, cooperation, or a story.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.4 }}
          >
            <AddServerDialog />
          </motion.div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8 md:py-12 flex-grow">
        {/* Filter Bar */}
        <div className="flex flex-col lg:flex-row gap-4 mb-8 items-stretch lg:items-center justify-between sticky top-2 sm:top-4 z-20 bg-background/80 backdrop-blur-md p-3 sm:p-4 rounded-xl border border-border/50 shadow-lg">
          
          <div className="relative w-full lg:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search signals..." 
              className="pl-10 bg-secondary/30 border-border focus:border-primary/50 transition-all h-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3 items-center w-full lg:w-auto">
            {/* Platform Toggles */}
            <div className="flex items-center bg-secondary/20 p-1 rounded-lg border border-border/30 w-full sm:w-auto justify-center">
              <Button
                variant={platform === undefined ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setPlatform(undefined)}
                className="text-xs h-8 flex-1 sm:flex-none sm:px-4"
              >
                All
              </Button>
              <Button
                variant={platform === "PlayStation" ? "default" : "ghost"}
                size="sm"
                onClick={() => setPlatform(platform === "PlayStation" ? undefined : "PlayStation")}
                className={`text-xs h-8 flex-1 sm:flex-none sm:px-4 ${platform === "PlayStation" ? "bg-[#00439C] hover:bg-[#00439C]/90 text-white" : ""}`}
              >
                PSN
              </Button>
              <Button
                variant={platform === "Xbox" ? "default" : "ghost"}
                size="sm"
                onClick={() => setPlatform(platform === "Xbox" ? undefined : "Xbox")}
                className={`text-xs h-8 flex-1 sm:flex-none sm:px-4 ${platform === "Xbox" ? "bg-[#107C10] hover:bg-[#107C10]/90 text-white" : ""}`}
              >
                XBOX
              </Button>
            </div>

            {/* Category Toggles */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 no-scrollbar w-full sm:w-auto justify-center">
              <Button
                variant={category === "PVP" ? "outline" : "ghost"}
                size="sm"
                onClick={() => setCategory(category === "PVP" ? undefined : "PVP")}
                className={`text-xs h-8 px-3 border-dashed shrink-0 ${category === "PVP" ? "border-red-500 text-red-500 bg-red-500/10" : "text-muted-foreground"}`}
              >
                <Swords className="w-3 h-3 mr-1.5" />
                PVP
              </Button>
              <Button
                variant={category === "PVE" ? "outline" : "ghost"}
                size="sm"
                onClick={() => setCategory(category === "PVE" ? undefined : "PVE")}
                className={`text-xs h-8 px-3 border-dashed shrink-0 ${category === "PVE" ? "border-green-500 text-green-500 bg-green-500/10" : "text-muted-foreground"}`}
              >
                <Shield className="w-3 h-3 mr-1.5" />
                PVE
              </Button>
              <Button
                variant={category === "Roleplay" ? "outline" : "ghost"}
                size="sm"
                onClick={() => setCategory(category === "Roleplay" ? undefined : "Roleplay")}
                className={`text-xs h-8 px-3 border-dashed shrink-0 ${category === "Roleplay" ? "border-purple-500 text-purple-500 bg-purple-500/10" : "text-muted-foreground"}`}
              >
                <Users className="w-3 h-3 mr-1.5" />
                RP
              </Button>
            </div>
          </div>
        </div>

        {/* Results Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-64 rounded-xl bg-secondary/10 border border-border/30 p-4 space-y-4">
                <Skeleton className="h-32 w-full rounded-lg bg-white/5" />
                <Skeleton className="h-6 w-3/4 rounded bg-white/5" />
                <Skeleton className="h-4 w-full rounded bg-white/5" />
                <Skeleton className="h-4 w-1/2 rounded bg-white/5" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-20 bg-red-500/5 border border-red-500/20 rounded-xl">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-red-500 mb-2">Connection Lost</h3>
            <p className="text-muted-foreground">Failed to load server list. Check your connection.</p>
          </div>
        ) : servers && servers.length > 0 ? (
          <div className="space-y-12">
            {/* Featured Servers Section */}
            {servers.some(s => s.isFeatured) && (
              <section>
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                    <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                  </div>
                  <h2 className="text-2xl font-display text-white tracking-tight">FEATURED SURVIVALS</h2>
                </div>
                <motion.div 
                  layout 
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                >
                  <AnimatePresence>
                    {servers.filter(s => s.isFeatured).map((server) => (
                      <ServerCard key={server.id} server={server} />
                    ))}
                  </AnimatePresence>
                </motion.div>
              </section>
            )}

            {/* All/Community Servers Section */}
            <section>
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
                  <Gamepad2 className="h-5 w-5 text-primary" />
                </div>
                <h2 className="text-2xl font-display text-white tracking-tight">COMMUNITY SIGNALS</h2>
              </div>
              <motion.div 
                layout 
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                <AnimatePresence>
                  {servers.filter(s => !s.isFeatured).map((server) => (
                    <ServerCard key={server.id} server={server} />
                  ))}
                </AnimatePresence>
              </motion.div>
            </section>
          </div>
        ) : (
          <div className="text-center py-32 border border-dashed border-border/40 rounded-xl">
            <Gamepad2 className="w-16 h-16 text-muted-foreground/20 mx-auto mb-4" />
            <h3 className="text-xl font-display text-muted-foreground">No Signals Found</h3>
            <p className="text-sm text-muted-foreground/60 mt-2">Try adjusting your filters or search terms.</p>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="border-t border-border/30 bg-black/40 py-12">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl font-display text-foreground/50 mb-4">SURVIVOR HUB</h2>
          <p className="text-sm text-muted-foreground max-w-md mx-auto mb-4">
            Community-driven directory for console survival servers. Not affiliated with Bohemia Interactive.
          </p>
          <Link href="/admin/login">
            <Button variant="ghost" size="sm" className="text-muted-foreground/50" data-testid="link-admin">
              <Shield className="w-3 h-3 mr-1" />
              Admin
            </Button>
          </Link>
        </div>
      </footer>
    </div>
  );
}
