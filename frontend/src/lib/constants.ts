import { addMonths, addWeeks, addYears } from "date-fns";
import { FeatureCode, SubscriptionStatus } from "@/types";

export const FEATURE_LABELS: Record<FeatureCode, string> = {
  [FeatureCode.web_access]: "Web access",
  [FeatureCode.ad_free]: "Ad-free",
  [FeatureCode.print_delivery]: "Print delivery",
};

export const USER_STATUSES: {
  status: SubscriptionStatus | null;
  label: string;
}[] = [
  { status: SubscriptionStatus.active, label: "Active" },
  { status: SubscriptionStatus.scheduled, label: "Scheduled" },
  { status: SubscriptionStatus.expired, label: "Expired" },
  { status: SubscriptionStatus.revoked, label: "Revoked" },
  { status: null, label: "No plan" },
];

export const DATE_PRESETS = {
  none: { label: "No end date", end: () => undefined },
  week: { label: "1 week", end: (from: Date) => addWeeks(from, 1) },
  month: { label: "1 month", end: (from: Date) => addMonths(from, 1) },
  quarter: { label: "3 months", end: (from: Date) => addMonths(from, 3) },
  half: { label: "6 months", end: (from: Date) => addMonths(from, 6) },
  year: { label: "1 year", end: (from: Date) => addYears(from, 1) },
  custom: { label: "Custom date", end: () => undefined },
} satisfies Record<
  string,
  { label: string; end: (from: Date) => Date | undefined }
>;

export type DatePreset = keyof typeof DATE_PRESETS;

export const DATE_PRESET_KEYS = Object.keys(DATE_PRESETS) as DatePreset[];
