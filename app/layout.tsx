import type { CSSProperties } from "react";
import type { Metadata, Viewport } from "next";
import { Chivo, Chivo_Mono } from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import {
  buildBootstrap,
  buildCssVariables,
} from "./lib/agentic-build/config.mjs";

const chivoSans = Chivo({
  variable: "--font-chivo-sans",
  subsets: ["latin"],
});

const chivoMono = Chivo_Mono({
  variable: "--font-chivo-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  viewportFit: "cover",
};

const title = "Sanju | Frontend Developer";
const description =
  "Sanju is a frontend developer at CoinSwitch, building fast, responsive web applications with React, Next.js, and TypeScript.";

const profile = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "@id": "https://sanju.fyi/#profile",
  url: "https://sanju.fyi/",
  name: title,
  description,
  mainEntity: {
    "@type": "Person",
    "@id": "https://sanju.fyi/#sanju",
    name: "Sanju",
    url: "https://sanju.fyi/",
    jobTitle: "Frontend Developer",
    worksFor: {
      "@type": "Organization",
      name: "CoinSwitch",
      url: "https://coinswitch.co/",
    },
    sameAs: [
      "https://github.com/TheDAOS",
      "https://mastodon.social/@thedaos",
      "https://www.linkedin.com/in/sanju-santhosh-38b9431b2",
    ],
  },
};

export const metadata: Metadata = {
  metadataBase: new URL("https://sanju.fyi"),
  title,
  description,
  other: { "page-type": "software", "site-kind": "software" },
  alternates: { canonical: "https://sanju.fyi/" },
  authors: [{ name: "Sanju" }],
  creator: "Sanju",
  openGraph: {
    title,
    description,
    url: "https://sanju.fyi/",
    siteName: "Sanju Portfolio",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 675,
        alt: title,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og-image.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-type="software"
      data-radius="sharp"
      data-buttons="solid"
      data-motion="live"
      style={buildCssVariables as CSSProperties}
      suppressHydrationWarning
    >
      <body
        className={`${chivoSans.variable} ${chivoMono.variable} antialiased`}
      >
        <script dangerouslySetInnerHTML={{ __html: buildBootstrap }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(profile).replace(/</g, "\\u003c"),
          }}
        />
        <noscript>
          <style>{`.project-tabs{display:none!important}.work-panels{display:block!important}.work-panel{position:relative!important;visibility:visible!important;opacity:1!important;display:grid!important;margin-block:48px}.projects-section{height:auto!important}.animation-toggle{display:none!important}`}</style>
        </noscript>
        {children}
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
