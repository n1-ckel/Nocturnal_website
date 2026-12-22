import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree, Noto_Sans_Myanmar } from "next/font/google";
import "@/demo/table-order/table-order.css";

// The Table Order demo is its own small app with its own look (the real product's styles),
// so it has its own root layout: none of the Nocturnal Tech site's header or styles apply.
// The homepage shows it inside a framed window (an iframe).

const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] });
const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });
const myanmar = Noto_Sans_Myanmar({ variable: "--font-myanmar", weight: ["400", "600"], preload: false });

export const metadata: Metadata = {
  title: "Table Order demo · Nocturnal Tech",
  description: "Try Table Order: order as a guest, then see it on the kitchen and cashier screens.",
  robots: { index: false },
};

// Same saved light/dark choice as the main site (it shares the "theme" key), dark by default.
const themeScript = `try{var t=localStorage.getItem("theme");document.documentElement.dataset.theme=t==="light"?"light":"dark"}catch(e){document.documentElement.dataset.theme="dark"}`;

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${figtree.variable} ${bricolage.variable} ${myanmar.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
