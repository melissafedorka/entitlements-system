"use client";

import { SubscriptionStatusBadge } from "@/components/subscription-status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useUserSubscriptions } from "@/hooks/use-user-subscriptions";
import { formatDate, sortByDate } from "@/lib/datetime";
import type { SubscriptionRead } from "@/types";

const SKELETON_ROWS = 2;
const TABLE_COLUMNS = ["Product", "Status", "Starts", "Ends"];

function endDate(sub: SubscriptionRead) {
  return formatDate(sub.revoked_at ?? sub.expires_at) ?? "—";
}

export function UserSubscriptions({ userId }: { userId: number }) {
  const {
    data: subscriptions,
    error,
    isLoading,
  } = useUserSubscriptions(userId);

  const rows = sortByDate(subscriptions ?? []);

  return (
    <div className="mt-5 max-w-3xl">
      <h3 className="border-b border-foreground/70 pb-2 text-2xl font-semibold tracking-tight">
        Subscriptions
      </h3>

      {error && (
        <p className="mt-4 font-heading text-sm italic text-destructive">
          Couldn&apos;t load subscriptions: {error.message}
        </p>
      )}

      {subscriptions?.length === 0 && (
        <p className="mt-4 font-heading italic text-muted-foreground">
          No subscriptions
        </p>
      )}

      {(isLoading || rows.length > 0) && (
        <Table className="mt-2">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              {TABLE_COLUMNS.map((label) => (
                <TableHead
                  key={label}
                  className="text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-muted-foreground"
                >
                  {label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading &&
              [...new Array(SKELETON_ROWS).keys()].map((i) => (
                <TableRow key={i}>
                  <TableCell>
                    <Skeleton className="h-4 w-20 rounded-sm" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-5 w-16 rounded-sm" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-24 rounded-sm" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-24 rounded-sm" />
                  </TableCell>
                </TableRow>
              ))}

            {rows.map((sub) => (
              <TableRow key={sub.id}>
                <TableCell className="font-heading text-base capitalize">
                  {sub.product_code}
                </TableCell>
                <TableCell>
                  <SubscriptionStatusBadge status={sub.status} />
                </TableCell>
                <TableCell className="tabular-nums">
                  {formatDate(sub.starts_at)}
                </TableCell>
                <TableCell className="tabular-nums text-muted-foreground">
                  {endDate(sub)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
