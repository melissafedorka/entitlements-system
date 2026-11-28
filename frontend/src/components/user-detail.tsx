"use client";

import { SubscriptionStatusBadge } from "@/components/subscription-status-badge";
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
      <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-brand">
        User No. {user.id}
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-4 border-b border-foreground/70 pb-4">
        <h2 className="text-4xl font-semibold tracking-tight [font-variation-settings:'opsz'_144]">
          {user.name}
        </h2>
        <SubscriptionStatusBadge status={user.subscription_status} />
      </div>

      <dl className="mt-6 grid max-w-xl grid-cols-[8rem_1fr] gap-x-6 gap-y-3 text-sm">
        <dt className="text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          ID
        </dt>
        <dd className="tabular-nums">{user.id}</dd>
        <dt className="text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Email
        </dt>
        <dd>{user.email}</dd>
        <dt className="text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Status
        </dt>
        <dd className="capitalize">{user.subscription_status ?? "No plan"}</dd>
      </dl>
    </article>
  );
}
