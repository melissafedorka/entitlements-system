"use client";

import { ArticlePreview } from "@/components/article-preview";
import { Skeleton } from "@/components/ui/skeleton";
import { SubscriptionStatusBadge } from "@/components/subscription-status-badge";
import { UserSubscriptions } from "@/components/user-subscriptions";
import { useUsers } from "@/hooks/use-users";

export function UserDetailSkeleton() {
  return (
    <div className="flex-1 px-10 py-8" aria-hidden>
      <Skeleton className="h-9 w-56 rounded-sm" />
    </div>
  );
}

export function UserDetail({ userId }: { userId: number }) {
  const { data: users, error } = useUsers();
  const user = users?.find((u) => u.id === userId);

  if (!users && !error) return <UserDetailSkeleton />;

  if (!user) {
    return (
      <article className="flex-1 overflow-y-auto px-10 py-8">
        {error ? (
          <p className="font-heading text-sm italic text-destructive">
            Couldn&apos;t load user: {error.message}
          </p>
        ) : (
          <>
            <h2 className="text-3xl font-semibold tracking-tight">
              User not found
            </h2>
            <p className="mt-1 font-heading italic text-muted-foreground">
              Choose someone from the list to see their details.
            </p>
          </>
        )}
      </article>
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
