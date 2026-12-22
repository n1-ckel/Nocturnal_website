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
    receipts: [],
    nextReceipt: 1,
  };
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
  set({
    ...state,
    orders: state.orders.map((o) =>
      o.table === table && ['new', 'preparing', 'served'].includes(o.status) ? { ...o, status: 'paid' } : o
    ),
    receipts: [...state.receipts, receipt],
    nextReceipt: number + 1,
  });
  return receipt;
}

export function resetDemo() {
  set(seed());
}
