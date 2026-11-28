"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useUsers } from "@/hooks/use-users";
import { useViewingDate } from "@/hooks/use-viewing-date";
import { USER_STATUSES } from "@/lib/constants";
import { formatDate } from "@/lib/datetime";
import { cn } from "@/lib/utils";
import { SubscriptionStatus, type UserRead } from "@/types";

function percent(part: number, whole: number) {
  return whole === 0 ? 0 : Math.round((part / whole) * 100);
}

function withStatus(
  users: UserRead[],
  ...statuses: (SubscriptionStatus | null)[]
) {
  return users
    .filter((u) => statuses.includes(u.subscription_status ?? null))
    .sort((a, b) => a.name.localeCompare(b.name));
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="border-b border-foreground/70 pb-2 text-2xl font-semibold tracking-tight">
      {children}
    </h3>
  );
}

function StatTile({
  label,
  value,
  detail,
  emphasis = false,
}: {
  label: string;
  value: number | undefined;
  detail?: string;
  emphasis?: boolean;
}) {
  return (
    <div className="rounded-sm border bg-card px-5 py-4 shadow-sm">
      <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        {label}
      </p>
      {value === undefined ? (
        <Skeleton className="mt-2 h-9 w-12 rounded-sm" />
      ) : (
        <p
          className={cn(
            "mt-1 font-heading text-4xl font-semibold tabular-nums",
            emphasis && "text-brand",
          )}
        >
          {value}
        </p>
      )}
      <p className="mt-1 h-4 text-xs text-muted-foreground">{detail}</p>
    </div>
  );
}

function StatusBreakdown({ users }: { users: UserRead[] | undefined }) {
  if (!users) {
    return (
      <div className="mt-5 space-y-5">
        {USER_STATUSES.map((row) => (
          <Skeleton key={row.label} className="h-8 w-full rounded-sm" />
        ))}
      </div>
    );
  }

  return (
    <ul className="mt-5 space-y-4">
      {USER_STATUSES.map((row) => {
        const count = withStatus(users, row.status).length;
        const share = percent(count, users.length);
        return (
          <li
            key={row.label}
            title={`${row.label}: ${count} users (${share}%)`}
          >
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span>{row.label}</span>
              <span className="text-muted-foreground tabular-nums">
                <span className="font-medium text-foreground">{count}</span> ·{" "}
                {share}%
              </span>
            </div>
            <div className="mt-1.5 h-2 rounded-sm bg-muted">
              <div
                className="h-full rounded-sm bg-brand"
                style={{ width: `${share}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function Dashboard() {
  const { viewingDate } = useViewingDate();
  const { data: users, error } = useUsers();

  const total = users?.length ?? 0;
  const count = (...statuses: (SubscriptionStatus | null)[]) =>
    users && withStatus(users, ...statuses).length;

  return (
    <article className="flex-1 overflow-y-auto px-10 py-8">
      <header className="mb-8">
        <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-brand">
          Overview
        </p>
        <h2 className="mt-1 text-3xl font-semibold tracking-tight">
          Users at a glance
        </h2>
        <p className="mt-1 font-heading italic text-muted-foreground">
          As of {viewingDate ? formatDate(viewingDate.toISOString()) : "today"}
        </p>
      </header>

      {error && (
        <p className="mb-6 font-heading text-sm italic text-destructive">
          Couldn&apos;t load users: {error.message}
        </p>
      )}

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatTile label="Users" value={users && total} />
        <StatTile
          label="Active"
          value={count(SubscriptionStatus.active)}
          detail={
            users &&
            `${percent(count(SubscriptionStatus.active) ?? 0, total)}% of users`
          }
          emphasis
        />
        <StatTile
          label="Scheduled"
          value={count(SubscriptionStatus.scheduled)}
          detail="Starting later"
        />
        <StatTile
          label="Lapsed"
          value={count(SubscriptionStatus.expired, SubscriptionStatus.revoked)}
          detail={
            users &&
            `${count(SubscriptionStatus.expired)} expired · ${count(SubscriptionStatus.revoked)} revoked`
          }
        />
        <StatTile
          label="No plan"
          value={count(null)}
          detail="Never subscribed"
        />
      </section>

      <section className="mt-10">
        <SectionHeading>Status breakdown</SectionHeading>
        <p className="mt-2 text-sm text-muted-foreground">
          Share of all users by their current subscription status
        </p>
        <StatusBreakdown users={users} />
      </section>
    </article>
  );
}
