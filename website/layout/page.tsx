import Footer from "@components/footer";
import Navbar from "@components/navbar";
import { LayoutProps } from "@interfaces/LayoutProps";

const Page = ({ children }: LayoutProps) => {
  return (
    <div id="outer-container">
      <Navbar />
      <main id="page-wrap">{children}</main>
      <Footer />
    </div>
  );
};

export default Page;
