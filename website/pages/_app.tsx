import { ReactNode } from "react";
import { NextComponentType } from "next";
import { AppContext, AppInitialProps, AppLayoutProps } from "next/app";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

import Page from "@layout/page";
import { withoutSearch } from "@utils/analytics-helper";
import { GlobalContext } from "../context/global-context";
import HamburgerMenuContextProvider from "../context/hamburger-menu-context";

import "@styles/globals.css";

const MyApp: NextComponentType<AppContext, AppInitialProps, AppLayoutProps> = ({
  Component,
  pageProps,
}: AppLayoutProps) => {
  const getLayout =
    Component.getLayout || ((page: ReactNode) => <Page>{page}</Page>);
  return (
    <GlobalContext.Provider value={pageProps.global}>
      <HamburgerMenuContextProvider>
        {getLayout(<Component {...pageProps} />)}
        <Analytics beforeSend={withoutSearch} />
        <SpeedInsights beforeSend={withoutSearch} />
      </HamburgerMenuContextProvider>
    </GlobalContext.Provider>
  );
};

export default MyApp;
