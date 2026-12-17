// What a visitor typed into the article search stays out of analytics: the
// search is in the address (?q=…) so it can be shared, but it is dropped
// before page views and speed reports are sent.
export const withoutSearch = <T extends { url: string }>(event: T): T => {
  const url = new URL(event.url);
  url.searchParams.delete("q");
  return { ...event, url: url.toString() };
};
