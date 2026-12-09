// Edit this file to change the business name, copy and contact details.

export const site = {
  name: "Nocturnal",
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
] as const;

export const steps = [
  { title: "Inquiry", text: "Tell us what you need through the form below." },
  { title: "Consultation", text: "We talk through your goals, scope and budget." },
  { title: "Build", text: "We design and develop, with check-ins along the way." },
  { title: "Launch", text: "We go live and stay around for support." },
];

// Replace with real price ranges in your currency, e.g. "Under $2,000".
export const budgets = [
  "Not sure yet",
  "Small project",
  "Medium project",
  "Large project",
];
