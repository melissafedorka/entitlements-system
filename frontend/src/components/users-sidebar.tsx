"use client";

import { Fragment, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { EmptyMessage } from "@/components/empty-message";
import { ErrorAlert } from "@/components/error-alert";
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
import { useViewingDate } from "@/hooks/use-viewing-date";
import { USER_STATUSES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { SubscriptionStatus, type UserRead } from "@/types";
import { Badge } from "@/components/ui/badge";

const SKELETON_COUNT = 5;

type Filter = "all" | SubscriptionStatus | "none";

function filterFor(status: SubscriptionStatus | null): Filter {
  return status ?? "none";
}

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  ...USER_STATUSES.map(({ status, label }) => ({
    value: filterFor(status),
    label,
  })),
];

function CountBadge({ count }: { count: number }) {
  return (
    <Badge variant="outline" className="tabular-nums w-5.5 text-[0.6rem]">
      {count}
    </Badge>
  );
}

function groupByStatus(users: UserRead[]) {
  return USER_STATUSES.map(({ status }) => ({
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

function SidebarHeader({
  userCount,
  onUserCreated,
}: {
  userCount?: number;
  onUserCreated: (id: number) => void;
}) {
  return (
    <div className="flex items-center justify-between bg-secondary py-3 pr-4 pl-6">
      <div className="flex flex-col">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-semibold tracking-tight">Users</h2>
          {userCount !== undefined && (
            <span className="rounded-full bg-background px-2 py-0.5 text-xs font-medium text-muted-foreground tabular-nums">
              {userCount}
            </span>
          )}
        </div>
        <p className="font-heading text-xs italic text-muted-foreground">
          Subscriptions and access
        </p>
      </div>
      <AddUserDialog onCreated={onUserCreated} />
    </div>
  );
}

function SearchInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="relative min-w-0 flex-1">
      <HugeiconsIcon
        icon={Search01Icon}
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search"
        aria-label="Search users by name or email"
        className="h-8 pl-9"
      />
    </div>
  );
}

function StatusFilter({
  value,
  onChange,
  countFor,
}: {
  value: Filter;
  onChange: (value: Filter) => void;
  countFor: (value: Filter) => number;
}) {
  return (
    <Select<Filter>
      items={FILTERS}
      value={value}
      onValueChange={(next) => next && onChange(next)}
    >
      <SelectTrigger
        size="sm"
        aria-label="Filter by status"
        className="shrink-0"
      >
        <SelectValue>
          {(selected: Filter) => (
            <span className="flex items-center gap-2">
              {FILTERS.find((item) => item.value === selected)?.label}
              <CountBadge count={countFor(selected)} />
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
  );
}

function UserRow({
  user,
  isSelected,
  onSelect,
}: {
  user: UserRead;
  isSelected: boolean;
  onSelect: (id: number) => void;
}) {
  return (
    <Item
      render={<button type="button" />}
      onClick={() => onSelect(user.id)}
      aria-current={isSelected || undefined}
      className="cursor-pointer rounded-none px-6 text-left hover:bg-accent aria-current:bg-accent aria-current:shadow-[inset_3px_0_0_var(--brand)]"
    >
      <ItemMedia>
        <Avatar>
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
  );
}

export function UsersSidebar() {
  const router = useRouter();
  const { userId } = useParams<{ userId?: string }>();
  const { withViewingDate } = useViewingDate();
  const selectedId = Number(userId) || null;

  const onSelect = (id: number) => {
    router.push(withViewingDate(`/users/${id}`), { scroll: false });
  };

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
      <SidebarHeader userCount={users?.length} onUserCreated={onSelect} />

      <div className="flex items-center gap-2 border-b px-4 py-3">
        <SearchInput value={search} onChange={setSearch} />
        <StatusFilter value={filter} onChange={setFilter} countFor={countFor} />
      </div>

      <ScrollArea className="min-h-0 flex-1">
        {isLoading &&
          [...new Array(SKELETON_COUNT).keys()].map((i) => (
            <UserRowSkeleton key={i} />
          ))}

        {error && (
          <ErrorAlert
            message={`Couldn't load users: ${error.message}`}
            className="m-4 w-auto"
          />
        )}

        {users?.length === 0 && (
          <EmptyMessage message="No users yet" className="pt-3" />
        )}

        {users && users.length > 0 && visibleUsers.length === 0 && (
          <EmptyMessage message="No users match" className="pt-3" />
        )}

        <ItemGroup className="gap-0">
          {visibleUsers.map((user, i) => (
            <Fragment key={user.id}>
              {i > 0 && <ItemSeparator className="my-0" />}
              <UserRow
                user={user}
                isSelected={user.id === selectedId}
                onSelect={onSelect}
              />
            </Fragment>
          ))}
        </ItemGroup>
      </ScrollArea>
    </aside>
  );
}
