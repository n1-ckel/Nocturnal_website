"use client";

import { useEffect, useMemo, useState } from "react";
import { STAFF, receiveStock, recordSale, resetShop, useShop, type Product, type Sale } from "./store";

type View = "overview" | "stock" | "staff";
const VIEWS: { id: View; label: string; hint: string }[] = [
  { id: "overview", label: "Overview", hint: "Change the period or category, or record a sale and watch the numbers move." },
  { id: "stock", label: "Stock", hint: "See what is running out and receive a delivery. Sales you record reduce the stock here." },
  { id: "staff", label: "Staff", hint: "Compare sales by team member for the period you choose." },
];
const PERIODS = [7, 30, 90];

const num = (n: number) => Math.round(n).toLocaleString("en-US");
const baht = (n: number) => `฿${num(n)}`;
const short = (n: number) => (n >= 10000 ? `${Math.round(n / 100) / 10}K` : num(n));
const dayLabel = (daysAgo: number) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
};

export default function ShopDashboard() {
  const shop = useShop();
  const [view, setView] = useState<View>("overview");
  const [period, setPeriod] = useState(30);
  const [category, setCategory] = useState("All");
  const [selling, setSelling] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [notice, setNotice] = useState("");

  // Follow the main site's light/dark switch while this runs inside its window.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === "theme") document.documentElement.dataset.theme = e.newValue === "light" ? "light" : "dark";
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const byId = useMemo(() => new Map(shop.products.map((p) => [p.id, p])), [shop.products]);
  const categories = useMemo(() => [...new Set(shop.products.map((p) => p.category))], [shop.products]);
  const inCategory = (s: Sale) => category === "All" || byId.get(s.productId)?.category === category;
  const current = shop.sales.filter((s) => s.daysAgo < period && inCategory(s));
  const previous = shop.sales.filter((s) => s.daysAgo >= period && s.daysAgo < period * 2 && inCategory(s));
  const revenue = (list: Sale[]) => list.reduce((t, s) => t + s.qty * (byId.get(s.productId)?.price ?? 0), 0);
  const profit = (list: Sale[]) =>
    list.reduce((t, s) => {
      const p = byId.get(s.productId);
      return p ? t + s.qty * (p.price - p.cost) : t;
    }, 0);

  function exportCsv() {
    const rows = [["Date", "Product", "Category", "Staff", "Quantity", "Total (THB)"]];
    for (const s of [...current].reverse()) {
      const p = byId.get(s.productId);
      const d = new Date();
      d.setDate(d.getDate() - s.daysAgo);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      if (p) rows.push([iso, p.name, p.category, s.staff, String(s.qty), String(s.qty * p.price)]);
    }
    const url = URL.createObjectURL(new Blob(["\ufeff" + rows.map((r) => r.join(",")).join("\r\n")], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `demo-shop-sales-${period}-days.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="page">
      <header className="top">
        <div>
          <p className="eyebrow">Shop dashboard · sample data</p>
          <h1>Lantern Home &amp; Gift</h1>
        </div>
        <div className="actions">
          <button className="primary" onClick={() => setSelling((v) => !v)} aria-expanded={selling}>
            {selling ? "Close" : "+ Record a sale"}
          </button>
          {confirmReset ? (
            <span className="confirm">
              Clear your changes?
              <button
                onClick={() => {
                  resetShop();
                  setConfirmReset(false);
                  setSelling(false);
                  setNotice("Demo reset. Your sales and deliveries are cleared.");
                }}
              >
                Yes, reset
              </button>
              <button onClick={() => setConfirmReset(false)}>Cancel</button>
            </span>
          ) : (
            <button onClick={() => setConfirmReset(true)}>Reset demo</button>
          )}
        </div>
      </header>

      <div className="tabs" role="tablist" aria-label="Dashboard views">
        {VIEWS.map((v) => (
          <button key={v.id} role="tab" aria-selected={view === v.id} onClick={() => setView(v.id)}>
            {v.label}
          </button>
        ))}
      </div>
      <p className="hint">
        <b>Demo</b> · {VIEWS.find((v) => v.id === view)?.hint}
      </p>

      {notice && (
        <p className="notice" role="status">
          {notice} <button onClick={() => setNotice("")}>OK</button>
        </p>
      )}
      {selling && <SaleForm products={shop.products} onSaved={setNotice} />}

      {view !== "stock" && (
        <div className="filters">
          <div className="seg" role="group" aria-label="Period">
            {PERIODS.map((p) => (
              <button key={p} aria-pressed={period === p} onClick={() => setPeriod(p)}>
                {p} days
              </button>
            ))}
          </div>
          <label>
            <span className="sr">Category</span>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="All">All categories</option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <button className="push" onClick={exportCsv}>
            Export for Excel
          </button>
        </div>
      )}

      {view === "overview" && (
        <>
          <section className="tiles" aria-label="Key figures">
            <Tile label="Revenue" value={baht(revenue(current))} now={revenue(current)} before={revenue(previous)} period={period} />
            <Tile label="Gross profit" value={baht(profit(current))} now={profit(current)} before={profit(previous)} period={period} />
            <Tile label="Sales" value={num(current.length)} now={current.length} before={previous.length} period={period} />
            <Tile
              label="Average sale"
              value={baht(revenue(current) / Math.max(1, current.length))}
              now={revenue(current) / Math.max(1, current.length)}
              before={revenue(previous) / Math.max(1, previous.length)}
              period={period}
            />
          </section>
          <RevenueChart sales={current} period={period} revenue={revenue} />
          <div className="two">
            <Ranked
              title="Revenue by category"
              rows={categories
                .map((c) => ({ name: c, value: revenue(current.filter((s) => byId.get(s.productId)?.category === c)) }))
                .filter((r) => r.value > 0)}
            />
            <Ranked
              title="Best sellers"
              rows={shop.products
                .map((p) => ({ name: p.name, value: revenue(current.filter((s) => s.productId === p.id)) }))
                .filter((r) => r.value > 0)}
              limit={5}
            />
          </div>
        </>
      )}
      {view === "stock" && <Stock products={shop.products} sales={shop.sales} onReceived={setNotice} />}
      {view === "staff" && <Staff sales={current} revenue={revenue} />}
    </main>
  );
}

function Tile({ label, value, now, before, period }: { label: string; value: string; now: number; before: number; period: number }) {
  const change = before ? ((now - before) / before) * 100 : 0;
  const up = change >= 0;
  return (
    <div className="card tile">
      <span className="label">{label}</span>
      <b>{value}</b>
      <span className={`delta ${up ? "up" : "down"}`}>
        {up ? "▲" : "▼"} {Math.abs(change).toFixed(1)}% <span>vs previous {period} days</span>
      </span>
    </div>
  );
}

function RevenueChart({ sales, period, revenue }: { sales: Sale[]; period: number; revenue: (s: Sale[]) => number }) {
  const [asTable, setAsTable] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  // 90 days is grouped by week so the columns stay readable.
  const size = period === 90 ? 7 : 1;
  const count = Math.ceil(period / size);
  const buckets = Array.from({ length: count }, (_, i) => {
    const newest = (count - 1 - i) * size;
    const oldest = Math.min(period - 1, newest + size - 1);
    const list = sales.filter((s) => s.daysAgo >= newest && s.daysAgo <= oldest);
    return {
      label: size === 1 ? dayLabel(newest) : `${dayLabel(oldest)} – ${dayLabel(newest)}`,
      tick: dayLabel(oldest),
      value: revenue(list),
      sales: list.length,
    };
  });
  const top = Math.max(1, ...buckets.map((b) => b.value));
  const magnitude = 10 ** Math.floor(Math.log10(top));
  const max = [1, 1.5, 2, 3, 4, 5, 8, 10].map((m) => m * magnitude).find((m) => m >= top) ?? top;
  const every = period === 30 ? 7 : period === 90 ? 4 : 1;
  const shown = active !== null ? buckets[active] : null;

  return (
    <section className="card">
      <div className="card-head">
        <h2>Revenue by {size === 1 ? "day" : "week"}</h2>
        <button onClick={() => setAsTable((v) => !v)}>{asTable ? "Show chart" : "Show table"}</button>
      </div>
      {asTable ? (
        <div className="scroll">
          <table>
            <thead>
              <tr><th>{size === 1 ? "Day" : "Week"}</th><th className="r">Sales</th><th className="r">Revenue</th></tr>
            </thead>
            <tbody>
              {[...buckets].reverse().map((b) => (
                <tr key={b.label}><td>{b.label}</td><td className="r">{num(b.sales)}</td><td className="r">{baht(b.value)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="chart" onMouseLeave={() => setActive(null)}>
          <div className="axis" aria-hidden>
            {[1, 0.5, 0].map((f) => (
              <span key={f} style={{ bottom: `${f * 100}%` }}>{short(max * f)}</span>
            ))}
          </div>
          <div className="plot">
            {[1, 0.5, 0].map((f) => <i key={f} className="grid" style={{ bottom: `${f * 100}%` }} />)}
            {buckets.map((b, i) => (
              <button
                key={b.label}
                className="slot"
                aria-label={`${b.label}: ${baht(b.value)}, ${b.sales} sales`}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                onClick={() => setActive(i)}
              >
                <span className="bar" data-on={active === i || undefined} style={{ height: `${(b.value / max) * 100}%` }} />
                {(count - 1 - i) % every === 0 && <span className="tick">{b.tick}</span>}
              </button>
            ))}
            {shown && active !== null && (
              <div className="tip" role="status" style={{ left: `clamp(80px, ${((active + 0.5) / count) * 100}%, calc(100% - 80px))` }}>
                <span>{shown.label}</span>
                <b>{baht(shown.value)}</b>
                <span>{num(shown.sales)} sales</span>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

function Ranked({ title, rows, limit = 10 }: { title: string; rows: { name: string; value: number }[]; limit?: number }) {
  const sorted = [...rows].sort((a, b) => b.value - a.value).slice(0, limit);
  const max = Math.max(1, ...sorted.map((r) => r.value));
  return (
    <section className="card">
      <h2>{title}</h2>
      <ul className="ranked">
        {sorted.map((r) => (
          <li key={r.name}>
            <span>{r.name}</span>
            <b>{baht(r.value)}</b>
            <i><i style={{ width: `${(r.value / max) * 100}%` }} /></i>
          </li>
        ))}
      </ul>
    </section>
  );
}

function stockStatus(p: Product) {
  if (p.stock <= 0) return { key: "out", icon: "✕", label: "Out of stock" };
  if (p.stock <= p.reorderAt) return { key: "low", icon: "!", label: "Running low" };
  return { key: "ok", icon: "✓", label: "In stock" };
}

function Stock({ products, sales, onReceived }: { products: Product[]; sales: Sale[]; onReceived: (m: string) => void }) {
  const rows = products
    .map((p) => {
      const sold = sales.filter((s) => s.productId === p.id && s.daysAgo < 30).reduce((t, s) => t + s.qty, 0);
      return { ...p, status: stockStatus(p), daysLeft: sold ? Math.floor(p.stock / (sold / 30)) : null };
    })
    .sort((a, b) => a.stock / a.reorderAt - b.stock / b.reorderAt);
  const value = products.reduce((t, p) => t + p.stock * p.cost, 0);
  const tally = (k: string) => rows.filter((r) => r.status.key === k).length;
  return (
    <>
      <section className="tiles three" aria-label="Stock figures">
        <div className="card tile"><span className="label">Stock value at cost</span><b>{baht(value)}</b></div>
        <div className="card tile"><span className="label">Running low</span><b>{tally("low")}</b></div>
        <div className="card tile"><span className="label">Out of stock</span><b>{tally("out")}</b></div>
      </section>
      <section className="card">
        <h2>Stock levels</h2>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Product</th><th>Status</th><th className="r">On hand</th><th className="r">Reorder at</th>
                <th className="r">Days left</th><th><span className="sr">Action</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}<small>{p.category}</small></td>
                  <td><span className={`status ${p.status.key}`}><i aria-hidden>{p.status.icon}</i>{p.status.label}</span></td>
                  <td className="r">{num(p.stock)}</td>
                  <td className="r">{num(p.reorderAt)}</td>
                  <td className="r">{p.daysLeft ?? "–"}</td>
                  <td className="r">
                    <button
                      onClick={() => {
                        receiveStock(p.id, p.reorderAt * 2);
                        onReceived(`Received ${p.reorderAt * 2} × ${p.name}.`);
                      }}
                    >
                      Receive {p.reorderAt * 2}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="foot">Days left is based on the last 30 days of sales.</p>
      </section>
    </>
  );
}

function Staff({ sales, revenue }: { sales: Sale[]; revenue: (s: Sale[]) => number }) {
  const total = Math.max(1, revenue(sales));
  const rows = STAFF.map((name) => {
    const list = sales.filter((s) => s.staff === name);
    return { name, count: list.length, value: revenue(list) };
  }).sort((a, b) => b.value - a.value);
  return (
    <>
      <Ranked title="Revenue by team member" rows={rows} />
      <section className="card">
        <h2>Details</h2>
        <div className="scroll">
          <table>
            <thead>
              <tr><th>Name</th><th className="r">Sales</th><th className="r">Average sale</th><th className="r">Share</th><th className="r">Revenue</th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.name}>
                  <td>{r.name}</td>
                  <td className="r">{num(r.count)}</td>
                  <td className="r">{baht(r.value / Math.max(1, r.count))}</td>
                  <td className="r">{Math.round((r.value / total) * 100)}%</td>
                  <td className="r">{baht(r.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function SaleForm({ products, onSaved }: { products: Product[]; onSaved: (m: string) => void }) {
  const [productId, setProductId] = useState(products[0].id);
  const [qty, setQty] = useState(1);
  const [staff, setStaff] = useState<string>(STAFF[0]);
  const product = products.find((p) => p.id === productId) ?? products[0];
  const amount = Math.max(1, Math.floor(qty) || 1);
  const enough = product.stock >= amount;
  return (
    <form
      className="card sale"
      onSubmit={(e) => {
        e.preventDefault();
        if (!enough) return;
        recordSale(product.id, staff, amount);
        onSaved(`Sale recorded: ${amount} × ${product.name}, ${baht(amount * product.price)}. ${product.stock - amount} left in stock.`);
      }}
    >
      <label>
        Product
        <select value={productId} onChange={(e) => setProductId(e.target.value)}>
          {products.map((p) => (
            <option key={p.id} value={p.id}>{p.name} · {baht(p.price)}</option>
          ))}
        </select>
      </label>
      <label>
        Quantity
        <input type="number" min={1} max={99} value={qty} onChange={(e) => setQty(Number(e.target.value))} />
      </label>
      <label>
        Sold by
        <select value={staff} onChange={(e) => setStaff(e.target.value)}>
          {STAFF.map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      <button className="primary" disabled={!enough}>
        {enough ? `Save sale · ${baht(amount * product.price)}` : product.stock > 0 ? `Only ${product.stock} in stock` : "Out of stock"}
      </button>
    </form>
  );
}
