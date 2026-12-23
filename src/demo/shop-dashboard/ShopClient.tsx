"use client";

import dynamic from "next/dynamic";

// Uses today's date and live state, so it renders in the browser only.
const ShopDashboard = dynamic(() => import("./ShopDashboard"), {
  ssr: false,
  loading: () => <p style={{ padding: 40, textAlign: "center" }}>Loading demo…</p>,
});

export default function ShopClient() {
  return <ShopDashboard />;
}
