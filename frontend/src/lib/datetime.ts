const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" });

export function formatDate(value: Date | string | null | undefined) {
  return value ? dateFormat.format(new Date(value)) : null;
}

export function sortByDate<T extends { starts_at: string }>(items: T[]) {
  return [...items].sort(
    (a, b) => new Date(b.starts_at).getTime() - new Date(a.starts_at).getTime(),
  );
}

const weekdayFormat = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "short",
  day: "numeric",
});

export function nextWeekday(weekday: number, from = new Date()) {
  const date = new Date(from);
  const daysAhead = (weekday - date.getDay() + 7) % 7 || 7;
  date.setDate(date.getDate() + daysAhead);
  return date;
}

export function formatWeekday(date: Date) {
  return weekdayFormat.format(date);
}
