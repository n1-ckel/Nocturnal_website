"use client";

import dynamic from "next/dynamic";

// The demo is fully interactive and time-based (order timers, clocks), so it
// renders in the browser only. This keeps it out of the static prerender.
const DemoApp = dynamic(() => import("@/demo/table-order/DemoApp"), {
  ssr: false,
  loading: () => (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", opacity: 0.6, fontSize: 14 }}>
      Loading demo…
    </div>
  ),
});

export default function DemoClient() {
  return <DemoApp />;
}
