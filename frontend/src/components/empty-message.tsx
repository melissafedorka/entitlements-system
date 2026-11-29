import { InformationCircleIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "@/lib/utils";

export function EmptyMessage({
  message,
  className,
}: {
  message: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center text-sm text-muted-foreground",
        className,
      )}
    >
      <HugeiconsIcon icon={InformationCircleIcon} className="size-5" />
      {message}
    </div>
  );
}
