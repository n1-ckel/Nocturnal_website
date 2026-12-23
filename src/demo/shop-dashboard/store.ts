import { useSyncExternalStore } from "react";

// In-memory data for the dashboard demo: a made-up shop with 180 days of sample sales.
// Everything lives in the visitor's browser tab and resets on reload.

export const HISTORY_DAYS = 180;

export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  cost: number;
  stock: number;
  reorderAt: number;
};
export type Sale = { daysAgo: number; productId: string; staff: string; qty: number };
export type ShopState = { products: Product[]; sales: Sale[]; recorded: number };

export const STAFF = ["Nina", "Ken", "May", "Tom"] as const;
const STAFF_WEIGHT = [34, 27, 22, 17];

// name, category, price, cost, stock, reorder level, popularity
const CATALOGUE: [string, string, number, number, number, number, number][] = [
  ["Ceramic mug", "Kitchen", 180, 80, 64, 25, 14],
  ["Glass storage jar", "Kitchen", 240, 115, 18, 20, 10],
  ["Bamboo cutting board", "Kitchen", 390, 190, 27, 12, 6],
  ["Scented candle", "Home", 320, 130, 9, 20, 12],
  ["Cotton throw", "Home", 890, 430, 14, 8, 4],
  ["Table lamp", "Home", 1290, 640, 0, 6, 3],
  ["Linen notebook", "Stationery", 160, 60, 82, 30, 13],
  ["Gel pen set", "Stationery", 120, 45, 110, 40, 15],
  ["Desk organiser", "Stationery", 450, 210, 21, 10, 5],
  ["Canvas tote bag", "Gifts", 290, 110, 46, 20, 11],
  ["Gift card set", "Gifts", 95, 30, 73, 30, 10],
];

function seed(): ShopState {
  // Fixed random seed, so the numbers are the same on every visit.
  let a = 51423;
  const rand = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const pick = (weights: number[]) => {
    let r = rand() * weights.reduce((x, y) => x + y, 0);
    for (let i = 0; i < weights.length; i++) if ((r -= weights[i]) < 0) return i;
    return 0;
  };

  const products = CATALOGUE.map(([name, category, price, cost, stock, reorderAt], i) => ({
    id: `p${i + 1}`, name, category, price, cost, stock, reorderAt,
  }));
  const popularity = CATALOGUE.map((c) => c[6]);
  const sales: Sale[] = [];
  const today = new Date();
  for (let daysAgo = HISTORY_DAYS - 1; daysAgo >= 0; daysAgo--) {
    const weekday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - daysAgo).getDay();
    const weekend = weekday === 0 || weekday === 6;
    const growth = 1 + (HISTORY_DAYS - daysAgo) / 500;
    const count = Math.round((weekend ? 24 : 15) * growth + rand() * 7);
    for (let i = 0; i < count; i++) {
      sales.push({
        daysAgo,
        productId: products[pick(popularity)].id,
        staff: STAFF[pick(STAFF_WEIGHT)],
        qty: rand() < 0.22 ? 2 : 1,
      });
    }
  }
  return { products, sales, recorded: 0 };
}

let state = seed();
const listeners = new Set<() => void>();
const set = (next: ShopState) => {
  state = next;
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
const snapshot = () => state;

export const useShop = () => useSyncExternalStore(subscribe, snapshot, snapshot);

export function recordSale(productId: string, staff: string, qty: number) {
  set({
    products: state.products.map((p) => (p.id === productId ? { ...p, stock: p.stock - qty } : p)),
    sales: [...state.sales, { daysAgo: 0, productId, staff, qty }],
    recorded: state.recorded + 1,
  });
}

export function receiveStock(productId: string, qty: number) {
  set({
    ...state,
    products: state.products.map((p) => (p.id === productId ? { ...p, stock: p.stock + qty } : p)),
  });
}

export const resetShop = () => set(seed());
