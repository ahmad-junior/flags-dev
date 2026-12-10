"use client";

import Script from "next/script";
import "@/styles/globals.css";
import type { AppProps } from "next/app";
import type { NextPage } from "next";
import { ReactNode } from "react";
import { Toaster } from "sonner";
import Navigation from "@/components/navigation/Navigation";
import ServiceWorkerRegistration from "@/components/PWA/ServiceWorkerRegistration";

import Footer from "@/components/layout/Footer";
import TerminalLauncher from "@/components/home/terminal/TerminalLauncher";
import { TerminalEffectsProvider } from "@/components/home/terminal/TerminalEffectsContext";

import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

type NextPageWithLayout = NextPage & {
  getLayout?: (page: ReactNode) => ReactNode;
};

type AppPropsWithLayout = AppProps & {
  Component: NextPageWithLayout;
};

export default function MyApp({ Component, pageProps }: AppPropsWithLayout) {
  const getLayout = Component.getLayout ?? ((page) => page);

  return (
    <>
      <ServiceWorkerRegistration />
      <Script
        id="adsense-script"
        async
        strategy="afterInteractive"
        src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5501202176561362"
        crossOrigin="anonymous"
      />
      <Analytics />
      <SpeedInsights />
      <TerminalEffectsProvider>
        <Navigation />
        <main className="min-h-screen flex flex-col">
          {getLayout(<Component {...pageProps} />)}
        </main>

        <Toaster
          position="top-right"
          richColors
          closeButton
          duration={4000}
          visibleToasts={4}
          expand={false}
        />
        <Footer />
        <TerminalLauncher />
      </TerminalEffectsProvider>
    </>
  );
}
