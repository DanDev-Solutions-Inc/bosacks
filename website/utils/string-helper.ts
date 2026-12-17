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

// Links copied out of ChatGPT carry its tracking tag.
export const cleanHref = (href?: string) =>
  href
    ?.replace(/([?&])utm_source=chatgpt\.com(&|(?=#|$))/g, (_match, start, end) =>
      end ? start : ""
    );

export const escapeXml = (value: string) =>
  value.replace(/[<>&'"]/g, (character) => `&#${character.charCodeAt(0)};`);
