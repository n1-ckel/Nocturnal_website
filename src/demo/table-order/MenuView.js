'use client';

import { useMemo, useState } from 'react';
import { ks } from '@/demo/table-order/lib/format';
import { LangSwitch, pick, useT } from '@/demo/table-order/lib/i18n';
import { squarePhoto } from '@/demo/table-order/lib/photo';
import DishPhoto from '@/demo/table-order/components/DishPhoto';
import { removeDish, saveDish, setAvailable, useDemo } from '@/demo/table-order/store';

// Demo copy of the owner's menu editor. Same screen as the live app; changes go to the
// in-browser demo store, and the guest's menu updates straight away.
const EMPTY = { nameMy: '', nameEn: '', description: '', price: '', category: '', categoryMy: '', photo: '' };

export default function MenuView() {
  const demo = useDemo();
  const menu = demo.menu;
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [error, setError] = useState('');
  const { lang, t } = useT();
  const categories = useMemo(() => {
    const m = new Map();
    menu.forEach((i) => i.category && !m.has(i.category) && m.set(i.category, i.categoryMy || ''));
    return [...m.entries()];
  }, [menu]);

  const set = (k) => (e) => {
    const v = e.target.value;
    setForm((f) => {
      const next = { ...f, [k]: v };
      // Picking an existing category fills its Burmese name
      if (k === 'category') {
        const match = categories.find(([en]) => en === v);
        if (match && !f.categoryMy) next.categoryMy = match[1];
      }
      return next;
    });
  };

  function save(e) {
    e.preventDefault();
    const price = Number(form.price);
    if (!form.nameEn.trim() || !(price >= 0)) return setError('a_needName');
    setError('');
    const data = {
      nameMy: form.nameMy.trim(),
      nameEn: form.nameEn.trim(),
      description: form.description.trim(),
      price,
      category: form.category.trim() || 'Menu',
      categoryMy: form.categoryMy.trim(),
      photo: form.photo || '',
    };
    saveDish(editing, data);
    setForm(EMPTY);
    setEditing(null);
  }

  const toggle = (m) => setAvailable(m.id, m.available === false);
  const remove = (id) => {
    removeDish(id);
    setConfirmDelete(null);
    if (editing === id) {
      setEditing(null);
      setForm(EMPTY);
    }
  };

  return (
    <main className="wide">
      <header className="between">
        <div>
          <span className="label">{t('a_tabMenu')}</span>
          <h1 className="h1">{demo.restaurant.nameEn}</h1>
        </div>
        <div className="head-stack">
          <LangSwitch />
        </div>
      </header>
    <div className="grid2 menu-editor" style={{ alignItems: 'start' }}>
      <form className="sheet" onSubmit={save}>
        <h2 className="h2">{editing ? t('a_editItem') : t('a_addItem')}</h2>
        <label className="field" htmlFor="m-my">{t('a_nameMy')}<input id="m-my" className="my" value={form.nameMy} onChange={set('nameMy')} /></label>
        <label className="field" htmlFor="m-en">{t('a_nameEn')}<input id="m-en" value={form.nameEn} onChange={set('nameEn')} required /></label>
        <label className="field" htmlFor="m-desc">{t('a_desc')}<input id="m-desc" value={form.description} onChange={set('description')} /></label>
        <div className="field">
          {t('a_photo')}
          <div className="photo-pick">
            <DishPhoto src={form.photo} name={form.nameEn} size={88} />
            <div className="row">
              <label className="btn ghost sm" htmlFor="m-photo" style={{ cursor: 'pointer' }}>
                {form.photo ? t('a_photoChange') : t('a_photoAdd')}
              </label>
              <input
                id="m-photo"
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (!file) return;
                  try {
                    const photo = await squarePhoto(file);
                    setForm((f) => ({ ...f, photo }));
                  } catch {
                    setError('a_photoFail');
                  }
                }}
              />
              {form.photo && (
                <button type="button" className="btn ghost sm" onClick={() => setForm((f) => ({ ...f, photo: '' }))}>
                  {t('a_photoRemove')}
                </button>
              )}
            </div>
          </div>
          <span className="muted small" style={{ fontWeight: 400 }}>{t('a_photoHint')}</span>
        </div>
        <div className="grid2">
          <label className="field" htmlFor="m-price">{t('a_price')}<input id="m-price" type="number" min={0} step={50} value={form.price} onChange={set('price')} required /></label>
          <label className="field" htmlFor="m-cat">
            {t('a_category')}
            <input id="m-cat" list="cats" value={form.category} onChange={set('category')} placeholder="Drinks" />
            <datalist id="cats">{categories.map(([en]) => <option key={en} value={en} />)}</datalist>
          </label>
        </div>
        <label className="field" htmlFor="m-catmy">{t('a_categoryMy')}<input id="m-catmy" className="my" value={form.categoryMy} onChange={set('categoryMy')} /></label>
        {error && <div className="notice">{t(error)}</div>}
        <div className="row">
          {editing && (
            <button type="button" className="btn ghost grow" onClick={() => { setEditing(null); setForm(EMPTY); }}>{t('cancel')}</button>
          )}
          <button className="btn grow">{editing ? t('a_saveChanges') : t('a_addToMenu')}</button>
        </div>
      </form>

      <section className="sheet">
        <div className="between">
          <h2 className="h2">{t('a_menuCount', { n: menu.length })}</h2>
        </div>
        {menu.length === 0 && (
          <div className="notice info">
            <p>{t('a_menuEmpty')}</p>
          </div>
        )}
        {menu.map((m) => (
          <div key={m.id} className={`menu-row ${m.available === false ? 'off' : ''}`}>
            <div style={{ minWidth: 0, display: 'flex', gap: 12, alignItems: 'center' }}>
              <DishPhoto src={m.photo} name={m.nameEn} size={48} />
              <div style={{ minWidth: 0 }}>
              <div><b>{pick(lang, m.nameEn, m.nameMy)}</b> <span className={`muted small ${lang === 'my' ? '' : 'my'}`}>{lang === 'my' ? (m.nameMy ? m.nameEn : '') : m.nameMy}</span></div>
              <div className="muted small num">
                {pick(lang, m.category, m.categoryMy)} · {ks(m.price)}
                {m.available === false ? ` · ${t('a_soldOut')}` : ''}
              </div>
              </div>
            </div>
            <div className="row">
              <button className="btn ghost sm" onClick={() => toggle(m)}>{m.available === false ? t('a_backInStock') : t('a_soldOut')}</button>
              <button className="btn ghost sm" onClick={() => { setEditing(m.id); setForm({ ...EMPTY, ...m, price: String(m.price) }); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>{t('a_edit')}</button>
              {confirmDelete === m.id ? (
                <button className="btn danger sm" onClick={() => remove(m.id)}>{t('a_confirmDelete')}</button>
              ) : (
                <button className="btn danger sm" onClick={() => setConfirmDelete(m.id)}>{t('a_delete')}</button>
              )}
            </div>
          </div>
        ))}
      </section>
    </div>
    </main>
  );
}
