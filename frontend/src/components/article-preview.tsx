"use client";

import {
  DeliveryTruck01Icon,
  LockIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { ErrorAlert } from "@/components/error-alert";
import { BrowserFrame } from "@/components/browser-frame";
import { SectionHeading } from "@/components/section-heading";
import { ShimmerButton } from "@/components/ui/shimmer-button";
import { Skeleton } from "@/components/ui/skeleton";
import { useUserEntitlements } from "@/hooks/use-user-entitlements";
import { useUsers } from "@/hooks/use-users";
import { formatWeekday, nextWeekday } from "@/lib/datetime";
import { FEATURE_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { FeatureCode } from "@/types";

const SUNDAY_DAY_OF_WEEK = 0;

const ARTICLE = {
  section: "D.C.",
  headline: "Metro weighs later weekend service as ridership rebounds",
  standfirst:
    "A proposal before the transit board would keep trains running until 2 a.m. on Fridays and Saturdays across all six lines.",
  byline: "By the Metro Desk",
  paragraphs: [
    "Metro could soon run trains later on weekend nights under a proposal the transit authority's board will consider this month, as ridership across the D.C. region continues its steady climb.",
    "The plan would extend Friday and Saturday service until 2 a.m. on all six lines, with trains arriving every 15 minutes after midnight. Officials say late-night trips around stations such as Gallery Place, U Street and Navy Yard have grown faster than any other time of day.",
    "Supporters, including restaurant and venue owners, say the change would help workers and visitors get home safely. Some riders have raised concerns about the cost and about less time for overnight track maintenance.",
    "If approved, the later hours could take effect as early as this summer. The board is expected to hold a public comment period before a final vote.",
  ],
};

function AdSlot({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex h-20 items-center justify-center border border-dashed border-muted-foreground/40 bg-muted/60",
        className,
      )}
    >
      <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        Advertisement
      </span>
    </div>
  );
}

function FeatureChecklist({ features }: { features: Set<FeatureCode> }) {
  const enabled = Object.values(FeatureCode).filter((code) =>
    features.has(code),
  );

  if (enabled.length === 0) {
    return <p className="text-xs text-muted-foreground">No active features</p>;
  }

  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1">
      {enabled.map((code) => (
        <li key={code} className="flex items-center gap-1.5 text-xs">
          <HugeiconsIcon icon={Tick02Icon} className="size-3.5 text-brand" />
          {FEATURE_LABELS[code]}
        </li>
      ))}
    </ul>
  );
}

function PrintDeliveryNotice() {
  return (
    <div className="flex items-center gap-3 border-b bg-brand/5 px-6 py-2.5">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
        <HugeiconsIcon icon={DeliveryTruck01Icon} className="size-4" />
      </span>
      <div className="leading-tight">
        <p className="text-sm font-medium">
          Your next print edition is on its way
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Arriving{" "}
          <span className="font-heading text-sm italic text-foreground">
            {formatWeekday(nextWeekday(SUNDAY_DAY_OF_WEEK))}
          </span>
        </p>
      </div>
    </div>
  );
}

function PaywallNotice() {
  return (
    <div className="mt-2 border-t-2 border-brand pt-5 text-center">
      <HugeiconsIcon icon={LockIcon} className="mx-auto size-5 text-brand" />
      <p className="mt-2 font-heading text-lg font-semibold">
        Subscribe to keep reading
      </p>
      <p className="mt-1 text-sm text-muted-foreground">
        Get unlimited access to The Daily Ledger, starting with a digital
        subscription.
      </p>
      <ShimmerButton
        type="button"
        tabIndex={-1}
        background="var(--brand)"
        shimmerColor="var(--brand-foreground)"
        borderRadius="0.175rem"
        className="mx-auto mt-4 h-8 px-4 text-sm font-medium text-brand-foreground"
      >
        See plans
      </ShimmerButton>
    </div>
  );
}

function PreviewSkeleton() {
  return (
    <div className="space-y-3 p-6">
      <Skeleton className="h-3 w-16 rounded-sm" />
      <Skeleton className="h-7 w-full rounded-sm" />
      <Skeleton className="h-7 w-3/4 rounded-sm" />
      <Skeleton className="mt-4 h-3 w-full rounded-sm" />
      <Skeleton className="h-3 w-full rounded-sm" />
      <Skeleton className="h-3 w-2/3 rounded-sm" />
    </div>
  );
}

export function ArticlePreview({ userId }: { userId: number }) {
  const { data, error, isLoading } = useUserEntitlements(userId);
  const { data: users } = useUsers();
  const user = users?.find((u) => u.id === userId);
  const features = new Set(data?.features ?? []);

  const canRead = features.has(FeatureCode.web_access);
  const showAds = !features.has(FeatureCode.ad_free);
  const getsPrint = features.has(FeatureCode.print_delivery);

  const visibleArticleParagraphs = canRead
    ? ARTICLE.paragraphs
    : ARTICLE.paragraphs.slice(0, 1);

  return (
    <div className="w-full max-w-xl shrink-0">
      <SectionHeading>Reader preview</SectionHeading>

      {data && (
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Features
          </span>
          <FeatureChecklist features={features} />
        </div>
      )}

      {error && (
        <ErrorAlert
          message={`Couldn't load entitlements: ${error.message}`}
          className="mt-4"
        />
      )}

      <BrowserFrame url="dailyledger.com/dc/metro-weekend-service" className="mt-4">
        <div className="flex items-center justify-between gap-3 border-b px-6 py-2">
          <span className="font-heading text-sm font-semibold">
            The Daily Ledger
          </span>
          {user && (
            <span className="truncate text-xs text-muted-foreground">
              Signed in as <span className="text-foreground">{user.name}</span>
            </span>
          )}
        </div>
        {getsPrint && <PrintDeliveryNotice />}

        {isLoading ? (
          <PreviewSkeleton />
        ) : (
          data && (
            <div className="p-6">
              {showAds && <AdSlot className="mb-5" />}

              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-brand">
                {ARTICLE.section}
              </p>
              <p className="mt-2 font-heading text-xl leading-tight font-semibold tracking-tight">
                {ARTICLE.headline}
              </p>
              <p className="mt-2 font-heading text-base italic text-muted-foreground">
                {ARTICLE.standfirst}
              </p>
              <p className="mt-3 border-y py-1.5 text-xs text-muted-foreground">
                {ARTICLE.byline}
              </p>

              <div className="relative mt-4 space-y-3 font-heading text-[0.9375rem] leading-relaxed">
                {visibleArticleParagraphs.map((text, i) => (
                  <div key={i} className="space-y-3">
                    <p
                      className={cn(
                        i === 0 &&
                          "first-letter:float-left first-letter:mr-1.5 first-letter:text-5xl first-letter:leading-[0.85] first-letter:font-semibold",
                      )}
                    >
                      {text}
                    </p>
                    {showAds && canRead && i === 1 && <AdSlot />}
                  </div>
                ))}

                {!canRead && (
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-card to-transparent" />
                )}
              </div>

              {!canRead && <PaywallNotice />}
            </div>
          )
        )}
      </BrowserFrame>
    </div>
  );
}
