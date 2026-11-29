import { useViewingDate } from "@/hooks/use-viewing-date";
import { api, SWR_KEYS, unwrap } from "@/lib/api";
import useSWR from "swr";

export function useUsers() {
  const { asOfParam } = useViewingDate();
  return useSWR(
    SWR_KEYS.users(asOfParam),
    async () =>
      unwrap(
        await api.GET("/users", {
          params: { query: asOfParam ? { as_of: asOfParam } : undefined },
        }),
      ),
  );
}
