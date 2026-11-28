"use client";

import { ArticlePreview } from "@/components/article-preview";
import { Dashboard } from "@/components/dashboard";
import { SubscriptionStatusBadge } from "@/components/subscription-status-badge";
import { UserSubscriptions } from "@/components/user-subscriptions";
import { useUsers } from "@/hooks/use-users";

export function UserDetail({ userId }: { userId: number | null }) {
  const { data: users } = useUsers();
  const user = users?.find((u) => u.id === userId);

  if (!user) return <Dashboard />;

  return (
    <article className="flex-1 overflow-y-auto px-10 py-8">
      <header className="mb-4 flex flex-wrap items-center gap-4">
        <h2 className="text-3xl font-semibold tracking-tight">{user.name}</h2>
        <SubscriptionStatusBadge status={user.subscription_status} />
      </header>
      <div className="flex flex-col gap-8 xl:flex-row xl:items-start">
        <UserSubscriptions userId={user.id} />
        <ArticlePreview userId={user.id} />
      </div>
    </article>
  );
}
