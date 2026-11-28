import { api, unwrap } from "@/lib/api";
import useSWR from "swr";

export function useUserSubscriptions(userId: number | null, asOf?: string) {
  return useSWR(
    userId === null ? null : ["users", userId, "subscriptions", asOf ?? null],
    async () =>
      unwrap(
        await api.GET("/users/{user_id}/subscriptions", {
          params: {
            path: { user_id: userId as number },
            query: asOf ? { as_of: asOf } : undefined,
          },
        }),
      ),
  );
}
