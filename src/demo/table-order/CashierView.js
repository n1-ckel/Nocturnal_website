'use client';

// Demo copy of the cashier screen (app/cashier/page.js in Table Order), on the demo store.
import { useEffect, useState } from 'react';
import { ks, toMillis } from '@/demo/table-order/lib/format';
import { LangSwitch, ago, pick, useT } from '@/demo/table-order/lib/i18n';
import { OPEN_STATUSES, billCorrected, billLines, billTotal } from '@/demo/table-order/lib/bill';
import Receipt from '@/demo/table-order/components/Receipt';
import { checkout as saveCheckout, useDemo } from '@/demo/table-order/store';

const STATUS_LABEL = { new: 'st_new', preparing: 'st_preparing', served: 'st_served' };

export default function CashierView() {
  const demo = useDemo();
  const restaurant = demo.restaurant;
  const orders = demo.orders;
  const prices = Object.fromEntries(demo.menu.map((m) => [m.id, m.price]));
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null); // table number whose bill is open
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [, tick] = useState(0);
  const { lang, t } = useT();

  useEffect(() => {
    const t = setInterval(() => tick((x) => x + 1), 30000);
    return () => clearInterval(t);
  }, []);

  // Open bills: every order a table has sent since its last checkout.
  const byOldest = (a, b) => toMillis(a.createdAt) - toMillis(b.createdAt);
  const bills = {};
  for (const o of orders.filter((x) => OPEN_STATUSES.includes(x.status)).sort(byOldest)) {
    (bills[o.table] = bills[o.table] || []).push(o);
  }
  const openTables = Object.keys(bills).length;
  const readyTables = Object.values(bills).filter((list) => list.every((o) => o.status === 'served')).length;
  const tableCount = Math.max(restaurant?.tables || 0, ...Object.keys(bills).map(Number));

  function checkout(n) {
    const list = bills[n] || [];
    if (!list.length) return;
    setBusy(true);
    setError('');
    const lines = billLines(list, prices);
    // Short pause so the button shows its "checking out" state, as it would on a real network.
    setTimeout(() => {
      setReceipt(saveCheckout(n, lines, billTotal(lines)));
      setSelected(null);
      setConfirming(false);
      setBusy(false);
    }, 500);
  }

  const bill = selected !== null ? bills[selected] || [] : [];
  const lines = billLines(bill, prices);
  const corrected = billCorrected(bill, prices);
  const unserved = bill.filter((o) => o.status !== 'served').length;

  return (
    <>
      <main className="wide no-print">
        <header className="between">
          <div>
            <span className="label">{t('t_cashier')}</span>
            <h1 className="h1">{restaurant ? restaurant.nameEn : '…'}</h1>
          </div>
          <div className="head-stack">
          <LangSwitch />
          <div className="stats">
            <span>{t('x_openTables')} <b className="num">{openTables}</b></span>
            <span>{t('x_ready')} <b className="num">{readyTables}</b></span>
          </div>
          </div>
        </header>
        {error && <div className="notice">{t(error)}</div>}

        <div className="tables-view">
          <div className="table-grid">
            {Array.from({ length: tableCount }, (_, i) => i + 1).map((n) => {
              const list = bills[n];
              const amt = list ? billTotal(billLines(list, prices)) : 0;
              const waiting = list ? list.filter((o) => o.status !== 'served').length : 0;
              return (
                <button
                  key={n}
                  className={`table-tile ${list ? 'open' : ''} ${list && !waiting ? 'ready' : ''}`}
                  aria-pressed={selected === n}
                  onClick={() => {
                    if (!list) return;
                    setSelected(n);
                    setConfirming(false);
                  }}
                  disabled={!list}
                >
                  <span className="label">{t('table')}</span>
                  <b className="num">{n}</b>
                  {list ? (
                    <>
                      <span className="num">{ks(amt)}</span>
                      <span className="small muted">
                        {list.length > 1 ? t('x_orders', { n: list.length }) : t('x_order1')}
                        {' · '}
                        {waiting ? t('x_inKitchen', { n: waiting }) : t('x_allServed')}
                      </span>
                    </>
                  ) : (
                    <span className="small muted">{t('x_free')}</span>
                  )}
                </button>
              );
            })}
          </div>

          <section className="sheet bill-panel">
            {selected === null || !bill.length ? (
              <p className="muted">
                {openTables
                  ? t('x_pick')
                  : t('x_noBills')}
              </p>
            ) : (
              <>
                <div className="between">
                  <h2 className="h2">{t('x_billTitle', { n: selected })}</h2>
                  <span className="muted small">
                    {bill.length > 1 ? t('x_orders', { n: bill.length }) : t('x_order1')} · {t('x_since', { t: ago(bill[0].createdAt, t) })}
                  </span>
                </div>
                {lines.map((l) => (
                  <div key={`${l.id}@${l.price}`} className="line">
                    <span className="qx num">{l.qty}×</span>
                    <span>
                      {pick(lang, l.nameEn, l.nameMy)}{' '}
                      {l.nameMy && <span className={`muted small ${lang === 'my' ? '' : 'my'}`}>{lang === 'my' ? l.nameEn : l.nameMy}</span>}
                      <span className="muted small num"> · {ks(l.price)}</span>
                    </span>
                    <span className="num">{ks(l.qty * l.price)}</span>
                  </div>
                ))}
                {corrected && <div className="notice info">{t('x_priceFixed')}</div>}
                <div className="total">
                  <span>{t('total')}</span>
                  <span className="num">{ks(billTotal(lines))}</span>
                </div>
                <div className="small muted">
                  {bill.map((o) => (
                    <div key={o.id}>
                      {t('x_orderLine', { t: ago(o.createdAt, t) })} · {t(STATUS_LABEL[o.status])} · <span className="num">{ks(o.total)}</span>
                    </div>
                  ))}
                </div>
                {unserved > 0 && (
                  <div className="notice">
                    {t('x_unserved', { n: unserved })}
                  </div>
                )}
                {!confirming ? (
                  <button className="btn" onClick={() => setConfirming(true)}>{t('x_checkout')}</button>
                ) : (
                  <div className="row">
                    <button className="btn ghost grow" onClick={() => setConfirming(false)} disabled={busy}>{t('back')}</button>
                    <button className="btn jade grow" onClick={() => checkout(selected)} disabled={busy}>
                      {busy ? t('x_checkingOut') : t('x_confirm', { amount: ks(billTotal(lines)) })}
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </main>

      {receipt && <Receipt receipt={receipt} onClose={() => setReceipt(null)} />}
    </>
  );
}
