// Edit this file to change the business name, copy and contact details.

export const site = {
  name: "Nocturnal Tech",
  tagline: "Websites, dashboards and QR ordering, built to work quietly in the background.",
  description:
    "We design and build clean websites, business dashboards and table QR ordering systems for growing businesses.",
  // Shown in the footer. Leave empty strings to hide.
  contactEmail: "",
  whatsapp: "",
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

export const steps = [
  { title: "Inquiry", text: "Tell us what you need through the form below." },
  { title: "Consultation", text: "We talk through your goals, scope and budget." },
  { title: "Build", text: "We design and develop, with check-ins along the way." },
  { title: "Launch", text: "We go live and stay around for support." },
];

// About page. Placeholder copy: replace with your own story.
export const about = {
  headline: "A small studio building practical digital tools for real businesses.",
  intro:
    "We help shops, cafés and growing teams get online and run smarter, without the jargon or the agency price tag.",
  story: [
    "We started because we kept seeing the same problem: good businesses held back by outdated websites, scattered spreadsheets and paper menus.",
    "So we focus on a few things and do them properly. A website that explains what you do. A dashboard that shows how you're doing. A QR ordering system that lets your staff focus on customers.",
    "Every project is built around how your business actually works, and we stay around after launch to keep it running smoothly.",
  ],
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

// Replace with real price ranges in your currency, e.g. "Under $2,000".
export const budgets = [
  "Not sure yet",
  "Small project",
  "Medium project",
  "Large project",
];
