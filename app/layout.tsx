import type { ReactNode } from "react";
import "./globals.css";

export const metadata = {
  title: "India Funding Finder Agent",
  description: "Crawl Indian brands seeking funding and enrich contacts",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'Inter, ui-sans-serif, system-ui' }}>
        {children}
      </body>
    </html>
  );
}
