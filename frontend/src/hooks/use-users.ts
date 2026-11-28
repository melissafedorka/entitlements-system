import { useViewingDate } from "@/hooks/use-viewing-date";
import { api, unwrap } from "@/lib/api";
import useSWR from "swr";

export function useUsers() {
  const { asOfParam } = useViewingDate();
  return useSWR(["users", asOfParam ?? null], async () =>
    unwrap(
      await api.GET("/users", {
        params: { query: asOfParam ? { as_of: asOfParam } : undefined },
      }),
    ),
  );
}
