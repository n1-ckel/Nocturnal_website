'use client';

// Demo copy of the customer page (app/r/[rid]/t/[table]/page.js in Table Order).
// The database is replaced by the in-browser demo store; the screens are the same.
import { useEffect, useMemo, useRef, useState } from 'react';
import { ks, toMillis } from '@/demo/table-order/lib/format';
import { LangSwitch, ago, pick, useT } from '@/demo/table-order/lib/i18n';
import { OPEN_STATUSES, billLines, billTotal } from '@/demo/table-order/lib/bill';
import DishPhoto from '@/demo/table-order/components/DishPhoto';
import { addOrder, useDemo } from '@/demo/table-order/store';

const STATUS = {
  new: { label: 'c_stNew', step: 1 },
  preparing: { label: 'c_stPreparing', step: 2 },
  served: { label: 'c_stServed', step: 3 },
};

export default function CustomerView({ table = 1, onSent }) {
  const { lang, t } = useT();
  const demo = useDemo();
  const restaurant = demo.restaurant;
  const menu = demo.menu;
  const [cart, setCart] = useState({});
  const [cat, setCat] = useState(null);
  const [reviewing, setReviewing] = useState(false);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const tableOrders = demo.orders.filter((o) => o.table === table && OPEN_STATUSES.includes(o.status));

  // "Order cancelled" notice: shown for 90 seconds after the kitchen cancels one of this table's orders.
  const CANCEL_SHOW_MS = 90 * 1000;
  const [now, setNow] = useState(() => Date.now());
  const cancelVisible = demo.orders.some(
    (o) => o.table === table && o.status === 'cancelled' && now - (o.updatedAt || 0) < CANCEL_SHOW_MS
  );
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  // Every item is shown; sold-out ones stay on the menu, faded, and can't be added.
  const items = useMemo(() => [...menu].sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0)), [menu]);
  const byId = useMemo(
    () => Object.fromEntries(items.filter((m) => m.available !== false).map((m) => [m.id, m])),
    [items]
  );
  const menuPrices = useMemo(() => Object.fromEntries(items.map((m) => [m.id, m.price])), [items]);
  const cats = useMemo(() => {
    const list = [];
    for (const m of items) {
      const en = m.category || 'Menu';
      if (!list.find((c) => c.en === en)) list.push({ en, my: m.categoryMy || '' });
    }
    return list;
  }, [items]);
  const activeCat = cat && cats.find((c) => c.en === cat) ? cat : cats[0]?.en;

  // All categories are shown as one continuous list. The category bar sticks to the top,
  // highlights the section being scrolled through, and jumps to a section when tapped.
  const navRef = useRef(null);
  const jumpingRef = useRef(0);

  useEffect(() => {
    if (!cats.length) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      if (Date.now() < jumpingRef.current) return; // ignore while a tap-jump is animating
      const navBottom = navRef.current ? navRef.current.getBoundingClientRect().bottom : 0;
      let current = cats[0].en;
      cats.forEach((c, i) => {
        const el = document.getElementById(`cat-${i}`);
        if (el && el.getBoundingClientRect().top - navBottom <= 12) current = c.en;
      });
      // At the very bottom, the last (possibly short) section is the active one.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        current = cats[cats.length - 1].en;
      }
      setCat((prev) => (prev === current ? prev : current));
    };
    // At most one check per screen refresh, however fast the scroll events arrive.
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [cats]);

  // Keep the highlighted category button visible in the horizontally scrolling bar.
  // Skipped during a tap-jump: two smooth scrolls at once make Chrome cancel the page scroll.
  function centerChip(btn, behavior) {
    const nav = navRef.current;
    if (nav && btn) nav.scrollTo({ left: btn.offsetLeft - nav.clientWidth / 2 + btn.offsetWidth / 2, behavior });
  }
  useEffect(() => {
    if (Date.now() < jumpingRef.current) return;
    centerChip(navRef.current?.querySelector('[aria-pressed="true"]'), 'smooth');
  }, [activeCat]);

  function jumpTo(i, en, btn) {
    jumpingRef.current = Date.now() + 900;
    setCat(en);
    centerChip(btn, 'auto');
    const el = document.getElementById(`cat-${i}`);
    if (!el) return;
    const navH = navRef.current ? navRef.current.offsetHeight : 0;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - navH - 4, behavior: 'smooth' });
  }

  const cartLines = Object.entries(cart)
    .filter(([id, q]) => q > 0 && byId[id])
    .map(([id, qty]) => ({ ...byId[id], qty }));
  const count = cartLines.reduce((a, l) => a + l.qty, 0);
  const total = cartLines.reduce((a, l) => a + l.qty * l.price, 0);

  const change = (id, d) =>
    setCart((c) => {
      const q = Math.max(0, (c[id] || 0) + d);
      const next = { ...c, [id]: q };
      if (!q) delete next[id];
      return next;
    });

  // Orders at this table that are open (sent, preparing, or served and not checked out), newest first.
  const activeOrders = [...tableOrders].sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
  const bill = billLines([...activeOrders].reverse(), menuPrices);

  // "Your order" is its own screen: the order being put together (review + send) and the
  // status of orders already sent. It gets a #order history entry, so the phone's Back
  // button returns to the menu, at the same scroll position the customer left.
  const menuScrollRef = useRef(0);
  const lastSentRef = useRef(null);

  function openReview() {
    menuScrollRef.current = window.scrollY;
    setReviewing(true);
    window.scrollTo(0, 0);
  }
  function backToMenu() {
    setReviewing(false);
    const y = menuScrollRef.current;
    setTimeout(() => {
      window.scrollTo(0, y);
      window.dispatchEvent(new Event('scroll'));
    }, 0);
  }
  const closeReview = backToMenu;
  // Nothing left to show (cart emptied, no orders in progress): go back to the menu.
  // An order that was just sent counts as in progress until its status arrives.
  const justSentLoading = false;
  useEffect(() => {
    if (reviewing && count === 0 && activeOrders.length === 0 && !justSentLoading) closeReview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reviewing, count, activeOrders.length, justSentLoading]);

  function send() {
    if (!cartLines.length) return;
    const items = cartLines.map((l) => ({ id: l.id, nameEn: l.nameEn, nameMy: l.nameMy || '', price: l.price, qty: l.qty }));
    lastSentRef.current = addOrder(table, items, note.trim().slice(0, 200));
    setCart({});
    setNote('');
    setError('');
    // Stay on this screen: the new order's status card appears at the top.
    window.scrollTo(0, 0);
    if (onSent) onSent();
  }

  // One cancellation notice at most, however many orders were cancelled.
  const cancelNotice = cancelVisible && (
    <div className="notice breathe" role="status">
      {t('c_cancelled')}
    </div>
  );

  const statusCard = (o) => {
    const st = STATUS[o.status];
    return (
      <section key={o.id} className="sheet">
        <div className="t-top">
          <b>{t(st.label)}</b>
          <span className="muted small">{ago(o.createdAt, t)}</span>
        </div>
        <div className="steps">
          {['c_stepSent', 'c_stepPreparing', 'c_stepServed'].map((s, i) => (
            <div key={s} className={`step ${st.step > i ? 'on' : ''} ${st.step === i + 1 && o.status !== 'served' ? 'current' : ''}`}>
              <i />
              {t(s)}
            </div>
          ))}
        </div>
        <div className="t-items">
          {o.items.map((i) => (
            <div key={i.id}>
              <span className="qx num">{i.qty}×</span>
              <span>{pick(lang, i.nameEn, i.nameMy)}</span>
            </div>
          ))}
        </div>
        <div className="total">
          <span>{t('c_orderTotal')}</span>
          <span className="num">{ks(o.total)}</span>
        </div>
      </section>
    );
  };

  // ---------- "Your order" screen: review + send, and status of sent orders ----------
  if (reviewing && (cartLines.length > 0 || activeOrders.length > 0 || justSentLoading)) {
    return (
      <>
        <main className="wrap">
          <header className="review-head">
            <button className="btn ghost sm" onClick={closeReview}>← Back to menu</button>
            <div className="head-right">
            <LangSwitch />
            <div className="table-pill">
              <small>Table</small>
              <b className="num">{table}</b>
            </div>
            </div>
          </header>
          <div>
            <h1 className="h1">Your order</h1>
            <p className="muted">
              {restaurant.nameEn} · Table {table}
            </p>
          </div>

          {cancelNotice}
          {error && <div className="notice">{t(error)}</div>}

          {cartLines.length > 0 && (
          <>
          <h2 className="h2">{t('c_notSent')}</h2>
          <section className="sheet">
            {cartLines.map((l) => (
              <div key={l.id} className="item">
                <div className="item-txt">
                  {l.nameMy && <span className="item-my">{l.nameMy}</span>}
                  <span className="item-en">{l.nameEn}</span>
                  <span className="desc num">{t('c_each', { price: ks(l.price) })}</span>
                  <span className="num" style={{ fontWeight: 700 }}>{ks(l.qty * l.price)}</span>
                </div>
                <div className="stepper">
                  <button onClick={() => change(l.id, -1)} aria-label={`Remove one ${l.nameEn}`}>−</button>
                  <span className="q num">{l.qty}</span>
                  <button className="add" onClick={() => change(l.id, 1)} aria-label={`Add one more ${l.nameEn}`}>+</button>
                </div>
              </div>
            ))}
            <div className="total">
              <span>{t('total')}</span>
              <span className="num">{ks(total)}</span>
            </div>
          </section>

          <label className="field" htmlFor="note">
            {t('c_note')}
            <textarea id="note" maxLength={200} placeholder={t('c_notePh')} value={note} onChange={(e) => setNote(e.target.value)} />
          </label>
          </>
          )}

          {activeOrders.length > 0 && (
            <>
              <h2 className="h2">{t('c_orderStatus')}</h2>
              {activeOrders.map(statusCard)}

              <h2 className="h2">
                {t('c_bill')}
              </h2>
              <section className="sheet">
                {bill.map((l) => (
                  <div key={`${l.id}@${l.price}`} className="line">
                    <span className="qx num">{l.qty}×</span>
                    <span>
                      {pick(lang, l.nameEn, l.nameMy)}
                    </span>
                    <span className="num">{ks(l.qty * l.price)}</span>
                  </div>
                ))}
                <div className="total">
                  <span>{t('c_toPay')}</span>
                  <span className="num">{ks(billTotal(bill))}</span>
                </div>
                <div className="pay">
                  <b>{t('c_finished')}</b>
                  <p className="desc">
                    {t('c_checkoutAsk', { n: table })} {restaurant.paymentNote || t('c_payDefault')}
                  </p>
                </div>
              </section>
            </>
          )}
        </main>

        {cartLines.length > 0 && (
          <div className="cartbar">
            <div>
              <div>
                <div className="desc">{count > 1 ? t('c_items', { n: count }) : t('c_item')}</div>
                <b className="num" style={{ fontSize: 18 }}>{ks(total)}</b>
              </div>
              <button className="btn" onClick={send}>{t('c_send')}</button>
            </div>
          </div>
        )}
      </>
    );
  }

  // ---------- Menu screen ----------
  return (
    <>
      <main className="wrap">
        <header className="shop">
          <div>
            <h1 className="h1">{restaurant.nameEn}</h1>
            {restaurant.nameMy && <div className="my muted">{restaurant.nameMy}</div>}
          </div>
          <div className="head-right">
            <LangSwitch />
            {activeOrders.length > 0 && (
              <button className="btn jade sm" onClick={openReview}>
                {t('c_orderStatus')}
              </button>
            )}
            <div className="table-pill">
              <small>Table</small>
              <b className="num">{table}</b>
            </div>
          </div>
        </header>

        {cancelNotice}
        {error && <div className="notice">{t(error)}</div>}

        {items.length === 0 ? (
          <p className="muted">{t('c_menuEmpty')}</p>
        ) : (
          <>
            <nav className="cats" aria-label={t('c_menuSections')} ref={navRef}>
              {cats.map((c, i) => (
                <button key={c.en} aria-pressed={c.en === activeCat} onClick={(e) => jumpTo(i, c.en, e.currentTarget)}>
                  {pick(lang, c.en, c.my)}
                </button>
              ))}
            </nav>
            {cats.map((c, ci) => (
            <section key={c.en} id={`cat-${ci}`} className="menu-section" aria-labelledby={`cat-h-${ci}`}>
              <h2 id={`cat-h-${ci}`} className="h2" style={{ padding: '6px 0' }}>
                {pick(lang, c.en, c.my)}{' '}
                {c.my && <span className={`muted small ${lang === 'my' ? '' : 'my'}`} style={{ fontWeight: 400 }}>{lang === 'my' ? c.en : c.my}</span>}
              </h2>
              {items
                .filter((m) => (m.category || 'Menu') === c.en)
                .map((m) => {
                  const q = cart[m.id] || 0;
                  const out = m.available === false;
                  return (
                    <div key={m.id} className={`item with-photo ${out ? 'out' : ''}`}>
                      <DishPhoto src={m.photo} name={m.nameEn} />
                      <div className="item-txt">
                        {m.nameMy && <span className="item-my">{m.nameMy}</span>}
                        <span className="item-en">{m.nameEn}</span>
                        {m.description && <span className="desc">{m.description}</span>}
                        <span className="num" style={{ fontWeight: 700 }}>{ks(m.price)}</span>
                      </div>
                      {out ? (
                        <div className="stepper">
                          <button className="out-btn" disabled aria-label={`${m.nameEn} is out of stock`}>{t('c_outOfStock')}</button>
                        </div>
                      ) : (
                      <div className="stepper">
                        {q > 0 && (
                          <>
                            <button onClick={() => change(m.id, -1)} aria-label={`Remove one ${m.nameEn}`}>−</button>
                            <span className="q num">{q}</span>
                          </>
                        )}
                        <button className="add" onClick={() => change(m.id, 1)} aria-label={`Add ${m.nameEn}`}>+</button>
                      </div>
                      )}
                    </div>
                  );
                })}
            </section>
            ))}
          </>
        )}
      </main>

      {count > 0 && !reviewing && (
        <div className="cartbar">
          <div>
            <div>
              <div className="desc">{count > 1 ? t('c_items', { n: count }) : t('c_item')}</div>
              <b className="num" style={{ fontSize: 18 }}>{ks(total)}</b>
            </div>
            <button className="btn" onClick={openReview}>
              {t('c_review')}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
