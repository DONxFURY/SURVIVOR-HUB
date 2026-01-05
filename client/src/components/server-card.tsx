import { type Server } from "@shared/schema";
import { Copy, Gamepad2, Shield, Swords, Users, ExternalLink, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

const CATEGORY_CONFIG = {
  PVE: { color: "text-green-500 border-green-500/30 bg-green-500/10", icon: Shield },
  PVP: { color: "text-red-500 border-red-500/30 bg-red-500/10", icon: Swords },
  Roleplay: { color: "text-purple-400 border-purple-400/30 bg-purple-400/10", icon: Users },
};

const PLATFORM_CONFIG = {
  PlayStation: { color: "text-blue-400", label: "PS4/PS5" },
  Xbox: { color: "text-green-400", label: "Xbox" },
};

interface ServerCardProps {
  server: Server;
}

export function ServerCard({ server }: ServerCardProps) {
  const { toast } = useToast();
  const CategoryIcon = CATEGORY_CONFIG[server.category as keyof typeof CATEGORY_CONFIG]?.icon || Users;
  const categoryStyle = CATEGORY_CONFIG[server.category as keyof typeof CATEGORY_CONFIG]?.color || "";
  const platformStyle = PLATFORM_CONFIG[server.platform as keyof typeof PLATFORM_CONFIG]?.color || "";

  const handleCopy = () => {
    navigator.clipboard.writeText(server.connectionInfo);
    toast({
      title: "Connection Info Copied",
      description: "Paste it into your console browser to join.",
      duration: 2000,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3 }}
    >
      <Card className={`h-full bg-secondary/20 border-border/50 backdrop-blur-sm overflow-hidden flex flex-col hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10 transition-all duration-300 group ${server.isFeatured ? 'ring-1 ring-yellow-500/50 shadow-lg shadow-yellow-500/5' : ''}`}>
        <div className="relative h-32 w-full bg-black/40 overflow-hidden border-b border-border/50">
          {server.isFeatured && (
            <div className="absolute top-2 right-2 z-10 animate-pulse bg-yellow-500/20 backdrop-blur-md p-1 rounded-full border border-yellow-500/30">
              <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
            </div>
          )}
          {server.imageUrl ? (
            <img 
              src={server.imageUrl} 
              alt={server.name} 
              className="w-full h-full object-cover opacity-60 group-hover:opacity-80 group-hover:scale-105 transition-all duration-500" 
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-secondary/50 to-background">
              <Gamepad2 className="w-12 h-12 text-muted-foreground/30" />
            </div>
          )}
          
          <div className="absolute top-3 left-3 flex gap-2">
            <Badge variant="outline" className={`backdrop-blur-md bg-black/50 ${platformStyle} border-current`}>
              {server.platform === 'PlayStation' ? 'PlayStation' : 'Xbox'}
            </Badge>
          </div>
          
          <div className="absolute top-3 right-3">
            <Badge variant="outline" className={`backdrop-blur-md bg-black/50 ${categoryStyle}`}>
              <CategoryIcon className="w-3 h-3 mr-1" />
              {server.category}
            </Badge>
          </div>
        </div>

        <CardHeader className="pb-2">
          <h3 className="text-xl font-display text-foreground line-clamp-1 group-hover:text-primary transition-colors">
            {server.name}
          </h3>
        </CardHeader>

        <CardContent className="flex-grow">
          <p className="text-sm text-muted-foreground line-clamp-3 mb-4 font-light">
            {server.description}
          </p>
        </CardContent>

        <CardFooter className="pt-2 border-t border-border/30 bg-black/20 gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            className="flex-1 text-xs font-mono h-9 border-primary/20 hover:border-primary/50 hover:bg-primary/10 hover:text-primary transition-all"
            onClick={handleCopy}
          >
            <Copy className="w-3.5 h-3.5 mr-2" />
            IP/NAME
          </Button>
          
          {server.discordUrl && (
            <Button 
              variant="default" 
              size="sm" 
              className="flex-1 text-xs font-bold h-9 bg-[#5865F2] hover:bg-[#4752C4] text-white"
              onClick={() => window.open(server.discordUrl!, '_blank')}
            >
              <ExternalLink className="w-3.5 h-3.5 mr-2" />
              DISCORD
            </Button>
          )}
        </CardFooter>
      </Card>
    </motion.div>
  );
}
