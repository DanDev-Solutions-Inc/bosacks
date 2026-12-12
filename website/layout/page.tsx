import Footer from "@components/footer";
import Navbar from "@components/navbar";
import RouteProgress from "@components/route-progress";
import { LayoutProps } from "@interfaces/LayoutProps";

const Page = ({ children }: LayoutProps) => {
  return (
    <div id="outer-container" className="flex min-h-screen flex-col">
      <RouteProgress />
      <Navbar />
      {/* Vertical page spacing lives here so every page matches. */}
      <main id="page-wrap" className="grow py-8 [overflow-wrap:anywhere] md:py-12">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default Page;
