import { describe, expect, it } from "vitest";
import {
  formatDate,
  formatWeekday,
  nextWeekday,
  sortByDate,
} from "@/lib/datetime";

const SUNDAY = 0;
const WEDNESDAY = 3;
const SATURDAY = 6;

describe("formatDate", () => {
  it("formats an ISO string as a medium date", () => {
    const iso = new Date(2026, 2, 15, 12).toISOString();
    expect(formatDate(iso)).toBe("Mar 15, 2026");
  });

  it("accepts a Date", () => {
    expect(formatDate(new Date(2026, 2, 15, 12))).toBe("Mar 15, 2026");
  });

  it.each([null, undefined, ""])("returns null for %j", (value) => {
    expect(formatDate(value)).toBeNull();
  });
});

describe("sortByDate", () => {
  const items = [
    { id: 1, starts_at: "2026-01-01T00:00:00Z" },
    { id: 2, starts_at: "2026-06-01T00:00:00Z" },
    { id: 3, starts_at: "2026-03-01T00:00:00Z" },
  ];

  it("sorts newest first", () => {
    expect(sortByDate(items).map((item) => item.id)).toEqual([2, 3, 1]);
  });

  it("does not mutate the input", () => {
    const original = [...items];
    sortByDate(items);
    expect(items).toEqual(original);
  });

  it("handles an empty list", () => {
    expect(sortByDate([])).toEqual([]);
  });
});

describe("nextWeekday", () => {
  const saturday = new Date(2026, 10, 28, 9, 30);

  it("returns the next occurrence later in the week", () => {
    const result = nextWeekday(SUNDAY, saturday);
    expect(result.getDay()).toBe(SUNDAY);
    expect(result.getDate()).toBe(29);
  });

  it("skips a full week when today is already that weekday", () => {
    const result = nextWeekday(SATURDAY, saturday);
    expect(result.getDay()).toBe(SATURDAY);
    expect(result.getDate()).toBe(5);
    expect(result.getMonth()).toBe(11);
  });

  it("rolls over into the next month", () => {
    const result = nextWeekday(WEDNESDAY, saturday);
    expect(result.getMonth()).toBe(11);
    expect(result.getDate()).toBe(2);
  });

  it("keeps the time of day and does not mutate the input", () => {
    const result = nextWeekday(SUNDAY, saturday);
    expect(result.getHours()).toBe(9);
    expect(result.getMinutes()).toBe(30);
    expect(saturday.getDate()).toBe(28);
  });
});

describe("formatWeekday", () => {
  it("formats as weekday, month and day", () => {
    expect(formatWeekday(new Date(2026, 10, 29))).toBe("Sunday, Nov 29");
  });
});
