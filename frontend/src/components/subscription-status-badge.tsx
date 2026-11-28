import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { SubscriptionStatus } from "@/types";
import { ComponentProps } from "react";

type BadgeVariant = ComponentProps<typeof Badge>["variant"];

const STATUS_STYLES: Record<
  SubscriptionStatus | "none",
  { label: string; variant: BadgeVariant }
> = {
  active: { label: "Active", variant: "default" },
  scheduled: { label: "Scheduled", variant: "outline" },
  expired: { label: "Expired", variant: "secondary" },
  revoked: { label: "Revoked", variant: "destructive" },
  none: { label: "No plan", variant: "ghost" },
};

export function SubscriptionStatusBadge({
  status,
  className,
}: {
  status: SubscriptionStatus | null | undefined;
  className?: string;
}) {
  const { label, variant } = STATUS_STYLES[status ?? "none"];

  return (
    <Badge
      variant={variant}
      className={cn(
        "rounded-sm text-[0.625rem] font-semibold uppercase tracking-[0.12em]",
        variant === "ghost" &&
          "text-muted-foreground border border-muted-foreground/50",
        className,
      )}
    >
      {label}
    </Badge>
  );
}
