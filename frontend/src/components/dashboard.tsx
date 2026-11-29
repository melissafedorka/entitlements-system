"use client";

import { ErrorAlert } from "@/components/error-alert";
import { SectionHeading } from "@/components/section-heading";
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
  return users.filter((user) =>
    statuses.includes(user.subscription_status ?? null),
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

function UserStats({ users }: { users: UserRead[] | undefined }) {
  const count = (...statuses: (SubscriptionStatus | null)[]) =>
    users && withStatus(users, ...statuses).length;
  const total = users?.length ?? 0;

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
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
      <StatTile label="No plan" value={count(null)} detail="Never subscribed" />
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
    <ul className="space-y-4">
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

  const renderContent = () => {
    if (error) {
      return <ErrorAlert message={`Couldn't load users: ${error.message}`} />;
    }

    return (
      <>
        <UserStats users={users} />
        <div className="flex flex-col gap-3">
          <SectionHeading>Status breakdown</SectionHeading>
          <p className="text-sm text-muted-foreground">
            Share of all users by their current subscription status
          </p>
          <StatusBreakdown users={users} />
        </div>
      </>
    );
  };

  return (
    <div className="flex-1 overflow-y-auto px-10 py-8 flex gap-6 flex-col">
      <div>
        <p className="text-sm font-semibold uppercase tracking-widest text-brand">
          Overview
        </p>
        <h2 className="text-3xl font-semibold tracking-tight">
          Users at a glance
        </h2>
        <p className="font-heading italic text-muted-foreground">
          As of {viewingDate ? formatDate(viewingDate.toISOString()) : "today"}
        </p>
      </div>

      {renderContent()}
    </div>
  );
}
