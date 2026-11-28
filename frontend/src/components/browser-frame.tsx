import { SquareLock02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "@/lib/utils";

export function BrowserFrame({
  url,
  className,
  children,
}: {
  url: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border bg-card shadow-md",
        className,
      )}
    >
      <div className="grid grid-cols-[3.5rem_1fr_3.5rem] items-center border-b bg-muted/60 px-3 py-2">
        <div className="flex gap-1.5" aria-hidden>
          <span className="size-2.5 rounded-full bg-muted-foreground/25" />
          <span className="size-2.5 rounded-full bg-muted-foreground/25" />
          <span className="size-2.5 rounded-full bg-muted-foreground/25" />
        </div>
        <div className="flex min-w-0 items-center justify-center gap-1.5 rounded-md border bg-background px-3 py-1 text-xs text-muted-foreground">
          <HugeiconsIcon icon={SquareLock02Icon} className="size-3 shrink-0" />
          <span className="truncate">{url}</span>
        </div>
      </div>
      {children}
    </div>
  );
}
