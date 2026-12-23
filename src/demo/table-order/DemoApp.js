'use client';

// The Table Order demo: the guest phone, kitchen screen, cashier, sales dashboard and menu editor, switched with tabs.
// They all share the in-browser demo store, so an order sent as a guest shows up in the
// kitchen, and checking out at the cashier clears the guest's bill.
import { useState } from 'react';
import { LangProvider } from '@/demo/table-order/lib/i18n';
import { resetDemo, useDemo } from '@/demo/table-order/store';
import CustomerView from '@/demo/table-order/CustomerView';
import KitchenView from '@/demo/table-order/KitchenView';
import CashierView from '@/demo/table-order/CashierView';
import SalesView from '@/demo/table-order/SalesView';
import MenuView from '@/demo/table-order/MenuView';

const TABS = [
  { id: 'guest', label: 'Guest · Table 1', hint: 'Add dishes, then "Review order" and send it to the kitchen.' },
  { id: 'kitchen', label: 'Kitchen', hint: 'Start orders, mark them served, or cancel a new one.' },
  { id: 'cashier', label: 'Cashier', hint: 'Pick a table with a bill, check out and see the receipt.' },
  { id: 'sales', label: 'Sales dashboard', hint: 'The owner\'s view: sales by hour or day, best sellers, receipts and CSV export. Checkouts you make appear under Today.' },
  { id: 'menu', label: 'Menu editor', hint: 'Add or edit a dish, or mark one sold out, then check the Guest tab.' },
];

export default function DemoApp() {
  const [tab, setTab] = useState('guest');
  const [toast, setToast] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const demo = useDemo();
  const newCount = demo.orders.filter((o) => o.status === 'new').length;
  const openTables = new Set(
    demo.orders.filter((o) => ['new', 'preparing', 'served'].includes(o.status)).map((o) => o.table)
  ).size;

  function go(id) {
    setTab(id);
    setToast(false);
    setResetDone(false);
    window.scrollTo(0, 0);
  }

  function reset() {
    resetDemo();
    setResetKey((k) => k + 1);
    setConfirmReset(false);
    go('guest');
    setResetDone(true);
  }

  const badge = { kitchen: newCount, cashier: openTables };
  const current = TABS.find((x) => x.id === tab);

  return (
    <LangProvider>
      <div className="demo-bar">
        {/* Phones: one compact dropdown instead of the tab row (switched in CSS) */}
        <label className="demo-select">
          <span>Screen</span>
          <select value={tab} onChange={(e) => go(e.target.value)}>
            {TABS.map((x) => (
              <option key={x.id} value={x.id}>
                {x.label}
                {badge[x.id] > 0 ? ` (${badge[x.id]})` : ''}
              </option>
            ))}
          </select>
        </label>
        <div className="demo-tabs" role="tablist" aria-label="Demo screens">
          {TABS.map((x) => (
            <button key={x.id} role="tab" aria-selected={tab === x.id} onClick={() => go(x.id)}>
              {x.label}
              {badge[x.id] > 0 && <span className="demo-badge num">{badge[x.id]}</span>}
            </button>
          ))}
        </div>
        {confirmReset ? (
          <div className="demo-confirm" role="group" aria-label="Confirm reset">
            <span>Clear your orders, checkouts and changes?</span>
            <button className="demo-reset danger" onClick={reset}>Yes, reset</button>
            <button className="demo-reset" onClick={() => setConfirmReset(false)}>Cancel</button>
          </div>
        ) : (
          <button className="demo-reset" onClick={() => setConfirmReset(true)}>
            Reset demo
          </button>
        )}
      </div>
      <p className="demo-hint">
        <b>Demo</b> · {current.hint} Nothing here reaches a real restaurant.
      </p>
      {resetDone && (
        <div className="demo-toast" role="status">
          <span>Demo reset. Your orders, checkouts and changes are cleared; the 3 sample orders are back.</span>
          <button className="btn ghost sm" onClick={() => setResetDone(false)}>OK</button>
        </div>
      )}
      {toast && (
        <div className="demo-toast" role="status">
          <span>Order sent. It's on the kitchen screen now.</span>
          <button className="btn sm" onClick={() => go('kitchen')}>
            Open kitchen →
          </button>
        </div>
      )}
      <div key={`${tab}-${resetKey}`}>
        {tab === 'guest' && <CustomerView table={1} onSent={() => setToast(true)} />}
        {tab === 'kitchen' && <KitchenView />}
        {tab === 'cashier' && <CashierView />}
        {tab === 'sales' && <SalesView />}
        {tab === 'menu' && <MenuView />}
      </div>
    </LangProvider>
  );
}
