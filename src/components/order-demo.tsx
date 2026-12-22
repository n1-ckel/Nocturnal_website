"use client";

import { useRef, useState, useSyncExternalStore } from "react";

// Sample menu for the demo only. It is not connected to any real ordering system.
const MENU = [
  { name: "Iced latte", note: "Oat or dairy", price: 3.5 },
  { name: "Croissant", note: "Baked this morning", price: 2.8 },
  { name: "Night owl cold brew", note: "House special", price: 4.2 },
];

type Screen = "qr" | "menu" | "done";
type Ticket = { id: number; lines: string[]; time: string };

const formatTime = (d: Date) => d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

// Live clock for the kitchen screen, without a server/client mismatch.
function subscribeClock(onChange: () => void) {
  const id = setInterval(onChange, 1000);
  return () => clearInterval(id);
}
const getClock = () => formatTime(new Date());
const getServerClock = () => "";

// A decorative QR-style pattern (not a scannable code), generated once.
const QR_CELLS: [number, number][] = (() => {
  let seed = 7;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const cells: [number, number][] = [];
  for (let y = 0; y < 25; y++) {
    for (let x = 0; x < 25; x++) {
      const inFinder = (x < 8 && y < 8) || (x > 16 && y < 8) || (x < 8 && y > 16);
      if (!inFinder && rnd() > 0.52) cells.push([x, y]);
    }
  }
  return cells;
})();

function Finder({ x, y }: { x: number; y: number }) {
  return (
    <>
      <rect x={x} y={y} width={7} height={7} fill="#1a120c" />
      <rect x={x + 1} y={y + 1} width={5} height={5} fill="#f4eadc" />
      <rect x={x + 2} y={y + 2} width={3} height={3} fill="#1a120c" />
    </>
  );
}

export function OrderDemo() {
  const [screen, setScreen] = useState<Screen>("qr");
  const [qty, setQty] = useState<number[]>(() => MENU.map(() => 0));
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const nextId = useRef(41);
  const kitchenRef = useRef<HTMLDivElement>(null);
  const clock = useSyncExternalStore(subscribeClock, getClock, getServerClock);

  const hasItems = qty.some((n) => n > 0);

  function change(i: number, delta: number) {
    setQty((q) => q.map((n, j) => (j === i ? Math.max(0, n + delta) : n)));
  }

  function send() {
    const lines = MENU.flatMap((m, i) => (qty[i] ? [`${qty[i]}× ${m.name}`] : []));
    const ticket = { id: nextId.current++, lines, time: formatTime(new Date()) };
    setTickets((t) => [ticket, ...t].slice(0, 4));
    setQty(MENU.map(() => 0));
    setScreen("done");
    // On small screens the kitchen screen sits below the phone: bring it into view.
    if (window.innerWidth < 1024) {
      setTimeout(
        () => kitchenRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }),
        250,
      );
    }
  }

  const screenClass = (s: Screen) =>
    `absolute inset-0 flex flex-col px-4 py-6 transition-all duration-300 ${
      screen === s ? "opacity-100" : "pointer-events-none translate-y-3 opacity-0"
    }`;

  return (
    <div className="lamp-glow grid items-center justify-items-center gap-6 rounded-2xl p-2 sm:p-6 lg:grid-cols-[auto_minmax(0,1fr)]">
      {/* Phone */}
      <div
        className="relative h-[440px] w-[230px] overflow-hidden rounded-[38px] border-8 border-device-edge bg-device text-[#f4eadc] shadow-2xl sm:h-[500px] sm:w-[250px]"
        aria-label="Demo phone"
      >
        <div className={screenClass("qr")} aria-hidden={screen !== "qr"}>
          <div className="m-auto w-[180px] rounded-xl bg-[#f4eadc] p-4 text-center text-[#1a120c]">
            <b className="block text-[13px] tracking-wider">TABLE 7</b>
            <svg
              viewBox="0 0 25 25"
              shapeRendering="crispEdges"
              className="mx-auto my-3 h-[120px] w-[120px]"
              aria-hidden
            >
              {QR_CELLS.map(([x, y]) => (
                <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="#1a120c" />
              ))}
              <Finder x={0} y={0} />
              <Finder x={18} y={0} />
              <Finder x={0} y={18} />
            </svg>
            <span className="text-xs">Scan to see the menu</span>
            <button
              type="button"
              onClick={() => setScreen("menu")}
              tabIndex={screen === "qr" ? 0 : -1}
              className="animate-pulse-ring mt-3 w-full rounded-lg bg-[#ff5a36] py-3 font-semibold text-[#1a0d06]"
            >
              Tap to scan
            </button>
          </div>
        </div>

        <div className={screenClass("menu")} aria-hidden={screen !== "menu"}>
          <h3 className="text-lg font-semibold">Night Owl Café</h3>
          <p className="mb-3 font-mono text-xs text-[#b6a691]">Table 7 · sample menu</p>
          <ul>
            {MENU.map((m, i) => (
              <li
                key={m.name}
                className="flex items-center justify-between border-b border-[#3a2e24] py-2.5 text-sm"
              >
                <div>
                  {m.name}
                  <small className="block text-[#b6a691]">
                    {m.note} · ${m.price.toFixed(2)}
                  </small>
                </div>
                <div className="flex items-center gap-2">
                  {[-1, 1].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => change(i, d)}
                      tabIndex={screen === "menu" ? 0 : -1}
                      aria-label={`${d > 0 ? "Add" : "Remove"} ${m.name}`}
                      className="grid h-7 w-7 place-items-center rounded-full border border-[#3a2e24]"
                    >
                      {d > 0 ? "+" : "−"}
                    </button>
                  ))}
                  <span className="w-3 text-center" aria-live="polite">
                    {qty[i]}
                  </span>
                </div>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={send}
            disabled={!hasItems}
            tabIndex={screen === "menu" ? 0 : -1}
            className="mt-auto rounded-lg bg-[#ff5a36] py-3 font-semibold text-[#1a0d06] disabled:opacity-35"
          >
            Send order
          </button>
        </div>

        <div
          className={`${screenClass("done")} items-center justify-center text-center`}
          aria-hidden={screen !== "done"}
        >
          <div className="text-4xl">✓</div>
          <h3 className="mt-2 text-lg font-semibold">Order sent</h3>
          <p className="text-sm text-[#b6a691]">The kitchen has it. Sit back.</p>
          <button
            type="button"
            onClick={() => setScreen("menu")}
            tabIndex={screen === "done" ? 0 : -1}
            className="mt-5 w-full rounded-lg bg-[#ff5a36] py-3 font-semibold text-[#1a0d06]"
          >
            Order again
          </button>
        </div>
      </div>

      {/* Kitchen display */}
      <div
        ref={kitchenRef}
        className="w-full max-w-[340px] rounded-xl border border-[#3a2e24] bg-[#0c0a08] p-4 font-mono text-[13px] text-[#f4eadc] lg:max-w-none lg:min-h-[320px]"
      >
        <div className="mb-3 flex justify-between border-b border-dashed border-[#3a2e24] pb-2.5 text-[#b6a691]">
          <span>KITCHEN · LIVE</span>
          <span suppressHydrationWarning>{clock}</span>
        </div>
        <div aria-live="polite">
          {tickets.length === 0 ? (
            <p className="py-8 text-center text-[#b6a691] lg:mt-16">Waiting for orders…</p>
          ) : (
            tickets.map((t, i) => (
              <div
                key={t.id}
                className="animate-drop mb-2.5 rounded-md bg-[#f4eadc] p-3 text-[#1a120c]"
              >
                <div className="flex justify-between">
                  <b>
                    #{t.id} · Table 7
                  </b>
                  {i === 0 && (
                    <span className="rounded-sm bg-[#ff5a36] px-1.5 text-[11px] font-semibold text-[#1a0d06]">
                      NEW
                    </span>
                  )}
                </div>
                <div className="my-1.5">
                  {t.lines.map((l) => (
                    <div key={l}>{l}</div>
                  ))}
                </div>
                <small>{t.time}</small>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
