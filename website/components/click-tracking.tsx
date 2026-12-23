import { useEffect } from "react";

import { trackEvent } from "@utils/analytics-helper";
import useGlobal from "../hooks/useGlobal";

const articlePath = /^\/[^/]+\/[^/]+\/?$/;

const getLabel = (element: Element) =>
  (
    element.getAttribute("aria-label") ||
    element.textContent?.trim() ||
    element.querySelector("img")?.alt ||
    ""
  ).replace(/\s+/g, " ");

const trackLink = (link: HTMLAnchorElement, area: string, subscribe?: string) => {
  const label = getLabel(link);

  if (subscribe && link.href === subscribe) {
    trackEvent("Subscribe Click", { area, label });
  } else if (link.protocol === "mailto:") {
    trackEvent("Contact Click", { area });
  } else if (link.origin !== location.origin) {
    // Without the query, which can carry personal details.
    trackEvent("Outbound Click", {
      area,
      label,
      url: link.origin + link.pathname,
    });
  } else if (articlePath.test(link.pathname)) {
    trackEvent("Article Click", { area, path: link.pathname });
  } else {
    trackEvent("Navigation Click", { area, label, path: link.pathname });
  }
};

// Reports clicks on every link and button to Vercel Analytics, including links
// in Sanity content. Renders nothing. The area is the closest data-track-area.
// Anything inside data-track-ignore is left out: it sends its own events.
const ClickTracking = () => {
  const subscribeLink = useGlobal()?.subscribeLink;

  useEffect(() => {
    // Through an anchor, so it is written the way link.href will be.
    const anchor = document.createElement("a");
    if (subscribeLink) anchor.href = subscribeLink;
    const subscribe = anchor.href;

    const onClick = (event: MouseEvent) => {
      // auxclick also fires for the right button; only the middle one opens links.
      if (event.type === "auxclick" && event.button !== 1) return;
      const element = (event.target as Element).closest<HTMLElement>(
        "a[href], button"
      );
      if (!element || element.closest("[data-track-ignore]")) return;
      const area =
        element.closest<HTMLElement>("[data-track-area]")?.dataset.trackArea ??
        "page";

      if (element instanceof HTMLAnchorElement) {
        trackLink(element, area, subscribe);
      } else if (event.type === "click") {
        trackEvent("Button Click", { area, label: getLabel(element) });
      }
    };

    // Capture, so it runs before a click changes the label or leaves the page.
    document.addEventListener("click", onClick, { capture: true });
    document.addEventListener("auxclick", onClick, { capture: true });
    return () => {
      document.removeEventListener("click", onClick, { capture: true });
      document.removeEventListener("auxclick", onClick, { capture: true });
    };
  }, [subscribeLink]);

  return null;
};

export default ClickTracking;
