import { useViewingDate } from "@/hooks/use-viewing-date";
import { api, SWR_KEYS, unwrap } from "@/lib/api";
import { useSWRConfig } from "swr";
import type { SubscriptionCreate, SubscriptionRead } from "@/types";

export function useSubscriptionMutations(userId: number) {
  const { mutate } = useSWRConfig();
  const { asOfParam } = useViewingDate();

  async function refresh() {
    await Promise.all([
      mutate(SWR_KEYS.users(asOfParam)),
      mutate(SWR_KEYS.userSubscriptions(userId, asOfParam)),
      mutate(SWR_KEYS.userEntitlements(userId, asOfParam)),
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
