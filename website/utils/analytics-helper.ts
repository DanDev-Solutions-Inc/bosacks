import { track } from "@vercel/analytics";

type EventName =
  | "Subscribe Click"
  | "Contact Click"
  | "Outbound Click"
  | "Article Click"
  | "Navigation Click"
  | "Button Click"
  | "Article Search"
  | "Category Filter"
  | "Article Sort";

// Vercel rejects values longer than this.
const maxValueLength = 255;

// Every custom event goes through here, so the names stay consistent in the
// dashboard. Never pass anything a visitor typed.
export const trackEvent = (
  name: EventName,
  properties: Record<string, string | number> = {}
) =>
  track(
    name,
    Object.fromEntries(
      Object.entries(properties).map(([key, value]) => [
        key,
        typeof value === "string" ? value.slice(0, maxValueLength) : value,
      ])
    )
  );

// What a visitor typed into the article search stays out of analytics: the
// search is in the address (?q=…) so it can be shared, but it is dropped
// before page views and speed reports are sent.
export const withoutSearch = <T extends { url: string }>(event: T): T => {
  const url = new URL(event.url);
  url.searchParams.delete("q");
  return { ...event, url: url.toString() };
};
