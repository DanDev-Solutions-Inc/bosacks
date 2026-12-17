import { useRouter } from "next/router";

import Footer from "@components/footer";
import Navbar from "@components/navbar";
import RouteProgress from "@components/route-progress";
import SiteMotion from "@components/site-motion";
import { LayoutProps } from "@interfaces/LayoutProps";

const Page = ({ children }: LayoutProps) => {
  // A new <main> for each URL, so its content rises in again (globals.css).
  const route = useRouter().asPath.split("#")[0];

  return (
    <div id="outer-container" className="flex min-h-screen flex-col">
      <RouteProgress />
      <SiteMotion />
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
