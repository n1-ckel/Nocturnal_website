'use client';

// Demo copy of the kitchen screen (app/kitchen/page.js in Table Order), on the demo store.
import { useEffect, useRef, useState } from 'react';
import { ks, toMillis } from '@/demo/table-order/lib/format';
import { LangSwitch, ago, pick, useT } from '@/demo/table-order/lib/i18n';
import { setStatus as saveStatus, useDemo } from '@/demo/table-order/store';

// The kitchen only handles cooking: New → Preparing → Served. Served orders go to the
// cashier screen (/cashier), where the table's bill is checked out.
const NEXT = {
  new: { to: 'preparing', label: 'k_start', cls: 'btn sm' },
  preparing: { to: 'served', label: 'k_served', cls: 'btn jade sm' },
};

export default function KitchenView() {
  const demo = useDemo();
  const restaurant = demo.restaurant;
  const orders = demo.orders;
  const prices = Object.fromEntries(demo.menu.map((m) => [m.id, m.price]));
  const [sound, setSound] = useState(false);
  const [flash, setFlash] = useState(() => new Set());
  const [error, setError] = useState('');
  const [, tick] = useState(0);
  const { lang, t } = useT();
  const audioRef = useRef(null);
  const soundRef = useRef(false);
  soundRef.current = sound;

  useEffect(() => {
    const t = setInterval(() => tick((x) => x + 1), 30000);
    return () => clearInterval(t);
  }, []);

  // New orders that arrive while this screen is open flash and beep, like the real kitchen.
  const seenRef = useRef(null);
  useEffect(() => {
    const ids = new Set(orders.map((o) => o.id));
    if (seenRef.current) {
      const fresh = orders.filter((o) => !seenRef.current.has(o.id) && o.status === 'new');
      if (fresh.length) {
        setFlash((f) => new Set([...f, ...fresh.map((o) => o.id)]));
        beep();
      }
    }
    seenRef.current = ids;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders]);

  function beep() {
    const ctx = audioRef.current;
    if (!soundRef.current || !ctx) return;
    const t = ctx.currentTime;
    [0, 0.2].forEach((off, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = i ? 1175 : 880;
      g.gain.setValueAtTime(0.0001, t + off);
      g.gain.exponentialRampToValueAtTime(0.35, t + off + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + off + 0.18);
      o.connect(g).connect(ctx.destination);
      o.start(t + off);
      o.stop(t + off + 0.2);
    });
  }

  function toggleSound() {
    try {
      audioRef.current = audioRef.current || new (window.AudioContext || window.webkitAudioContext)();
      audioRef.current.resume();
    } catch {}
    const on = !sound;
    setSound(on);
    soundRef.current = on;
    if (on) beep();
  }

  function setStatus(id, status) {
    setFlash((f) => {
      const n = new Set(f);
      n.delete(id);
      return n;
    });
    saveStatus(id, status);
  }

  const priceMismatch = (o) =>
    prices && o.items.some((i) => prices[i.id] !== undefined && prices[i.id] !== i.price);

  const byOldest = (a, b) => toMillis(a.createdAt) - toMillis(b.createdAt);
  const lane = (s) => orders.filter((o) => o.status === s).sort(byOldest);
  const inKitchen = orders.filter((o) => NEXT[o.status]).length;

  return (
    <main className="wide">
      <header className="between">
        <div>
          <span className="label">{t('t_kitchen')}</span>
          <h1 className="h1">{restaurant ? restaurant.nameEn : '…'}</h1>
        </div>
        <div className="head-stack">
        <LangSwitch />
        <div className="stats">
          <span>{t('k_inKitchen')} <b className="num">{inKitchen}</b></span>
          <button className="btn ghost sm" onClick={toggleSound}>{sound ? t('k_soundOn') : t('k_soundOff')}</button>
        </div>
        </div>
      </header>
      {error && <div className="notice">{t(error)}</div>}

      <div className="lanes">
        {[
          ['new', t('st_new'), t('k_noNew')],
          ['preparing', t('st_preparing'), t('k_noPrep')],
        ].map(([key, title, empty]) => {
          const list = lane(key);
          return (
            <section key={key} className={`lane ${key}`}>
              <div className="lane-h">
                <span>{title}</span>
                <span className="count num">{list.length}</span>
              </div>
              {list.length === 0 && <div className="empty">{empty}</div>}
              {list.map((o) => (
                <article key={o.id} className={`ticket ${o.status} ${flash.has(o.id) ? 'flash' : ''}`}>
                  <div className="t-top">
                    <b>{t('table')} {o.table}</b>
                    <span className="muted small">{ago(o.createdAt, t)}</span>
                  </div>
                  <div className="t-items">
                    {o.items.map((i) => (
                      <div key={i.id}>
                        <span className="qx num">{i.qty}×</span>
                        <span>
                          {pick(lang, i.nameEn, i.nameMy)}{' '}
                          {i.nameMy && <span className={`muted small ${lang === 'my' ? '' : 'my'}`}>{lang === 'my' ? i.nameEn : i.nameMy}</span>}
                        </span>
                      </div>
                    ))}
                  </div>
                  {o.note && <div className="t-note">{o.note}</div>}
                  {priceMismatch(o) && <span className="chip">{t('k_priceDiff')}</span>}
                  <div className="between">
                    <b className="num">{ks(o.total)}</b>
                    <div className="row">
                      {o.status === 'new' && (
                        <button className="btn danger sm" onClick={() => setStatus(o.id, 'cancelled')}>{t('cancel')}</button>
                      )}
                      <button className={NEXT[o.status].cls} onClick={() => setStatus(o.id, NEXT[o.status].to)}>
                        {t(NEXT[o.status].label)}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </section>
          );
        })}
      </div>
    </main>
  );
}

