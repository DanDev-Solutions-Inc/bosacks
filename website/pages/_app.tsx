import { ReactNode } from "react";
import { NextComponentType } from "next";
import { AppContext, AppInitialProps, AppLayoutProps } from "next/app";

import Page from "@layout/page";
import HamburgerMenuContextProvider from "../context/hamburger-menu-context";

import "@styles/globals.css";

const MyApp: NextComponentType<AppContext, AppInitialProps, AppLayoutProps> = ({
  Component,
  pageProps,
}: AppLayoutProps) => {
  const getLayout =
    Component.getLayout || ((page: ReactNode) => <Page>{page}</Page>);
  return (
    <HamburgerMenuContextProvider>
      {getLayout(<Component {...pageProps} />)}
    </HamburgerMenuContextProvider>
  );
};

export default MyApp;
