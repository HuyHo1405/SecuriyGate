import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rural-Safe | Rural Public Order Portal & Community Security System",
  description:
    "Rural Public Order Portal and Commune-Level Community Security Team Management System (Rural-Safe)",
  icons: {
    icon: [
      {
        url: "/brand/rural-safe-favicon.svg",
        type: "image/svg+xml",
      },
    ],
    shortcut: "/brand/rural-safe-favicon.svg",
    apple: "/brand/rural-safe-favicon.svg",
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var k='rural-safe-theme';var s=localStorage.getItem(k);var t=(s==='dark'||s==='light')?s:(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.dataset.theme=t;}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
