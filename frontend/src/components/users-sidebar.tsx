"use client";

import { Fragment, useState } from "react";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AddUserDialog } from "@/components/add-user-dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { SubscriptionStatus, type UserRead } from "@/types";

const SKELETON_COUNT = 5;

const GROUP_ORDER = [
  SubscriptionStatus.active,
  SubscriptionStatus.scheduled,
  SubscriptionStatus.expired,
  SubscriptionStatus.revoked,
  null,
];

type StatusGroup = (typeof GROUP_ORDER)[number];
type Filter = "all" | SubscriptionStatus | "none";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: SubscriptionStatus.active, label: "Active" },
  { value: SubscriptionStatus.scheduled, label: "Scheduled" },
  { value: SubscriptionStatus.expired, label: "Expired" },
  { value: SubscriptionStatus.revoked, label: "Revoked" },
  { value: "none", label: "No plan" },
];

function filterFor(status: StatusGroup): Filter {
  return status ?? "none";
}

function CountBadge({ count }: { count: number }) {
  return (
    <span className="min-w-6 self-center rounded-full bg-muted px-1.5 text-center text-[0.6875rem] leading-4 font-medium text-muted-foreground tabular-nums">
      {count}
    </span>
  );
}

function groupByStatus(users: UserRead[]) {
  return GROUP_ORDER.map((status) => ({
    status,
    filter: filterFor(status),
    users: users
      .filter((user) => (user.subscription_status ?? null) === status)
      .sort((a, b) => a.name.localeCompare(b.name)),
  })).filter((group) => group.users.length > 0);
}

function UserRowSkeleton() {
  return (
    <Item className="rounded-none px-6" aria-hidden>
      <ItemMedia>
        <Skeleton className="size-8 rounded-full" />
      </ItemMedia>
      <ItemContent className="gap-2">
        <Skeleton className="h-4 w-32 rounded-lg" />
        <Skeleton className="h-3 w-44 rounded-lg" />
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
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");

  const groups = groupByStatus(users ?? []);
  const query = search.trim().toLowerCase();
  const visibleUsers = groups
    .filter((g) => filter === "all" || g.filter === filter)
    .flatMap((g) => g.users)
    .filter(
      (user) =>
        !query ||
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query),
    );

  function countFor(value: Filter) {
    if (value === "all") return users?.length ?? 0;
    return groups.find((g) => g.filter === value)?.users.length ?? 0;
  }

  return (
    <aside className="flex w-72 shrink-0 flex-col border-r bg-sidebar">
      <div className="flex items-center justify-between bg-secondary py-3 pr-4 pl-6">
        <div className="flex items-baseline gap-2">
          <h2 className="text-xl font-semibold tracking-tight">Users</h2>
          {users && (
            <span className="rounded-full bg-background px-2 py-0.5 text-xs font-medium text-muted-foreground tabular-nums">
              {users.length}
            </span>
          )}
        </div>
        <AddUserDialog onCreated={onSelect} />
      </div>

      <div className="flex shrink-0 items-center gap-2 border-b px-4 py-3">
        <div className="relative min-w-0 flex-1">
          <HugeiconsIcon
            icon={Search01Icon}
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search"
            aria-label="Search users by name or email"
            className="h-8 pl-9"
          />
        </div>

        <Select<Filter>
          items={FILTERS}
          value={filter}
          onValueChange={(next) => next && setFilter(next)}
        >
          <SelectTrigger
            size="sm"
            aria-label="Filter by status"
            className="shrink-0"
          >
            <SelectValue>
              {(value: Filter) => (
                <span className="flex items-center gap-2">
                  {FILTERS.find((item) => item.value === value)?.label}
                  <CountBadge count={countFor(value)} />
                </span>
              )}
            </SelectValue>
          </SelectTrigger>
          <SelectContent
            alignItemWithTrigger={false}
            align="end"
            className="min-w-48"
          >
            {FILTERS.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
                <CountBadge count={countFor(item.value)} />
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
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

        {users && users.length > 0 && visibleUsers.length === 0 && (
          <p className="px-6 py-3 font-heading text-sm italic text-muted-foreground">
            No users match.
          </p>
        )}

        <ItemGroup className="gap-0">
          {visibleUsers.map((user, i) => {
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
                  <ItemMedia>
                    <Avatar aria-hidden>
                      <AvatarFallback
                        className={cn(
                          "font-heading font-semibold group-hover/item:text-brand",
                          isSelected &&
                            "bg-brand text-brand-foreground group-hover/item:text-brand-foreground",
                        )}
                      >
                        {user.name.trim().charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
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
                </Item>
              </Fragment>
            );
          })}
        </ItemGroup>
      </ScrollArea>
    </aside>
  );
}
