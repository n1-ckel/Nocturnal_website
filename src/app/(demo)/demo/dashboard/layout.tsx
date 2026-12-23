import type { Metadata } from "next";
import { Lexend } from "next/font/google";
import "@/demo/shop-dashboard/shop-dashboard.css";

// Its own root layout, so none of the main site's header or styles apply. Shown on the
// homepage inside a framed window, like the Table Order demo.
const lexend = Lexend({ variable: "--font-lexend", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Shop dashboard demo · Nocturnal Tech",
  description: "Try a sales, stock and staff dashboard with sample shop data.",
  robots: { index: false },
};

const themeScript = `try{var t=localStorage.getItem("theme");document.documentElement.dataset.theme=t==="light"?"light":"dark"}catch(e){document.documentElement.dataset.theme="dark"}`;

export default function DashboardDemoLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning className={lexend.variable}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
