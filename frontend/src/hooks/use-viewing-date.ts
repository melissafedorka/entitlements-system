import { format, isValid, parseISO, startOfDay } from "date-fns";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

const DATE_PARAM = "date";
const URL_FORMAT = "yyyy-MM-dd";

export function useViewingDate() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const raw = searchParams.get(DATE_PARAM);
  const parsed = raw ? parseISO(raw) : undefined;
  const viewingDate = parsed && isValid(parsed) ? parsed : undefined;
  const asOfParam = viewingDate
    ? startOfDay(viewingDate).toISOString()
    : undefined;

  function setViewingDate(next: Date | undefined) {
    const params = new URLSearchParams(searchParams);
    if (next) params.set(DATE_PARAM, format(next, URL_FORMAT));
    else params.delete(DATE_PARAM);
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  function withViewingDate(path: string) {
    return viewingDate
      ? `${path}?${DATE_PARAM}=${format(viewingDate, URL_FORMAT)}`
      : path;
  }

  return { viewingDate, asOfParam, setViewingDate, withViewingDate };
}
