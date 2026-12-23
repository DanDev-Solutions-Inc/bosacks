import { useRouter } from "next/router";

import ClickTracking from "@components/click-tracking";
import Footer from "@components/footer";
import Navbar from "@components/navbar";
import RouteProgress from "@components/route-progress";
import SiteMotion from "@components/site-motion";
import { LayoutProps } from "@interfaces/LayoutProps";

const Page = ({ children }: LayoutProps) => {
  const { asPath, pathname } = useRouter();
  // A new <main> for each URL, so its content rises in again (globals.css).
  // Not for the filters /articles keeps in its URL: rebuilding the page there
  // would take the focus out of the search box while someone is typing.
  const route = pathname === "/articles" ? pathname : asPath.split("#")[0];

  return (
    <div id="outer-container" className="flex min-h-screen flex-col">
      <RouteProgress />
      <SiteMotion />
      <ClickTracking />
      <Navbar />
      {/* Vertical page spacing lives here so every page matches. */}
      <main
        key={route}
        id="page-wrap"
        data-rise
        className="grow py-8 [overflow-wrap:anywhere] md:py-12"
      >
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default Page;
