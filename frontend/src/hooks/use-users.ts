import { useHydrated } from "@/hooks/use-hydrated";
import { useViewingDate } from "@/hooks/use-viewing-date";
import { api, SWR_KEYS, unwrap } from "@/lib/api";
import useSWR from "swr";

export function useUsers() {
  const { asOfParam } = useViewingDate();
  const isHydrated = useHydrated();
  const { data, error, isLoading } = useSWR(SWR_KEYS.users(asOfParam), async () =>
    unwrap(
      await api.GET("/users", {
        params: { query: asOfParam ? { as_of: asOfParam } : undefined },
      }),
    ),
  );

  // The sidebar can fill the shared cache before the page has hydrated. Report
  // "loading" until then so the first render matches the server's HTML.
  if (!isHydrated) return { data: undefined, error: undefined, isLoading: true };
  return { data, error, isLoading };
}
