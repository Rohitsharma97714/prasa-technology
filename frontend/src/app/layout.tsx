
import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";

import { seoConfig } from "@/config/seo";

import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(seoConfig.siteUrl),

  title: {
    default: seoConfig.defaultTitle,
    template: "%s | PRASA Technology",
  },

  description: seoConfig.defaultDescription,

  applicationName: seoConfig.siteName,

  keywords: [...seoConfig.keywords],

  robots: {
    index: seoConfig.indexingEnabled,
    follow: seoConfig.indexingEnabled,
  },

  openGraph: {
    type: "website",
    siteName: seoConfig.siteName,
    locale: seoConfig.locale,
    title: seoConfig.defaultTitle,
    description: seoConfig.defaultDescription,
    url: seoConfig.siteUrl,
  },

  twitter: {
    card: "summary",
    title: seoConfig.defaultTitle,
    description: seoConfig.defaultDescription,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body
        className={`${inter.variable} ${poppins.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
