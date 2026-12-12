import { useRouter } from "next/router";
import { useEffect, useState } from "react";

// Pages fetch from Sanity on the server, so navigation needs visible feedback.
const RouteProgress = () => {
  const { events } = useRouter();
  const [isNavigating, setIsNavigating] = useState(false);

  useEffect(() => {
    const start = () => setIsNavigating(true);
    const stop = () => setIsNavigating(false);

    events.on("routeChangeStart", start);
    events.on("routeChangeComplete", stop);
    events.on("routeChangeError", stop);
    return () => {
      events.off("routeChangeStart", start);
      events.off("routeChangeComplete", stop);
      events.off("routeChangeError", stop);
    };
  }, [events]);

  if (!isNavigating) return null;

  return (
    <div
      role="progressbar"
      aria-label="Loading page"
      className="route-progress fixed inset-x-0 top-0 z-[1200] h-[3px] origin-left bg-primary"
    />
  );
};

export default RouteProgress;
