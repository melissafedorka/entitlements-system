import { api, unwrap } from "@/lib/api";
import useSWR from "swr";

export function useUserEntitlements(userId: number | null, asOf?: string) {
  return useSWR(
    userId === null ? null : ["users", userId, "entitlements", asOf ?? null],
    async () =>
      unwrap(
        await api.GET("/users/{user_id}/entitlements", {
          params: {
            path: { user_id: userId as number },
            query: asOf ? { as_of: asOf } : undefined,
          },
        }),
      ),
  );
}
