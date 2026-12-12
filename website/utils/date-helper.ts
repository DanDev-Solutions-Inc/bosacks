export const dateHelper = (date: string) => {
  return new Date(date).toLocaleDateString("en-US", {
    // publishedDate has no time, so it parses as UTC midnight. Formatting in
    // local time would show the previous day in the Americas.
    timeZone: "UTC",
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};
