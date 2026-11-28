"use client";

import { ArticlePreview } from "@/components/article-preview";
import { SubscriptionStatusBadge } from "@/components/subscription-status-badge";
import { UserSubscriptions } from "@/components/user-subscriptions";
import { useUsers } from "@/hooks/use-users";

export function UserDetail({ userId }: { userId: number | null }) {
  const { data: users } = useUsers();
  const user = users?.find((u) => u.id === userId);

  if (!user) {
    return (
      <div className="flex flex-1 items-center justify-center p-8">
        <div className="max-w-md text-center">
          <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-brand">
            Subscription Admin
          </p>
          <h2 className="mt-3 text-4xl font-semibold tracking-tight">
            Select a user
          </h2>
          <div className="mx-auto my-5 h-px w-16 bg-foreground/40" />
          <p className="font-heading text-lg italic text-muted-foreground">
            Choose a name from the list to see their details.
          </p>
        </div>
      </div>
    );
  }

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
