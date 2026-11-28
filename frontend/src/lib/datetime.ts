const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" });

export function formatDate(value: string | null | undefined) {
  return value ? dateFormat.format(new Date(value)) : null;
}

export function sortByDate<T extends { starts_at: string }>(items: T[]) {
  return [...items].sort(
    (a, b) => new Date(b.starts_at).getTime() - new Date(a.starts_at).getTime(),
  );
}
