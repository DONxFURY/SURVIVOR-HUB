import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertServer } from "@shared/routes";

// GET /api/servers
export function useServers(filters?: { platform?: 'PlayStation' | 'Xbox', category?: 'PVP' | 'PVE' | 'Roleplay', search?: string }) {
  const queryKey = [api.servers.list.path, filters];
  
  return useQuery({
    queryKey,
    queryFn: async () => {
      // Construct URL with query params
      const url = new URL(window.location.origin + api.servers.list.path);
      if (filters?.platform) url.searchParams.append('platform', filters.platform);
      if (filters?.category) url.searchParams.append('category', filters.category);
      if (filters?.search) url.searchParams.append('search', filters.search);

      const res = await fetch(url.toString(), { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch servers");
      
      return api.servers.list.responses[200].parse(await res.json());
    },
  });
}

// GET /api/servers/:id
export function useServer(id: number) {
  return useQuery({
    queryKey: [api.servers.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.servers.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch server details");
      
      return api.servers.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

// POST /api/servers
export function useCreateServer() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: InsertServer) => {
      const res = await fetch(api.servers.create.path, {
        method: api.servers.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = api.servers.create.responses[400].parse(await res.json());
          throw new Error(error.message || "Validation failed");
        }
        throw new Error("Failed to create server listing");
      }

      return api.servers.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.servers.list.path] });
    },
  });
}
