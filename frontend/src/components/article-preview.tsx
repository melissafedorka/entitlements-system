"use client";

import {
  DeliveryTruck01Icon,
  LockIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { BrowserFrame } from "@/components/browser-frame";
import { ShimmerButton } from "@/components/ui/shimmer-button";
import { Skeleton } from "@/components/ui/skeleton";
import { useUserEntitlements } from "@/hooks/use-user-entitlements";
import { useUsers } from "@/hooks/use-users";
import { formatWeekday, nextWeekday } from "@/lib/datetime";
import { cn } from "@/lib/utils";
import { FeatureCode } from "@/types";

const FEATURE_LABELS: Record<FeatureCode, string> = {
  [FeatureCode.web_access]: "Web access",
  [FeatureCode.ad_free]: "Ad-free",
  [FeatureCode.print_delivery]: "Print delivery",
};

const SUNDAY_DAY_OF_WEEK = 0;

const ARTICLE = {
  section: "City",
  headline: "Riverside park expansion clears final vote",
  standfirst:
    "After two years of hearings, the council approved twelve new acres of green space along the east bank.",
  byline: "By the Metro Desk",
  paragraphs: [
    "The city council voted 7 to 2 on Tuesday night to approve the long-debated expansion of Riverside Park, ending a two-year process that drew hundreds of residents to public hearings.",
    "The plan converts a stretch of disused rail yard into meadows, a playground and a pedestrian bridge linking the park to the neighborhoods north of the river. Construction is expected to begin next spring.",
    "Supporters argued the east side has gone too long without public green space. Opponents raised concerns about the cost, estimated at $48 million, and about traffic on the surrounding streets during construction.",
    "The parks department says the first phase, including the bridge, could open within eighteen months.",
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
    <div className="w-full max-w-2xl shrink-0">
      <h3 className="text-2xl font-semibold tracking-tight border-b border-foreground/70 pb-2">
        Reader preview
      </h3>

      {data && (
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Features
          </span>
          <FeatureChecklist features={features} />
        </div>
      )}

      {error && (
        <p className="mt-4 font-heading text-sm italic text-destructive">
          Couldn&apos;t load entitlements: {error.message}
        </p>
      )}

      <BrowserFrame url="dailyledger.com/city/riverside-park" className="mt-4">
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
