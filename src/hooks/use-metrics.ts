import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import type { MetricsData } from "@/types";

export function useMetrics() {
  const { token } = useAuth();

  return useQuery<MetricsData>({
    queryKey: ["metrics"],
    queryFn: async () => {
      const res = await fetch("/api/metrics", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (!res.ok) {
        throw new Error("Erro ao carregar métricas");
      }
      return res.json();
    },
    enabled: !!token,
  });
}
