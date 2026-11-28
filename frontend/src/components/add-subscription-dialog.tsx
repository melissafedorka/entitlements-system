"use client";

import { useState, type SubmitEvent } from "react";
import { addMonths, addWeeks, addYears, endOfDay, startOfDay } from "date-fns";
import { Add01Icon, Calendar03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useSubscriptionMutations } from "@/hooks/use-subscription-mutations";
import { formatDate } from "@/lib/datetime";
import { ProductCode } from "@/types";

const PRODUCT_ITEMS = Object.values(ProductCode).map((value) => ({
  value,
  label: value.charAt(0).toUpperCase() + value.slice(1),
}));

const DURATIONS = {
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

type Duration = keyof typeof DURATIONS;

const DURATION_ITEMS = (Object.keys(DURATIONS) as Duration[]).map((value) => ({
  value,
  label: DURATIONS[value].label,
}));

function resolveEndDate(duration: Duration, customDate: Date | undefined) {
  return duration === "custom"
    ? customDate
    : DURATIONS[duration].end(new Date());
}

function ProductSelect({
  value,
  onChange,
}: {
  value: ProductCode;
  onChange: (value: ProductCode) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="new-sub-product">Product</Label>
      <Select
        items={PRODUCT_ITEMS}
        value={value}
        onValueChange={(next) => next && onChange(next)}
      >
        <SelectTrigger id="new-sub-product" className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          {PRODUCT_ITEMS.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function EndDatePicker({
  value,
  onChange,
}: {
  value: Date | undefined;
  onChange: (value: Date | undefined) => void;
}) {
  const [open, setOpen] = useState(!value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            aria-label="End date"
            className="w-full justify-start font-normal data-[empty=true]:text-muted-foreground"
            data-empty={!value}
          />
        }
      >
        <HugeiconsIcon icon={Calendar03Icon} data-icon="inline-start" />
        {value ? formatDate(value.toISOString()) : "Pick an end date"}
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={value}
          onSelect={(date) => {
            onChange(date);
            setOpen(false);
          }}
          disabled={{ before: startOfDay(new Date()) }}
          defaultMonth={value}
        />
      </PopoverContent>
    </Popover>
  );
}

function DurationField({
  duration,
  onDurationChange,
  customDate,
  onCustomDateChange,
}: {
  duration: Duration;
  onDurationChange: (value: Duration) => void;
  customDate: Date | undefined;
  onCustomDateChange: (value: Date | undefined) => void;
}) {
  const endDate = resolveEndDate(duration, customDate);

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="new-sub-duration">Duration</Label>
      <Select
        items={DURATION_ITEMS}
        value={duration}
        onValueChange={(next) => next && onDurationChange(next)}
      >
        <SelectTrigger id="new-sub-duration" className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          {DURATION_ITEMS.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {duration === "custom" ? (
        <EndDatePicker value={customDate} onChange={onCustomDateChange} />
      ) : (
        endDate && (
          <p className="text-xs text-muted-foreground">
            Ends{" "}
            <span className="text-foreground">
              {formatDate(endDate.toISOString())}
            </span>
          </p>
        )
      )}
    </div>
  );
}

export function AddSubscriptionDialog({ userId }: { userId: number }) {
  const { addSubscription } = useSubscriptionMutations(userId);
  const [open, setOpen] = useState(false);
  const [product, setProduct] = useState<ProductCode>(ProductCode.digital);
  const [duration, setDuration] = useState<Duration>("none");
  const [customDate, setCustomDate] = useState<Date | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function resetForm() {
    setProduct(ProductCode.digital);
    setDuration("none");
    setCustomDate(undefined);
    setError(null);
  }

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) resetForm();
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (duration === "custom" && !customDate) {
      setError("Pick an end date, or choose a different duration.");
      return;
    }

    const endDate = resolveEndDate(duration, customDate);
    setIsSubmitting(true);
    setError(null);
    try {
      await addSubscription({
        product_code: product,
        expires_at: endDate ? endOfDay(endDate).toISOString() : null,
      });
      handleOpenChange(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Couldn't add subscription",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        <HugeiconsIcon icon={Add01Icon} data-icon="inline-start" />
        Add
      </DialogTrigger>

      <DialogContent>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Add subscription</DialogTitle>
            <DialogDescription>
              Starts immediately and runs until the end of its last day.
            </DialogDescription>
          </DialogHeader>

          <ProductSelect value={product} onChange={setProduct} />
          <DurationField
            duration={duration}
            onDurationChange={setDuration}
            customDate={customDate}
            onCustomDateChange={setCustomDate}
          />

          {error && (
            <p className="font-heading text-sm italic text-destructive">
              {error}
            </p>
          )}

          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>
              Cancel
            </DialogClose>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Adding…" : "Add subscription"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
