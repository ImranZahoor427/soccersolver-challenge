import { useQuery } from "@tanstack/react-query";
import { fetchFilters } from "@/api/endpoints";

export function useFilters() {
  return useQuery({
    queryKey: ["filters"],
    queryFn: fetchFilters,
    staleTime: Infinity,
  });
}
