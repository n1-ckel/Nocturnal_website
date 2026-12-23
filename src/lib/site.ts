// Edit this file to change the business name, copy and contact details.

export const site = {
  name: "Nocturnal Tech",
  // Used for link previews. Change this if you buy your own domain.
  url: "https://nocturnal-website-tau.vercel.app",
  tagline: "Websites, dashboards and QR ordering, built to work quietly in the background.",
  description:
    "We design and build clean websites, business dashboards and table QR ordering systems for growing businesses.",
  // Shown in the footer. Leave empty strings to hide.
  contactEmail: "n0cturna1.t3ch@gmail.com",
  // Country code first, digits only.
  whatsapp: "66932348930",
  facebook: "https://www.facebook.com/profile.php?id=61597233374779",
  instagram: "",
};

export const services = [
  {
    id: "website",
    title: "Websites",
    summary:
      "Fast, modern websites that explain what you do and turn visitors into customers.",
    points: ["Custom design", "Mobile-first", "SEO basics", "Easy to update"],
  },
  {
    id: "dashboard",
    title: "Dashboards",
    summary:
      "One screen for your sales, stock and performance, so you decide with numbers, not guesses.",
    points: ["Live data", "Charts & reports", "Role-based access", "Exports"],
  },
  {
    id: "table-qr",
    title: "Table QR System",
    summary:
      "Customers scan, browse the menu and order from their table. Orders go straight to your staff.",
    points: ["Digital menu", "Order from table", "Kitchen view", "Menu updates in seconds"],
  },
  {
    id: "app",
    title: "Small Apps",
    summary:
      "Simple web and mobile apps for one job done well, like bookings, loyalty or an internal tool your team uses every day.",
    points: ["Web & mobile", "Bookings & loyalty", "Internal tools", "Ongoing support"],
  },
] as const;

// "Our work" section on the home page. Screenshots live in /public/work.
export const work = {
  title: "Table Order",
  headline: "QR ordering and sales reporting for restaurants, cafés and teahouses.",
  intro:
    "Table Order is our in-house ordering platform. Guests scan the QR code at their table and order from their own phone in Burmese or English. Orders reach the kitchen display within seconds, the cashier settles bills and issues receipts, and the owner manages the menu and reviews performance from a single dashboard.",
  features: [
    "Ordering without an app or account for guests",
    "Fully bilingual in Burmese and English, with light and dark themes",
    "Real-time kitchen display with audible new-order alerts",
    "Cashier billing with printable receipts",
    "Menu management with photos and instant sold-out control",
    "Sales dashboard: revenue by hour and day, best sellers, receipt history and Excel export",
    "Printable QR codes for every table",
  ],
  tryIt:
    "The demo above runs the production interface on sample data. Place an order as a guest at Table 1, follow it through the kitchen, settle the bill at the cashier, then open the sales dashboard to see it recorded. You can also change the menu yourself in the menu editor. Nothing leaves your browser.",
  dashboardNote:
    "The sales dashboard is also available on its own, connected to the way your business already takes orders. Not a restaurant? Try the shop dashboard below.",
  stack: "Next.js · Firebase · real-time sync · role-based staff access",
  // Captured at 2x from the demo's sample data. size: "wide" = full row, "half" = two thirds, "narrow" = phone.
  images: [
    {
      src: "/work/table-order-sales.jpg",
      alt: "Sales dashboard showing 30 days of revenue, bills paid, cancellations, a sales-by-day chart, best sellers and receipts",
      caption: "Sales dashboard: revenue by day or hour, bills and average spend, best-selling dishes, a searchable receipt history and one-click Excel export.",
      width: 2159,
      height: 2061,
      size: "wide" as const,
    },
    {
      src: "/work/table-order-kitchen.jpg",
      alt: "Kitchen display with new and in-preparation orders, each showing table, dishes, notes and total",
      caption: "Kitchen display: new orders arrive in real time with an audible alert, then move from New to Preparing to Served.",
      width: 2159,
      height: 1008,
      size: "half" as const,
    },
    {
      src: "/work/table-order-guest-my.jpg",
      alt: "Guest menu on a phone in Burmese, with English names under each dish",
      caption: "Guest menu on a phone, shown here in Burmese.",
      width: 1072,
      height: 1440,
      size: "narrow" as const,
    },
    {
      src: "/work/table-order-menu-editor.jpg",
      alt: "Menu editor with a form for a dish's names, photo, price and category beside the full menu list",
      caption: "Menu editor: the owner changes dishes, prices and photos, or marks a dish sold out, and guests see it straight away.",
      width: 2200,
      height: 1612,
      size: "wide" as const,
    },
  ],
};

// Second demo in "Our work": a dashboard that isn't tied to restaurants.
export const dashboardWork = {
  title: "Business Dashboard",
  headline: "sales, stock and staff on one screen.",
  intro:
    "The same idea works for shops, online stores and service businesses. This example is a sample home and gift shop. Yours would be designed around your own figures and the decisions you make with them.",
  tryIt:
    "Record a sale and watch revenue, stock and staff figures update together. Switch between 7, 30 and 90 days, filter by category, or export the sales for Excel. Everything here is sample data and stays in your browser.",
  features: [
    "Revenue, gross profit and average sale, compared with the previous period",
    "Best sellers and revenue by category",
    "Stock levels with low-stock warnings and days left",
    "Sales by team member",
    "Excel export",
  ],
};

export const steps = [
  { title: "Inquiry", text: "Tell us what you need through the form below." },
  { title: "Consultation", text: "We talk through your goals, scope and budget." },
  { title: "Build", text: "We design and develop, with check-ins along the way." },
  { title: "Launch", text: "We go live and stay around for support." },
];

// About page.
export const about = {
  headline: "A small studio making everyday business easier.",
  intro:
    "Nocturnal Tech is based in Thailand and works with businesses in Thailand and Myanmar. We build websites, dashboards, QR ordering systems and small apps.",
  story: [
    "We started Nocturnal Tech in October 2026 with a simple aim: to give people systems that are easier and more convenient to use.",
    "That applies to both sides of the counter. Customers should be able to find you, order and pay without friction. Owners should be able to see how the business is doing without digging through paper or spreadsheets.",
    "Our background includes a BSc degree and certificates in website development. We would rather show than tell, so you can try our work on the home page before you contact us.",
  ],
  languages: ["JavaScript", "TypeScript", "HTML", "CSS"],
  tools: ["React", "Next.js", "Tailwind CSS", "Firebase"],
  values: [
    {
      title: "Simple by default",
      text: "Clean design and clear features. If it doesn't help your business, we leave it out.",
    },
    {
      title: "Honest timelines",
      text: "Clear scope and pricing up front, with regular updates while we build.",
    },
    {
      title: "Here after launch",
      text: "Support, fixes and updates don't stop the day your project goes live.",
    },
  ],
};

// Budget choices in the inquiry form. Kyats use the market rate (about 160 Ks per baht,
// December 2026), rounded. Update them when the rate moves a lot.
export const budgets = [
  "Not sure yet",
  "Under ฿10,000 (under 1.5M Ks)",
  "฿10,000–30,000 (1.5M–5M Ks)",
  "฿30,000–80,000 (5M–13M Ks)",
  "Over ฿80,000 (over 13M Ks)",
];
