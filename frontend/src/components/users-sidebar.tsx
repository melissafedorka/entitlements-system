"use client";

import { Fragment } from "react";
import { AddUserDialog } from "@/components/add-user-dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { SubscriptionStatusBadge } from "@/components/subscription-status-badge";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "@/components/ui/item";
import { useUsers } from "@/hooks/use-users";
import { cn } from "@/lib/utils";

const SKELETON_COUNT = 5;

function UserRowSkeleton() {
  return (
    <Item className="rounded-none px-6" aria-hidden>
      <ItemMedia className="w-5">
        <Skeleton className="h-4 w-5 rounded-lg" />
      </ItemMedia>
      <ItemContent className="gap-2">
        <Skeleton className="h-4 w-32 rounded-lg" />
        <Skeleton className="h-3 w-44 rounded-lg" />
      </ItemContent>
      <ItemContent>
        <Skeleton className="h-5 w-14 rounded-sm" />
      </ItemContent>
    </Item>
  );
}

export function UsersSidebar({
  selectedId,
  onSelect,
}: {
  selectedId: number | null;
  onSelect: (userId: number) => void;
}) {
  const { data: users, error, isLoading } = useUsers();

  return (
    <aside className="flex w-80 flex-col border-r bg-sidebar">
      <div className="flex items-center justify-between border-b border-foreground/70 py-3 pr-4 pl-6">
        <h2 className="text-xl font-semibold tracking-tight">Users</h2>
        <AddUserDialog onCreated={onSelect} />
      </div>

      <ScrollArea className="min-h-0 flex-1">
        {isLoading &&
          [...new Array(SKELETON_COUNT).keys()].map((i) => (
            <UserRowSkeleton key={i} />
          ))}

        {error && (
          <p className="px-6 py-3 font-heading text-sm italic text-destructive">
            The index couldn&apos;t be loaded: {error.message}
          </p>
        )}

        {users?.length === 0 && (
          <p className="px-6 py-3 font-heading text-sm italic text-muted-foreground">
            No users yet.
          </p>
        )}

        <ItemGroup className="gap-0">
          {users?.map((user, i) => {
            const isSelected = user.id === selectedId;
            return (
              <Fragment key={user.id}>
                {i > 0 && <ItemSeparator className="my-0" />}
                <Item
                  render={<button type="button" />}
                  onClick={() => onSelect(user.id)}
                  aria-current={isSelected || undefined}
                  className="cursor-pointer rounded-none px-6 text-left hover:bg-accent aria-current:bg-accent aria-current:shadow-[inset_3px_0_0_var(--brand)]"
                >
                  <ItemMedia
                    className={cn(
                      "w-5 font-heading text-sm italic text-muted-foreground tabular-nums group-hover/item:text-brand",
                      isSelected && "text-brand",
                    )}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </ItemMedia>
                  <ItemContent className="min-w-0 gap-0.5">
                    <ItemTitle
                      className={cn(
                        "w-full font-heading text-base",
                        isSelected && "text-brand",
                      )}
                    >
                      <span className="truncate">{user.name}</span>
                    </ItemTitle>
                    <ItemDescription className="truncate text-xs">
                      {user.email}
                    </ItemDescription>
                  </ItemContent>
                  <ItemContent>
                    <SubscriptionStatusBadge
                      status={user.subscription_status}
                    />
                  </ItemContent>
                </Item>
              </Fragment>
            );
          })}
        </ItemGroup>
      </ScrollArea>
    </aside>
  );
}
