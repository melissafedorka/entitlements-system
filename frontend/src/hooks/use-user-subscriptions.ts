import { useViewingDate } from "@/hooks/use-viewing-date";
import { api, unwrap } from "@/lib/api";
import useSWR from "swr";

export function useUserSubscriptions(userId: number | null) {
  const { asOfParam } = useViewingDate();
  return useSWR(
    userId === null ? null : ["users", userId, "subscriptions", asOfParam ?? null],
    async () =>
      unwrap(
        await api.GET("/users/{user_id}/subscriptions", {
          params: {
            path: { user_id: userId as number },
            query: asOfParam ? { as_of: asOfParam } : undefined,
          },
        }),
      ),
  );
}
