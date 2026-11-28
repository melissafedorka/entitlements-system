"use client";

import { useState } from "react";
import { isSameDay } from "date-fns";
import { Cancel01Icon, Clock01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useViewingDate } from "@/hooks/use-viewing-date";
import { formatDate } from "@/lib/datetime";
import { cn } from "@/lib/utils";
import {
  DATE_PRESET_KEYS,
  DATE_PRESETS,
  type DatePreset,
} from "@/lib/constants";

const PRESETS = DATE_PRESET_KEYS.filter((key) => key !== "custom");

function presetLabel(preset: DatePreset) {
  return preset === "none" ? "Today" : DATE_PRESETS[preset].label;
}

function presetFor(date: Date | undefined): DatePreset {
  if (!date) return "none";
  const now = new Date();
  const match = PRESETS.find((key) => {
    const end = DATE_PRESETS[key].end(now);
    return end && isSameDay(end, date);
  });
  return match ?? "custom";
}

export function ViewingDatePicker() {
  const { viewingDate, setViewingDate } = useViewingDate();
  const [open, setOpen] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);

  const selected = presetFor(viewingDate);
  const isPreviewing = selected !== "none";

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (next) setShowCalendar(selected === "custom");
  }

  function choose(next: Date | undefined) {
    setViewingDate(next);
    setOpen(false);
  }

  return (
    <div
      className={cn(
        "flex h-9 items-center rounded-full border text-sm transition-colors",
        isPreviewing
          ? "border-brand/40 bg-brand/10 text-brand"
          : "hover:border-foreground/40",
      )}
    >
      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger
          render={
            <button
              type="button"
              className={cn(
                "flex h-full cursor-pointer items-center gap-2 rounded-full px-3.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                isPreviewing
                  ? "rounded-r-none pr-2.5 hover:bg-brand/15"
                  : "hover:bg-accent",
              )}
            />
          }
        >
          <HugeiconsIcon icon={Clock01Icon} className="size-4" />
          <span className="hidden text-[0.6875rem] font-semibold uppercase tracking-[0.2em] opacity-70 md:inline">
            Viewing
          </span>
          <span className="font-medium tabular-nums">
            {viewingDate ? formatDate(viewingDate.toISOString()) : "Today"}
          </span>
        </PopoverTrigger>

        <PopoverContent align="end" className="w-80">
          <PopoverHeader>
            <PopoverTitle>Viewing date</PopoverTitle>
            <PopoverDescription>
              See subscriptions and entitlements as they stand on
              another day.
            </PopoverDescription>
          </PopoverHeader>

          <div className="grid grid-cols-3 gap-2">
            {PRESETS.map((key) => (
              <Button
                key={key}
                type="button"
                size="sm"
                variant={selected === key ? "default" : "outline"}
                onClick={() => choose(DATE_PRESETS[key].end(new Date()))}
              >
                {presetLabel(key)}
              </Button>
            ))}
          </div>

          <Button
            type="button"
            size="sm"
            variant={selected === "custom" ? "default" : "ghost"}
            onClick={() => setShowCalendar((v) => !v)}
            className="w-full"
          >
            {selected === "custom" && viewingDate
              ? `Custom · ${formatDate(viewingDate.toISOString())}`
              : DATE_PRESETS.custom.label}
          </Button>

          {showCalendar && (
            <Calendar
              mode="single"
              selected={viewingDate}
              onSelect={(next) => {
                if (!next) return;
                choose(isSameDay(next, new Date()) ? undefined : next);
              }}
              defaultMonth={viewingDate}
              className="mx-auto rounded-lg border"
            />
          )}
        </PopoverContent>
      </Popover>

      {isPreviewing && (
        <button
          type="button"
          aria-label="Back to today"
          onClick={() => setViewingDate(undefined)}
          className="flex h-full cursor-pointer items-center rounded-r-full border-l border-brand/30 pr-3 pl-2.5 transition-colors hover:bg-brand/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <HugeiconsIcon icon={Cancel01Icon} className="size-3.5" />
        </button>
      )}
    </div>
  );
}
