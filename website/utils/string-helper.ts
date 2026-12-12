const snipLength = 150;

export const snipDescription = (description: string) => {
  if (!description) return "";

  if (description.length < snipLength) {
    return description;
  }
  return `${description.slice(0, snipLength).trimEnd()}...`;
};

// Category titles in Sanity can carry a trailing colon ("BoSacks Speaks Out: ").
export const formatCategory = (category: string) =>
  (category ?? "").replace(/:?\s*$/, "");
