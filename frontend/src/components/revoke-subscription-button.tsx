"use client";

import { useState } from "react";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useSubscriptionMutations } from "@/hooks/use-subscription-mutations";
import type { SubscriptionRead } from "@/types";

export function RevokeSubscriptionButton({
  userId,
  subscription,
}: {
  userId: number;
  subscription: SubscriptionRead;
}) {
  const { revokeSubscription } = useSubscriptionMutations(userId);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) setError(null);
  }

  async function handleRevoke() {
    setIsSubmitting(true);
    setError(null);
    try {
      await revokeSubscription(subscription.id);
      setOpen(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Couldn't revoke subscription",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogTrigger
        render={
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label="Revoke subscription"
            title="Revoke subscription"
            className="text-muted-foreground/60 group-hover/row:text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
          />
        }
      >
        <HugeiconsIcon icon={Cancel01Icon} />
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Revoke subscription?</AlertDialogTitle>
          <AlertDialogDescription>
            The <span className="capitalize">{subscription.product_code}</span>{" "}
            subscription ends now and its features are removed right away. This
            can&apos;t be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {error && (
          <p className="font-heading text-sm italic text-destructive">
            {error}
          </p>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={handleRevoke}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Revoking…" : "Revoke"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
