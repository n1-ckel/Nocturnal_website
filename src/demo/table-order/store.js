'use client';

// Demo stand-in for Firestore. Everything lives in this browser tab only: nothing is sent
// anywhere, and a reload starts fresh. The views read it with useDemo() and change it with
// the actions below, the same way the real app reads and writes its database.

import { useSyncExternalStore } from 'react';
import { SAMPLE_MENU } from './lib/sampleMenu';

const MIN = 60000;

function seed() {
  const now = Date.now();
  const menu = SAMPLE_MENU.map((m, i) => ({ id: `d${i + 1}`, sort: i, available: true, ...m }));
  const item = (id, qty) => {
    const m = menu.find((x) => x.id === id);
    return { id, nameEn: m.nameEn, nameMy: m.nameMy, price: m.price, qty };
  };
  const order = (id, table, items, status, minsAgo, note = '') => ({
    id,
    table,
    items,
    total: items.reduce((a, i) => a + i.qty * i.price, 0),
    note,
    status,
    createdAt: now - minsAgo * MIN,
  });
  return {
    restaurant: {
      nameEn: 'Night Owl Teahouse',
      nameMy: '',
      tables: 6,
      paymentNote: 'Pay at the counter by cash or KBZPay.',
    },
    menu,
    orders: [
      order('o1', 3, [item('d1', 2), item('d11', 2)], 'served', 14),
      order('o2', 3, [item('d10', 1)], 'preparing', 6),
      order('o3', 5, [item('d6', 1), item('d13', 1)], 'new', 2, 'Less spicy please'),
    ],
    ...history(menu, now),
  };
}

// 30 days of made-up checkouts and a few cancellations, so the sales dashboard has
// something to show. A fixed random seed keeps the numbers the same on every visit.
function history(menu, now) {
  let a = 20261222;
  const rand = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  // Popular dishes come up more often.
  const weights = [9, 6, 4, 6, 3, 5, 4, 5, 3, 4, 12, 5, 4];
  const total = weights.reduce((x, y) => x + y, 0);
  const pickDish = () => {
    let r = rand() * total;
    for (let i = 0; i < menu.length; i++) if ((r -= weights[i] || 1) < 0) return menu[i];
    return menu[0];
  };
  const lines = () => {
    const out = new Map();
    const n = 1 + Math.floor(rand() * 4);
    for (let i = 0; i < n; i++) {
      const m = pickDish();
      const l = out.get(m.id) || { id: m.id, nameEn: m.nameEn, nameMy: m.nameMy, price: m.price, qty: 0 };
      l.qty += 1 + (rand() < 0.25 ? 1 : 0);
      out.set(m.id, l);
    }
    return [...out.values()];
  };
  const receipts = [];
  const cancelledLog = [];
  const year = new Date(now).getFullYear();
  for (let d = 29; d >= 0; d--) {
    const day = new Date(now);
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() - d);
    const weekend = day.getDay() === 0 || day.getDay() === 6;
    const bills = Math.round((weekend ? 26 : 17) + rand() * 9);
    for (let i = 0; i < bills; i++) {
      // Busy at breakfast and early evening, like a teahouse.
      const peak = rand() < 0.55 ? 7 + rand() * 4 : 15 + rand() * 5;
      const at = day.getTime() + peak * 3600000;
      if (at > now - 5 * MIN) continue;
      const items = lines();
      const table = 1 + Math.floor(rand() * 6);
      if (rand() < 0.02) {
        cancelledLog.push({
          id: `c${cancelledLog.length + 1}`, table, items, status: 'cancelled',
          total: items.reduce((x, l) => x + l.qty * l.price, 0), createdAt: at, updatedAt: at + 3 * MIN,
        });
        continue;
      }
      receipts.push({
        id: `h${receipts.length + 1}`, table, items, year,
        total: items.reduce((x, l) => x + l.qty * l.price, 0), createdAt: at + 40 * MIN,
      });
    }
  }
  receipts.sort((x, y) => x.createdAt - y.createdAt);
  receipts.forEach((r, i) => (r.number = i + 1));
  return { receipts, cancelledLog, nextReceipt: receipts.length + 1 };
}

let state = seed();
const listeners = new Set();

function set(next) {
  state = next;
  listeners.forEach((l) => l());
}

export function useDemo() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => state
  );
}

let counter = 100;

export function addOrder(table, items, note) {
  const id = `o${++counter}`;
  set({
    ...state,
    orders: [
      ...state.orders,
      {
        id,
        table,
        items,
        total: items.reduce((a, i) => a + i.qty * i.price, 0),
        note,
        status: 'new',
        createdAt: Date.now(),
      },
    ],
  });
  return id;
}

export function setStatus(id, status) {
  set({
    ...state,
    orders: state.orders.map((o) => (o.id === id ? { ...o, status, updatedAt: Date.now() } : o)),
  });
}

export function setAvailable(id, available) {
  set({ ...state, menu: state.menu.map((m) => (m.id === id ? { ...m, available } : m)) });
}

// Adds a dish (id null) or updates one, from the menu editor.
export function saveDish(id, data) {
  const menu = id
    ? state.menu.map((m) => (m.id === id ? { ...m, ...data } : m))
    : [...state.menu, { id: `d${++counter}`, available: true, sort: (state.menu.at(-1)?.sort ?? 0) + 1, ...data }];
  set({ ...state, menu });
}

export function removeDish(id) {
  set({ ...state, menu: state.menu.filter((m) => m.id !== id) });
}

// Marks every open order at the table paid and returns the receipt, like the real checkout.
export function checkout(table, lines, total) {
  const year = new Date().getFullYear();
  const number = state.nextReceipt;
  const receipt = {
    id: `r${number}`,
    table,
    items: lines,
    total,
    year,
    number,
    restaurantName: state.restaurant.nameEn,
    restaurantNameMy: state.restaurant.nameMy,
    createdAt: new Date(),
  };
  const stored = { ...receipt, createdAt: receipt.createdAt.getTime() };
  set({
    ...state,
    orders: state.orders.map((o) =>
      o.table === table && ['new', 'preparing', 'served'].includes(o.status) ? { ...o, status: 'paid' } : o
    ),
    receipts: [...state.receipts, stored],
    nextReceipt: number + 1,
  });
  return receipt;
}

export function resetDemo() {
  set(seed());
}
