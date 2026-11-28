import { useUserEntitlements } from "@/hooks/use-user-entitlements";
import { useUserSubscriptions } from "@/hooks/use-user-subscriptions";
import { api, unwrap } from "@/lib/api";
import { isUsersListKey } from "@/lib/swr-keys";
import { useSWRConfig } from "swr";
import type { SubscriptionCreate, SubscriptionRead } from "@/types";

export function useSubscriptionMutations(userId: number) {
  const { mutate } = useSWRConfig();
  const subscriptions = useUserSubscriptions(userId);
  const entitlements = useUserEntitlements(userId);

  async function refresh() {
    await Promise.all([
      mutate(isUsersListKey),
      subscriptions.mutate(),
      entitlements.mutate(),
    ]);
  }

  async function addSubscription(
    body: SubscriptionCreate,
  ): Promise<SubscriptionRead> {
    const subscription = unwrap(
      await api.POST("/users/{user_id}/subscriptions", {
        params: { path: { user_id: userId } },
        body,
      }),
    );
    await refresh();
    return subscription;
  }

  async function revokeSubscription(
    subscriptionId: number,
  ): Promise<SubscriptionRead> {
    const subscription = unwrap(
      await api.POST("/subscriptions/{subscription_id}/revoke", {
        params: { path: { subscription_id: subscriptionId } },
      }),
    );
    await refresh();
    return subscription;
  }

  return { addSubscription, revokeSubscription };
}
