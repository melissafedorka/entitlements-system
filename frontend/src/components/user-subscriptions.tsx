"use client";

import { EmptyMessage } from "@/components/empty-message";
import { ErrorAlert } from "@/components/error-alert";
import { AddSubscriptionDialog } from "@/components/add-subscription-dialog";
import { SectionHeading } from "@/components/section-heading";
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
import { RevokeSubscriptionButton } from "@/components/revoke-subscription-button";
import { SubscriptionStatus, type SubscriptionRead } from "@/types";

const SKELETON_ROWS = 2;
const TABLE_COLUMNS = ["Product", "Status", "Starts", "Ends"];
const REVOCABLE_STATUSES = new Set([
  SubscriptionStatus.active,
  SubscriptionStatus.scheduled,
]);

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
    <div className="min-w-0 flex-1">
      <SectionHeading>Subscriptions</SectionHeading>

      {error && (
        <ErrorAlert
          message={`Couldn't load subscriptions: ${error.message}`}
          className="mt-4"
        />
      )}

      {subscriptions?.length === 0 && (
        <EmptyMessage message="No subscriptions" className="mt-4" />
      )}

      {(isLoading || rows.length > 0) && (
        <div className="mt-4 overflow-hidden rounded-sm border bg-card shadow-sm">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                {TABLE_COLUMNS.map((label) => (
                  <TableHead
                    key={label}
                    className="px-3 text-[0.6875rem] font-semibold uppercase tracking-widest text-muted-foreground"
                  >
                    {label}
                  </TableHead>
                ))}
                <TableHead className="px-3">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading &&
                [...new Array(SKELETON_ROWS).keys()].map((index) => (
                  <TableRow key={index}>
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
                    <TableCell />
                  </TableRow>
                ))}

              {rows.map((subscription) => (
                <TableRow key={subscription.id} className="group/row">
                  <TableCell className="font-heading text-base capitalize">
                    {subscription.product_code}
                  </TableCell>
                  <TableCell>
                    <SubscriptionStatusBadge status={subscription.status} />
                  </TableCell>
                  <TableCell className="tabular-nums">
                    {formatDate(subscription.starts_at)}
                  </TableCell>
                  <TableCell className="tabular-nums text-muted-foreground">
                    {endDate(subscription)}
                  </TableCell>
                  <TableCell className="w-px pr-2 text-right">
                    {!subscription.revoked_at &&
                      REVOCABLE_STATUSES.has(subscription.status) && (
                        <RevokeSubscriptionButton
                          userId={userId}
                          subscription={subscription}
                        />
                      )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <div className="mt-4">
        <AddSubscriptionDialog userId={userId} />
      </div>
    </div>
  );
}
