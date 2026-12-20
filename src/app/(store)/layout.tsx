import type { Metadata } from "next";
import PortfolioBanner from "@/components/PortfolioBanner";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const metadata: Metadata = {
  title: { default: "PopcornPens USA", template: "%s" },
  robots: { index: false, follow: false },
};

/**
 * Root layout. Each page prints its own theme stylesheets (hoisted into <head>) and body attributes; the demo shim
 * (static replacement of the Shopify cart / product endpoints) loads first so the theme scripts can use it.
 */
export default function StoreLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light" />
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script src={`${BASE}/demo-shim.js`} />
      </head>
      <body suppressHydrationWarning>
        <PortfolioBanner />
        {children}
      </body>
    </html>
  );
}
