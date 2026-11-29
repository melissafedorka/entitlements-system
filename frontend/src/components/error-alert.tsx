import { Alert02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export function ErrorAlert({
  message,
  className,
}: {
  message: string;
  className?: string;
}) {
  return (
    <Alert variant="destructive" className={className}>
      <HugeiconsIcon icon={Alert02Icon} />
      <AlertTitle className="min-w-0 wrap-break-word">{message}</AlertTitle>
      <AlertDescription>Please try again.</AlertDescription>
    </Alert>
  );
}
