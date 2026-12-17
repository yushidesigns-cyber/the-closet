import { h, clear } from './dom.js?v=18';
import { store } from './state.js?v=25';
import { getPhotoUrl } from './photos.js?v=18';
import { exportBackup } from './backup.js?v=20';
import { CATS, JTYPES, BASE_MOODS, NAV, NAV_ICONS, PAIRS, SLOTSETS, BASE_CATS, APP_VERSION } from './constants.js?v=18';
import * as icon from './icons.js?v=18';

const ac = () => store.accent();

// ── generic building blocks ──────────────────────────────────────────
function thumb(it, extraClass) {
  const div = h('div', { class: 'thumb' + (extraClass ? ' ' + extraClass : ''), style: { background: store.tint(it) } });
  const photoId = it && it.photoId;
  if (photoId) {
    const url = getPhotoUrl(photoId);
    if (url) { div.appendChild(h('img', { src: url, alt: '' })); return div; }
  }
  div.appendChild(h('span', { class: 'plabel' }, store.plabel(it)));
  return div;
}

function chip(label, active, onClick, cls) {
  return h('button', { class: 'chip' + (cls ? ' ' + cls : '') + (active ? ' chip-active' : ''), onclick: onClick }, label);
}

function btn(label, variant, onClick, extra) {
  return h('button', Object.assign({ class: 'btn btn-block ' + variant, onclick: onClick }, extra || {}), label);
}

function iconBtn(iconEl, onClick, opts) {
  opts = opts || {};
  return h('button', { class: 'btn-icon' + (opts.lg ? ' lg' : '') + (opts.locked ? ' locked' : ''), onclick: onClick, title: opts.title || '' }, iconEl);
}

// a button that opens a small in-page menu of options — used for Sort/Mood
// on the Closet screen so those filters don't take up a whole scrolling
// chip row. Only one dropdown is ever open at a time (tracked in state so
// picking an option or tapping the transparent scrim behind it can close it).
function filterDropdown(key, label, options, selectedValue, isActive) {
  const open = store.state.openDropdown === key;
  const current = options.find(o => o.value === selectedValue);
  const btnText = isActive && current ? label + ' · ' + current.label : label;
  const wrap = h('div', { class: 'dropdown-wrap' });
  wrap.appendChild(h('button', {
    class: 'dropdown-btn' + (open ? ' dropdown-btn-open' : '') + (isActive ? ' dropdown-btn-active' : ''),
    onclick: () => store.set({ openDropdown: open ? null : key })
  }, [h('span', {}, btnText), icon.iconChevronDown()]));
  if (open) {
    wrap.appendChild(h('div', { class: 'dropdown-scrim', onclick: () => store.set({ openDropdown: null }) }));
    wrap.appendChild(h('div', { class: 'dropdown-panel' },
      options.map(opt => h('button', {
        class: 'dropdown-item' + (opt.value === selectedValue ? ' active' : ''),
        onclick: () => store.set(Object.assign({ openDropdown: null }, opt.patch))
      }, opt.label))));
  }
  return wrap;
}

function textField(props) {
  const el = h('input', Object.assign({ type: props.type || 'text' }, props.attrs || {}));
  if (props.focusKey) el.dataset.focusKey = props.focusKey;
  el.value = props.value || '';
  el.placeholder = props.placeholder || '';
  el.addEventListener('input', () => props.onInput(el.value));
  if (props.onEnter) el.addEventListener('keydown', e => { if (e.key === 'Enter') props.onEnter(); });
  return el;
}

function eyebrow(text) { return h('div', { class: 'eyebrow' }, text); }

function emptyBox(title, body, extra) {
  return h('div', { class: 'empty-box' }, [
    h('div', { class: 'empty-title' }, title),
    h('div', { class: 'empty-body' }, body),
    extra || null
  ]);
}

// ── screens ───────────────────────────────────────────────────────────
function screenOutfit() {
  const s = store.state;
  const bases = BASE_MOODS.concat(s.tags);
  const wrap = h('div', { class: 'screen-pad' });

  wrap.appendChild(h('div', { style: { display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '12px' } }, [
    h('div', {}, [eyebrow('Today'), h('div', { class: 'title-serif', style: { fontSize: '38px', marginTop: '6px' } }, ['Put something', h('br'), 'together'])]),
    h('div', { style: { textAlign: 'right', flex: 'none', paddingBottom: '3px' } }, [
      h('div', { class: 'eyebrow' }, 'IQ'),
      h('div', { class: 'title-serif', style: { fontSize: '30px', color: ac() } }, String(store.iqScore()))
    ])
  ]));

  if (s.items.length === 0) {
    wrap.appendChild(emptyBox('Nothing in the closet yet.', 'Add a few pieces first — outfits are pulled from what you actually own, never invented.',
      h('button', { class: 'btn btn-outline', style: { marginTop: '14px', minHeight: '42px', padding: '0 18px' }, onclick: () => store.set({ screen: 'closet' }) }, 'Go to Closet')));
    return wrap;
  }

  wrap.appendChild(h('div', { class: 'eyebrow', style: { marginTop: '24px' } }, 'Mood'));
  wrap.appendChild(h('div', { class: 'chip-row', style: { marginTop: '9px', flexWrap: 'wrap' } },
    bases.map(m => chip(m, s.mood === m, () => store.set({ mood: m })))));

  const holdLocks = s.pulled && s.moodAtPull === s.mood && SLOTSETS[s.base] && s.slots.some(x => x.locked && x.itemId);
  const pullLabel = !s.pulled ? 'Pull an outfit' : (holdLocks ? 'Pull around the locks' : 'Pull another outfit');
  wrap.appendChild(h('button', { class: 'btn btn-primary btn-block', style: { marginTop: '20px' }, disabled: s.stylistBusy, onclick: () => store.pull() }, [
    h('span', {}, s.stylistBusy ? 'Styling your outfit…' : pullLabel), icon.iconPull()
  ]));
  wrap.appendChild(h('button', { class: 'btn btn-outline btn-block', style: { marginTop: '8px' }, onclick: () => store.openBasePicker() }, 'Build around a piece'));
  wrap.appendChild(h('button', { class: 'btn btn-outline btn-block', style: { marginTop: '8px' }, onclick: () => store.openInspo() }, 'Match an inspiration photo'));

  if (s.pulled) {
    const lockedCount = s.slots.filter(x => x.locked).length;
    const box = h('div', { style: { marginTop: '26px' } });
    box.appendChild(h('div', { style: { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', borderBottom: '1px solid rgba(22,21,15,0.14)', paddingBottom: '8px' } }, [
      h('div', { style: { fontSize: '9px', letterSpacing: '0.18em', textTransform: 'uppercase', color: '#16150F' } }, s.mood + ' · ' + (s.base || '')),
      h('div', { class: 'eyebrow' }, lockedCount ? lockedCount + ' locked' : 'Tap lock to hold a piece')
    ]));
    if (s.stylistSummary) {
      box.appendChild(h('div', { class: 'settings-card', style: { marginTop: '14px' } }, [
        h('div', { class: 'eyebrow' }, 'Visual direction'),
        h('div', { style: { marginTop: '6px', fontSize: '13px', lineHeight: '1.6', color: '#4D493F' } }, s.stylistSummary.styleDirection || ''),
        h('div', { style: { marginTop: '6px', fontSize: '12px', lineHeight: '1.6', color: '#6B665B' } }, s.stylistSummary.summary || ''),
        ...(s.stylistSummary.cautions || []).map(x => h('div', { style: { marginTop: '5px', fontSize: '11px', lineHeight: '1.5', color: ac() } }, 'Note: ' + x))
      ]));
    }
    s.slots.forEach((sl, i) => {
      if (!sl.itemId) return; // nothing suitable was found for this slot — don't show a dead row
      const it = store.byId(sl.itemId);
      const revealed = i < s.reveal;
      const row = h('div', { class: 'outfit-slot', style: { opacity: revealed ? 1 : 0.18 } });
      row.appendChild(thumb(revealed ? it : null));
      row.appendChild(h('div', { class: 'slot-info' }, [
        h('div', { class: 'slot-label' }, sl.label),
        h('div', { class: 'slot-name' }, revealed ? it.name : ''),
        h('div', { class: 'slot-sub' }, revealed ? ((it.sub || it.jtype || it.cat) + (sl.reason ? ' · ' + sl.reason : '')) : '')
      ]));
      row.appendChild(h('div', { class: 'slot-actions' }, [
        iconBtn(icon.iconLock(sl.locked ? '#F6F4EF' : '#16150F'), () => store.toggleLock(i), { title: 'Lock', locked: sl.locked }),
        iconBtn(icon.iconShuffle(), () => store.shuffleSlot(i), { title: 'Shuffle' })
      ]));
      box.appendChild(row);
    });
    box.appendChild(h('div', { style: { marginTop: '18px', display: 'flex', flexDirection: 'column', gap: '8px' } }, [
      h('button', { class: 'btn btn-block', style: { border: '1px solid rgba(22,21,15,0.16)', background: s.outfitWorn ? '#16150F' : 'transparent', color: s.outfitWorn ? '#F6F4EF' : '#16150F' }, onclick: () => store.toggleWorn() }, [
        icon.iconCheck(), h('span', {}, s.outfitWorn ? 'Worn · Undo' : 'Mark this outfit worn')
      ]),
      h('button', { class: 'btn btn-outline btn-block', style: { minHeight: '46px' }, onclick: () => store.planFromOutfit() }, s.plannedFromOutfit ? 'Added to planned outfits' : 'Add to planned outfits')
    ]));
    wrap.appendChild(box);
  } else {
    wrap.appendChild(emptyBox('Nothing pulled yet.', 'Choose a mood and pull. Fashion IQ weights each slot by what you have loved, favourited and actually worn — it never rolls dice.'));
  }
  return wrap;
}

function closetHeaderCats() {
  const s = store.state;
  return ['All'].concat(store.allCats());
}

function screenCloset() {
  const s = store.state;
  const list = store.filtered();
  const wrap = h('div');
  const pad = h('div', { class: 'screen-pad' });
  pad.appendChild(h('div', { class: 'title-serif', style: { fontSize: '42px', textTransform: 'uppercase' } }, 'The Closet'));
  pad.appendChild(h('div', { style: { marginTop: '8px', fontSize: '9px', letterSpacing: '0.1em', color: ac(), fontFamily: 'monospace' } }, 'build ' + APP_VERSION));
  pad.appendChild(h('div', { class: 'eyebrow', style: { marginTop: '4px' } },
    list.length + ' of ' + s.items.length + ' pieces' + (s.cat === 'All' ? '' : ' · ' + s.cat)));
  pad.appendChild(h('div', { class: 'search-field', style: { marginTop: '16px' } }, [
    icon.iconSearch(),
    textField({ value: s.q, placeholder: 'Search name, tag, subcategory…', focusKey: 'closet-q', onInput: v => store.set({ q: v }) })
  ]));
  wrap.appendChild(pad);

  // pinned as one block so filters never scroll up under the status bar/notch
  const filters = h('div', { class: 'closet-filters-sticky' });

  filters.appendChild(h('div', { class: 'chip-row', style: { padding: '2px 20px' } },
    closetHeaderCats().map(c => chip(c, s.cat === c, () => store.set({ cat: c, sub: null })))));

  const hasSubs = s.cat !== 'All' && (s.subs[s.cat] || s.cat === 'Jewellery');
  if (hasSubs) {
    const subList = s.cat === 'Jewellery' ? JTYPES : (s.subs[s.cat] || []);
    filters.appendChild(h('div', { class: 'underline-rail', style: { marginTop: '6px', padding: '2px 20px' } },
      subList.map(x => h('button', { class: 'underline-chip' + (s.sub === x ? ' active' : ''), style: s.sub === x ? { borderColor: ac() } : {}, onclick: () => store.set({ sub: s.sub === x ? null : x }) }, x))));
  }

  const sortRow = h('div', { class: 'screen-pad', style: { marginTop: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' } });
  const sortOptions = [
    { value: 'all', label: 'All pieces', patch: { sort: 'all' } },
    { value: 'starred', label: 'Starred', patch: { sort: 'starred' } },
    { value: 'most', label: 'Most worn', patch: { sort: 'most' } },
    { value: 'least', label: 'Least worn', patch: { sort: 'least' } }
  ];
  const moodOptions = [{ value: null, label: 'All moods', patch: { moodFilter: null } }].concat(
    BASE_MOODS.concat(s.tags).map(m => ({ value: m, label: m, patch: { moodFilter: m } })));
  sortRow.appendChild(h('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } }, [
    filterDropdown('sort', 'Sort by', sortOptions, s.sort, s.sort !== 'all'),
    filterDropdown('mood', 'Mood', moodOptions, s.moodFilter, s.moodFilter != null)
  ]));
  sortRow.appendChild(h('div', { style: { display: 'flex', flex: 'none', border: '1px solid rgba(22,21,15,0.14)' } }, [
    h('button', { class: 'btn-icon', style: { width: '34px', height: '32px', border: 'none', background: s.closetView === 'grid' ? '#16150F' : 'transparent', color: s.closetView === 'grid' ? '#F6F4EF' : '#6B665B' }, title: 'Editorial 2-up', onclick: () => store.set({ closetView: 'grid' }) }, icon.iconGrid()),
    h('button', { class: 'btn-icon', style: { width: '34px', height: '32px', border: 'none', borderLeft: '1px solid rgba(22,21,15,0.14)', background: s.closetView === 'feed' ? '#16150F' : 'transparent', color: s.closetView === 'feed' ? '#F6F4EF' : '#6B665B' }, title: 'Full-bleed feed', onclick: () => store.set({ closetView: 'feed' }) }, icon.iconFeed())
  ]));
  filters.appendChild(sortRow);

  wrap.appendChild(filters);

  if (s.items.length === 0) {
    wrap.appendChild(emptyBox('Your closet is empty.', 'Tap "Add piece" to photograph and tag your first item.'));
    return wrap;
  }
  if (list.length === 0) {
    const box = h('div', { class: 'screen-pad' });
    box.appendChild(emptyBox('Nothing matches.', 'Clear the filters, or add the piece you were looking for.',
      h('button', { class: 'btn btn-outline', style: { marginTop: '14px', minHeight: '42px', padding: '0 18px' }, onclick: () => store.set({ cat: 'All', sub: null, sort: 'all', moodFilter: null, q: '' }) }, 'Clear filters')));
    wrap.appendChild(box);
    return wrap;
  }

  if (s.closetView === 'grid') {
    const grid = h('div', { class: 'closet-grid screen-pad', style: { marginTop: '18px' } });
    list.forEach(it => grid.appendChild(wardrobeCardGrid(it)));
    wrap.appendChild(grid);
  } else {
    const feed = h('div', { class: 'closet-feed', style: { marginTop: '18px' } });
    list.forEach(it => feed.appendChild(wardrobeCardFeed(it)));
    wrap.appendChild(feed);
  }
  return wrap;
}

function wardrobeCardGrid(it) {
  const card = h('div', { class: 'wcard' });
  const t = thumb(it);
  t.appendChild(h('button', { class: 'fav-btn', onclick: () => store.set({ items: store.state.items.map(x => x.id === it.id ? { ...x, fav: !x.fav } : x) }) }, icon.iconStar(it.fav)));
  t.appendChild(h('div', { class: 'wear-badge' }, 'Worn ' + it.wears + '×'));
  card.appendChild(t);
  const meta = [it.cat, it.sub, it.jtype].filter(Boolean).join(' · ');
  card.appendChild(h('div', { class: 'wcard-body' }, [
    h('div', { class: 'wcard-name' }, it.name),
    h('div', { class: 'wcard-meta' }, meta),
    h('div', { class: 'wcard-foot' }, [
      h('div', { class: 'wcard-mood' }, it.moods.join(' · ')),
      h('div', { class: 'wcard-actions' }, [
        h('button', { onclick: () => store.openEdit(it) }, icon.iconEdit()),
        h('button', { onclick: () => store.del(it) }, icon.iconTrash())
      ])
    ])
  ]));
  return card;
}

function wardrobeCardFeed(it) {
  const card = h('div', { class: 'fcard' });
  const t = thumb(it);
  t.appendChild(h('button', { class: 'fav-btn', style: { width: '44px', height: '44px' }, onclick: () => store.set({ items: store.state.items.map(x => x.id === it.id ? { ...x, fav: !x.fav } : x) }) }, icon.iconStar(it.fav)));
  card.appendChild(t);
  const meta = [it.cat, it.sub, it.jtype].filter(Boolean).join(' · ') + ' · Worn ' + it.wears + '×';
  card.appendChild(h('div', { class: 'fcard-body' }, [
    h('div', { style: { minWidth: 0 } }, [
      h('div', { class: 'fcard-name' }, it.name),
      h('div', { class: 'fcard-meta' }, meta),
      h('div', { class: 'fcard-tags' }, it.moods.map(m => h('span', { class: 'tag-pill' }, m)))
    ]),
    h('div', { style: { display: 'flex', gap: '2px', flex: 'none' } }, [
      iconBtn(icon.iconEdit('#16150F'), () => store.openEdit(it), { lg: true }),
      iconBtn(icon.iconTrash('#16150F'), () => store.del(it), { lg: true })
    ])
  ]));
  return card;
}

function screenIQ() {
  const s = store.state;
  const wrap = h('div', { class: 'screen-pad' });
  wrap.appendChild(eyebrow('Taste engine'));
  wrap.appendChild(h('div', { class: 'title-serif', style: { fontSize: '40px', marginTop: '6px' } }, 'Fashion IQ'));

  const score = store.iqScore();
  const stage = s.history.length < 4 ? 'Just getting to know you' : (s.history.length < 12 ? 'Learning your pairings' : 'Confident on your everyday');
  const panel = h('div', { class: 'iq-panel' });
  panel.appendChild(h('div', { class: 'iq-score-row' }, [
    h('div', { class: 'iq-score' }, String(score)),
    h('div', { style: { paddingBottom: '6px' } }, [h('div', { class: 'eyebrow' }, 'of 100'), h('div', { style: { fontSize: '11.5px', color: '#4B473E', marginTop: '3px' } }, stage)])
  ]));
  panel.appendChild(h('div', { class: 'iq-bar-track' }, h('div', { class: 'iq-bar-fill', style: { width: score + '%' } })));
  const accuracy = s.history.length ? Math.round(s.correct / s.history.length * 100) + '%' : '—';
  panel.appendChild(h('div', { class: 'iq-stats' }, [
    ['Ratings', s.history.length], ['Predicted right', accuracy], ['Coverage', store.ratedTypes().size + '/' + PAIRS.length]
  ].map(x => h('div', { class: 'iq-stat' }, [h('div', { style: { fontSize: '8.5px', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#8A8579' } }, x[0]), h('div', { class: 'iq-stat-val' }, String(x[1]))]))));
  wrap.appendChild(panel);

  store.ensureCard();
  const card = s.iqCard;
  if (card) {
    const a = store.byId(card.aId), b = store.byId(card.bId);
    const c = h('div', { class: 'iq-card' });
    c.appendChild(h('div', { style: { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' } }, [
      h('div', { style: { fontSize: '9px', letterSpacing: '0.16em', textTransform: 'uppercase', color: '#16150F' } }, card.label),
      h('div', { style: { fontSize: '9px', letterSpacing: '0.12em', textTransform: 'uppercase', color: ac() } }, card.reason)
    ]));
    c.appendChild(h('div', { class: 'iq-pair' }, [a, b].map(it => h('div', { class: 'iq-pair-item' }, [thumb(it), h('div', { class: 'iq-pair-name' }, it ? it.name : '')]))));
    c.appendChild(h('div', { style: { marginTop: '14px', fontSize: '10.5px', color: '#6B665B' } }, ['IQ predicts: ', h('strong', { style: { color: '#16150F' } }, card.prediction)]));
    c.appendChild(h('div', { style: { marginTop: '12px', display: 'flex', gap: '8px' } }, [
      h('button', { class: 'btn btn-primary', style: { flex: 1, minHeight: '50px' }, onclick: () => store.answer(true) }, 'Love it'),
      h('button', { class: 'btn btn-outline', style: { flex: 1, minHeight: '50px' }, onclick: () => store.answer(false) }, 'Not for me')
    ]));
    c.appendChild(h('button', { class: 'btn btn-ghost btn-block', style: { marginTop: '8px', minHeight: '36px', fontSize: '10px' }, onclick: () => store.set({ iqCard: null, nonce: s.nonce + 1, lastVerdict: '' }) }, 'Show another pair'));
    if (s.lastVerdict) c.appendChild(h('div', { style: { marginTop: '12px', borderTop: '1px solid rgba(22,21,15,0.1)', paddingTop: '10px', fontSize: '11px', color: '#4B473E' } }, s.lastVerdict));
    wrap.appendChild(c);
  }

  const under = store.underLearned();
  if (under.length > 0) {
    const b = h('div', { style: { marginTop: '22px' } });
    b.appendChild(eyebrow('Blind spots'));
    b.appendChild(h('div', { style: { marginTop: '4px', fontSize: '11.5px', lineHeight: '1.6', color: '#6B665B' } }, under.length + ' of ' + PAIRS.length + ' combination types are unrated. Rating these teaches IQ more than another everyday pair.'));
    b.appendChild(h('div', { style: { marginTop: '10px', display: 'flex', flexWrap: 'wrap', gap: '6px' } },
      under.slice(0, 6).map(p => h('button', { class: 'blind-chip', onclick: () => store.set({ focusPair: p, iqCard: null }) }, store.pairLabel(p)))));
    wrap.appendChild(b);
  }

  const hist = h('div', { style: { marginTop: '24px' } });
  hist.appendChild(eyebrow('Rating history'));
  if (s.history.length === 0) {
    hist.appendChild(h('div', { style: { marginTop: '10px', fontSize: '11.5px', lineHeight: '1.6', color: '#6B665B' } }, 'Nothing rated yet. Each verdict teaches the engine which pairs to reach for when you pull an outfit.'));
  }
  s.history.slice(0, 8).forEach(hh => {
    const a = store.byId(hh.aId), b = store.byId(hh.bId);
    const mark = hh.love ? ac() : '#8A8579';
    hist.appendChild(h('div', { class: 'history-row' }, [
      h('div', { class: 'history-mark', style: { background: mark } }),
      h('div', { style: { flex: 1, minWidth: 0 } }, [
        h('div', { class: 'history-pair' }, (a ? a.name : '—') + ' + ' + (b ? b.name : '—')),
        h('div', { class: 'history-meta' }, hh.key + ' · IQ ' + (hh.correct ? 'right' : 'wrong') + ' · ' + new Date(hh.ts).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }))
      ]),
      h('div', { class: 'history-answer', style: { color: mark } }, hh.love ? 'Love' : 'Pass')
    ]));
  });
  wrap.appendChild(hist);
  return wrap;
}
function eventCard(e, today, fmt) {
  const days = Math.round((new Date(e.date + 'T00:00:00') - today) / 86400000);
  const uniq = Array.from(new Set(e.itemIds));
  const countdown = e.worn ? 'Worn' : (days < 0 ? Math.abs(days) + 'd ago' : (days === 0 ? 'Today' : 'In ' + days + 'd'));
  const badgeBg = e.worn ? '#16150F' : (days <= 3 ? ac() : 'rgba(22,21,15,0.08)');
  const badgeFg = (e.worn || days <= 3) ? '#F6F4EF' : '#4B473E';
  const card = h('div', { class: 'event-card' + (e.worn ? ' event-card-archived' : '') });
  card.appendChild(h('div', { class: 'event-head' }, [
    h('div', { style: { minWidth: 0 } }, [h('div', { class: 'event-name' }, e.name), h('div', { class: 'event-meta' }, fmt(e.date) + ' · ' + e.vibe)]),
    h('div', { class: 'event-badge', style: { background: badgeBg, color: badgeFg } }, countdown)
  ]));
  card.appendChild(h('div', { class: 'event-thumbs' }, uniq.slice(0, 6).map(id => thumb(store.byId(id)))));
  card.appendChild(h('div', { class: 'event-actions' }, [
    h('button', { class: 'btn', style: { flex: 1, minHeight: '44px', fontSize: '10.5px', letterSpacing: '0.14em', border: '1px solid rgba(22,21,15,0.16)', background: e.worn ? '#16150F' : 'transparent', color: e.worn ? '#F6F4EF' : '#16150F' }, onclick: () => store.eventWorn(e) }, [icon.iconCheck(), h('span', {}, e.worn ? 'Worn · Undo' : 'Mark this outfit worn')]),
    iconBtn(icon.iconEdit('#16150F'), () => store.editEvent(e), { lg: true, title: 'Edit' }),
    iconBtn(icon.iconTrash('#16150F'), () => store.removeEvent(e), { lg: true, title: 'Remove' })
  ]));
  return card;
}

function screenPlanned() {
  const s = store.state;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const fmt = d => new Date(d + 'T00:00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  const wrap = h('div', { class: 'screen-pad' });
  wrap.appendChild(eyebrow('Fashion calendar'));
  wrap.appendChild(h('div', { class: 'title-serif', style: { fontSize: '40px', marginTop: '6px' } }, 'Planned outfits'));
  wrap.appendChild(h('button', { class: 'btn btn-primary btn-block', style: { marginTop: '18px', letterSpacing: '0.18em' }, onclick: () => store.wizStart() }, 'Plan an outfit'));

  if (s.events.length === 0) {
    wrap.appendChild(emptyBox('No events planned.', 'Plan an outfit for a date and it will sit here with a countdown until you mark it worn.'));
    return wrap;
  }

  // marking an outfit worn moves it out of the upcoming list and into the
  // archive below — undo (the same button) brings it right back.
  const upcoming = s.events.filter(e => !e.worn);
  const archived = s.events.filter(e => e.worn).slice().reverse();

  if (upcoming.length === 0) {
    wrap.appendChild(emptyBox('Nothing upcoming.', 'Plan an outfit for a date and it will sit here until you mark it worn.'));
  } else {
    upcoming.forEach(e => wrap.appendChild(eventCard(e, today, fmt)));
  }

  if (archived.length > 0) {
    const archiveHead = h('div', { style: { marginTop: '28px', display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', borderBottom: '1px solid rgba(22,21,15,0.14)', paddingBottom: '8px' } });
    archiveHead.appendChild(eyebrow('Archive'));
    archiveHead.appendChild(h('div', { class: 'eyebrow' }, archived.length + ' worn'));
    wrap.appendChild(archiveHead);
    const archiveList = h('div', { style: { marginTop: '14px' } });
    archived.forEach(e => archiveList.appendChild(eventCard(e, today, fmt)));
    wrap.appendChild(archiveList);
  }
  return wrap;
}

function screenSettingsAll() {
  const s = store.state;
  const wrap = h('div', { class: 'screen-pad' });
  wrap.appendChild(eyebrow('Taxonomy & data'));
  wrap.appendChild(h('div', { class: 'title-serif', style: { fontSize: '40px', marginTop: '6px' } }, 'Settings'));

  // Personal style questionnaire. Each user creates their own local profile.
  const styleCard = h('div', { class: 'settings-card' });
  styleCard.appendChild(h('div', { class: 'settings-card-title' }, 'Personal style profile'));
  styleCard.appendChild(h('div', { style: { marginTop: '8px', fontSize: '11.5px', lineHeight: '1.6', color: '#6B665B' } },
    'Answer these questions to teach Fashion IQ how you like to dress. Your answers stay in this browser on this device. Nothing is pre-filled for you.'));
  const sp = s.personalStyleProfile || {};
  const profileFields = [
    ['body.heightInches', 'How tall are you? (inches)', 'e.g. 63', false],
    ['body.bustInches', 'What is your bust measurement? (inches)', 'Optional', false],
    ['body.waistInches', 'What is your waist measurement? (inches)', 'Optional', false],
    ['body.hipInches', 'What is your hip measurement? (inches)', 'Optional', false],
    ['body.fitGoals', 'What would you like your outfits to emphasise?', 'e.g. define waist, balance proportions, accentuate curves', true],
    ['fit.waistAndHipSilhouettes', 'How do you like clothes to fit at the waist and hips?', 'Describe preferred fits', true],
    ['fit.hipAndThighFits', 'How should bottoms fit around your hips and thighs?', 'e.g. skim, fitted, flowing', true],
    ['fit.preferredNecklines', 'Which necklines do you enjoy?', 'e.g. V-neck, scoop, square, wrap', true],
    ['fit.avoidedNecklines', 'Which necklines or cuts do you avoid?', 'Optional', true],
    ['fit.croppedTops', 'How do you feel about cropped tops?', 'Your preference', false],
    ['fit.bottomRise', 'Which bottom rises do you prefer?', 'e.g. mid-rise, high-rise', true],
    ['fit.dressSilhouettes', 'Which dress silhouettes do you enjoy?', 'e.g. wrap, fit-and-flare, bodycon', true],
    ['fit.exposureComfort', 'How comfortable are you showing midriff, back, shoulders, arms and legs?', 'Describe any boundaries', true],
    ['fit.bustSupport', 'What kind of bust support or room do you prefer?', 'Depends on garment, or describe', false],
    ['fabrics.preferred', 'Which fabrics do you enjoy wearing?', 'e.g. cotton, linen, silk', true],
    ['fabrics.avoid', 'Which fabrics or finishes do you dislike?', 'e.g. clingy, stiff, satin-like polyester', true],
    ['fabrics.construction', 'Do you prefer structured, soft, draped or a mix?', 'Describe what you like', false],
    ['fabrics.layering', 'How do you feel about layering?', 'Consider your climate', false],
    ['palette.colourSeason', 'Do you know your colour season?', 'Optional, e.g. Dark Autumn', false],
    ['palette.temperature', 'Do you prefer warm, cool or neutral colours?', 'Your preference', false],
    ['palette.preferredColours', 'Which colours do you love wearing?', 'List favourite colours', true],
    ['palette.dislikedColours', 'Which colours do you avoid?', 'List colours or shades', true],
    ['palette.styling', 'How do you like colours combined?', 'e.g. tonal, harmonious, colour blocking, neutrals', true],
    ['prints.preferred', 'What prints and patterns do you enjoy?', 'e.g. solids, delicate prints, florals', true],
    ['occasions.priorities', 'What occasions should Fashion IQ style for?', 'e.g. work, brunch, parties, ethnic wear, travel', true],
    ['occasions.daytimeEffort', 'How dressed up do you like to be for daytime occasions?', 'Your preference', false],
    ['occasions.dinnerDirection', 'What is your preferred direction for evening outfits?', 'e.g. elegant, relaxed, glamorous', false],
    ['occasions.partyDetails', 'Are there party details you enjoy or avoid?', 'e.g. shimmer, sequins, sheer fabrics', true],
    ['occasions.ethnicWear.mostWorn', 'Which Indian outfits do you wear most?', 'e.g. sarees, suits, kurtas, lehengas', true],
    ['occasions.ethnicWear.everyday', 'How do you prefer everyday ethnic styling?', 'e.g. contemporary, traditional, fusion', false],
    ['occasions.ethnicWear.formalOrSpecial', 'How do you prefer formal or special ethnic styling?', 'e.g. traditional, contemporary, fusion', false],
    ['occasions.travel', 'What matters most in travel outfits?', 'e.g. comfort, rewearing, versatility', true],
    ['accessories.jewelleryMetal', 'Which jewellery metals do you prefer?', 'e.g. gold, silver, rose gold, mixed', false],
    ['accessories.jewelleryStyle', 'What jewellery styles do you enjoy?', 'Depends on the outfit, or describe', false],
    ['accessories.beltsAndStylingDetails', 'Which accessories do you enjoy?', 'e.g. belts, scarves, hair accessories', true],
    ['accessories.footwear', 'Which footwear styles do you wear?', 'e.g. heels, flats, sneakers, boots', true],
    ['accessories.bags', 'Which bag styles do you use?', 'e.g. handbags, shoulder bags, totes', true],
    ['accessories.heelHeight', 'Do you have any heel-height or comfort limits?', 'Optional', false],
    ['stylingApproach.generationDirections', 'How adventurous should outfit suggestions be?', 'e.g. safe, experimental, bold, a mix', true],
    ['stylingApproach.wardrobeFirst', 'Should Fashion IQ prioritise clothes you already own?', 'Yes / no and any details', false],
    ['stylingApproach.discovery', 'Are you open to discovering unfamiliar combinations?', 'Describe how adventurous you want to be', false],
    ['stylingApproach.explanationDefault', 'How much explanation do you want with each outfit?', 'Brief reasoning by default, or describe', false],
    ['stylingApproach.seasonControl', 'Which seasonal styling options do you need?', 'e.g. summer, winter, all seasons', true],
    ['learning.ratingOptions', 'How would you like to give outfit feedback?', 'e.g. Loved it, Liked it, Not for me', true]
  ];
  function readStylePath(path) {
    return path.split('.').reduce((value, key) => value && value[key], sp);
  }
  profileFields.forEach(([path, question, placeholder, list]) => {
    const current = readStylePath(path);
    styleCard.appendChild(h('div', { class: 'sheet-field-label', style: { marginTop: '13px', lineHeight: '1.45' } }, question));
    styleCard.appendChild(textField({
      value: Array.isArray(current) ? current.join(', ') : (current == null ? '' : String(current)),
      placeholder,
      focusKey: 'style-profile-' + path,
      onInput: value => store.updateStyleProfile(path, list ? value.split(',').map(x => x.trim()).filter(Boolean) : (path.startsWith('body.') && path.endsWith('Inches') ? (value.trim() === '' ? null : Number(value)) : value))
    }));
  });
  styleCard.appendChild(h('div', { style: { marginTop: '14px', fontSize: '10.5px', lineHeight: '1.55', color: '#8A8579' } },
    sp.completedAt ? 'Your profile is saved locally. You can return and change any answer.' : 'You can skip questions you are unsure about. Your answers are saved locally as you go.'));
  styleCard.appendChild(h('button', { class: 'btn btn-primary btn-block', style: { marginTop: '14px' }, onclick: () => store.completeStyleProfile() }, sp.completedAt ? 'Save profile changes' : 'Save my style profile'));
  wrap.appendChild(styleCard);

  // categories
  const catCard = h('div', { class: 'settings-card' });
  catCard.appendChild(h('div', { class: 'settings-card-head' }, [
    h('div', { class: 'settings-card-title' }, 'Wardrobe categories'),
    h('button', { class: 'btn btn-ghost', style: { minHeight: '32px', padding: '0 4px', minWidth: 0, color: s.catEdit ? ac() : '#8A8579', fontSize: '9.5px', letterSpacing: '0.14em' }, onclick: () => store.set({ catEdit: !s.catEdit }) }, s.catEdit ? 'Done' : 'Edit')
  ]));
  if (!s.catEdit) {
    catCard.appendChild(h('div', { style: { marginTop: '10px', display: 'flex', flexWrap: 'wrap', gap: '5px' } },
      store.allCats().map(c => h('span', { class: 'removable-chip', style: { paddingRight: '11px' } }, c))));
  } else {
    const rows = h('div', { style: { marginTop: '10px', display: 'flex', flexDirection: 'column' } });
    store.allCats().forEach(c => {
      const n = s.items.filter(i => i.cat === c).length;
      rows.appendChild(h('div', { class: 'cat-row' }, [
        textField({ value: c, focusKey: 'cat-' + c, onInput: v => store.renameCat(c, v) }),
        h('div', { style: { flex: 'none', fontSize: '9px', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#8A8579', width: '58px', textAlign: 'right' } }, n + (n === 1 ? ' piece' : ' pieces')),
        iconBtn(icon.iconTrash('#16150F'), () => store.removeCat(c, n))
      ]));
    });
    rows.appendChild(h('div', { style: { marginTop: '9px', fontSize: '10.5px', lineHeight: '1.55', color: '#8A8579' } }, "Renaming a category moves every piece and subcategory with it. A category holding pieces can't be deleted."));
    catCard.appendChild(rows);
  }
  catCard.appendChild(h('div', { class: 'field-row' }, [
    textField({ value: s.newCat, placeholder: 'Swimwear, Co-ords…', focusKey: 'new-cat', onInput: v => store.mutate(st => { st.newCat = v; }), onEnter: addCat }),
    h('button', { class: 'btn btn-primary', onclick: addCat }, 'Add')
  ]));
  function addCat() { const v = store.state.newCat.trim(); if (!v) return; store.set({ customCats: store.state.customCats.concat([v]), subs: { ...store.state.subs, [v]: [] }, newCat: '' }); store.flash('Category added.'); }
  wrap.appendChild(catCard);

  // subcategories
  const subCard = h('div', { class: 'settings-card' });
  subCard.appendChild(h('div', { class: 'settings-card-title' }, 'Subcategories'));
  subCard.appendChild(h('div', { class: 'chip-row', style: { marginTop: '10px' } }, store.allCats().map(c => chip(c, s.settingsParent === c, () => store.set({ settingsParent: c }), 'chip-sm'))));
  subCard.appendChild(h('div', { style: { marginTop: '11px', display: 'flex', flexWrap: 'wrap', gap: '5px' } },
    (s.subs[s.settingsParent] || []).map((x, xi) => h('span', { class: 'removable-chip' }, [x, h('button', {
      onclick: () => {
        const parent = s.settingsParent;
        store.set({ subs: { ...store.state.subs, [parent]: store.state.subs[parent].filter(y => y !== x) } });
        store.flash(x + ' removed from ' + parent + '.', () => {
          const arr = (store.state.subs[parent] || []).slice(); arr.splice(Math.min(xi, arr.length), 0, x);
          store.set({ subs: { ...store.state.subs, [parent]: arr } });
        });
      }
    }, '×')]))));
  subCard.appendChild(h('div', { class: 'field-row' }, [
    textField({ value: s.newSub, placeholder: 'New subcategory under ' + s.settingsParent, focusKey: 'new-sub', onInput: v => store.mutate(st => { st.newSub = v; }), onEnter: addSub }),
    h('button', { class: 'btn btn-primary', onclick: addSub }, 'Add')
  ]));
  function addSub() { const v = store.state.newSub.trim(); if (!v) return; store.set({ subs: { ...store.state.subs, [store.state.settingsParent]: (store.state.subs[store.state.settingsParent] || []).concat([v]) }, newSub: '' }); }
  wrap.appendChild(subCard);

  // tags
  const tagCard = h('div', { class: 'settings-card' });
  tagCard.appendChild(h('div', { class: 'settings-card-title' }, 'Occasion & mood tags'));
  tagCard.appendChild(h('div', { style: { marginTop: '10px', display: 'flex', flexWrap: 'wrap', gap: '5px' } },
    s.tags.map((t, ti) => h('span', { class: 'removable-chip' }, [t, h('button', {
      onclick: () => {
        store.set({ tags: store.state.tags.filter(x => x !== t) });
        store.flash('Tag "' + t + '" removed.', () => { const arr = store.state.tags.slice(); arr.splice(Math.min(ti, arr.length), 0, t); store.set({ tags: arr }); });
      }
    }, '×')]))));
  tagCard.appendChild(h('div', { class: 'field-row' }, [
    textField({ value: s.newTag, placeholder: 'Temple, Brunch, Travel…', focusKey: 'new-tag', onInput: v => store.mutate(st => { st.newTag = v; }), onEnter: addTag }),
    h('button', { class: 'btn btn-primary', onclick: addTag }, 'Add')
  ]));
  function addTag() { const v = store.state.newTag.trim(); if (!v) return; store.set({ tags: store.state.tags.concat([v]), newTag: '' }); }
  wrap.appendChild(tagCard);

  // Claude API key — powers "Match an inspiration photo" on the Outfit screen
  const aiCard = h('div', { class: 'settings-card' });
  aiCard.appendChild(h('div', { class: 'settings-card-title' }, 'Claude fashion match'));
  aiCard.appendChild(h('div', { style: { marginTop: '10px', fontSize: '11px', lineHeight: '1.6', color: '#6B665B' } },
    'Powers visual outfit evaluation and inspiration matching with Claude Sonnet 5.5. Outfit photos are sent to Anthropic for analysis. Calls Claude directly from this browser using your own key. Included in exported backups so restoring one carries it over — keep that file as private as the key itself.'));
  aiCard.appendChild(h('div', { class: 'field-row' }, [
    textField({ type: 'password', value: s.claudeApiKey, placeholder: 'sk-ant-…', focusKey: 'claude-key', onInput: v => store.mutate(st => { st.claudeApiKey = v; }) }),
    h('button', { class: 'btn btn-primary', onclick: () => { store.set({ claudeApiKey: store.state.claudeApiKey }); store.flash('API key saved.'); } }, 'Save')
  ]));
  if (s.claudeApiKey) aiCard.appendChild(h('button', { class: 'btn btn-ghost', style: { marginTop: '6px', minHeight: '32px', padding: '0 4px', minWidth: 0, fontSize: '9.5px', letterSpacing: '0.12em' }, onclick: () => store.set({ claudeApiKey: '' }) }, 'Remove key'));
  aiCard.appendChild(h('div', { class: 'sheet-field-label', style: { marginTop: '14px' } }, 'Workspace ID (only if asked for one)'));
  aiCard.appendChild(h('div', { class: 'field-row', style: { marginTop: '7px' } }, [
    textField({ value: s.claudeWorkspaceId, placeholder: 'wrkspc_…', focusKey: 'claude-workspace', onInput: v => store.mutate(st => { st.claudeWorkspaceId = v; }) }),
    h('button', { class: 'btn btn-primary', onclick: () => { store.set({ claudeWorkspaceId: store.state.claudeWorkspaceId }); store.flash('Workspace ID saved.'); } }, 'Save')
  ]));
  aiCard.appendChild(h('div', { style: { marginTop: '10px', fontSize: '10.5px', lineHeight: '1.5', color: '#8A8579' } }, [
    'Get a key at ', h('a', { href: 'https://console.anthropic.com/settings/keys', target: '_blank', rel: 'noopener', style: { color: ac() } }, 'console.anthropic.com'),
    '. If Claude rejects requests asking for a workspace id, find it at ', h('a', { href: 'https://console.anthropic.com/settings/workspaces', target: '_blank', rel: 'noopener', style: { color: ac() } }, 'console.anthropic.com/settings/workspaces'), ' and paste it above. Each match costs a small amount on your Anthropic account — this app never bills you directly.'
  ]));
  wrap.appendChild(aiCard);

  // data
  // Backfill visual profiles for existing wardrobe photos.
  const profileCard = h('div', { class: 'settings-card' });
  const profilePending = s.items.filter(i => i.photoId && (
    !i.visualProfile || i.visualProfile.status !== 'ready' ||
    i.visualProfile.sourcePhotoId !== i.photoId
  )).length;
  profileCard.appendChild(h('div', { class: 'settings-card-title' }, 'Wardrobe visual profiles'));
  profileCard.appendChild(h('div', { style: { marginTop: '9px', fontSize: '11.5px', lineHeight: '1.6', color: '#6B665B' } },
    profilePending
      ? profilePending + ' photographed piece(s) still need visual analysis. Claude will analyse them one by one and preserve your existing corrections.'
      : 'All photographed pieces have up-to-date visual profiles.'));
  if (s.profileBackfill?.running) {
    profileCard.appendChild(h('div', { style: { marginTop: '10px', fontSize: '11px', color: ac() } },
      'Analysing ' + s.profileBackfill.done + ' of ' + s.profileBackfill.total + ' · ' + s.profileBackfill.failed + ' failed'));
  } else if (s.profileBackfill?.total) {
    profileCard.appendChild(h('div', { style: { marginTop: '8px', fontSize: '10.5px', color: '#8A8579' } },
      'Last run: ' + s.profileBackfill.done + ' analysed · ' + s.profileBackfill.failed + ' failed.'));
  }
  profileCard.appendChild(h('button', {
    class: 'btn btn-outline',
    style: { marginTop: '11px', width: '100%', minHeight: '44px', fontSize: '10px' },
    disabled: !!s.profileBackfill?.running || profilePending === 0 || !s.claudeApiKey,
    onclick: () => store.analyzeMissingVisualProfiles()
  }, s.profileBackfill?.running ? 'Analysing wardrobe…' : 'Analyse missing profiles (' + profilePending + ')'));
  wrap.appendChild(profileCard);

  const dataCard = h('div', { class: 'settings-card' });
  dataCard.appendChild(h('div', { class: 'settings-card-title' }, 'Wardrobe data'));
  dataCard.appendChild(h('div', { style: { marginTop: '10px', fontSize: '11.5px', lineHeight: '1.6', color: '#6B665B' } },
    s.items.length + ' pieces · ' + s.events.length + ' planned outfits · ' + s.history.length + ' IQ ratings · all stored on this device.'));
  dataCard.appendChild(h('div', { class: 'eyebrow', style: { marginTop: '12px' } }, 'Recently deleted'));
  if (s.deleted.length === 0) dataCard.appendChild(h('div', { style: { marginTop: '7px', fontSize: '11.5px', color: '#8A8579' } }, 'Empty.'));
  s.deleted.forEach(it => dataCard.appendChild(h('div', { class: 'deleted-row' }, [
    thumb(it, 'deleted-thumb'),
    h('div', { class: 'deleted-name' }, it.name),
    h('button', { class: 'btn btn-outline', style: { flex: 'none', minHeight: '36px', padding: '0 12px', fontSize: '9.5px', letterSpacing: '0.12em' }, onclick: () => store.restore(it) }, 'Restore')
  ])));
  dataCard.appendChild(h('div', { style: { marginTop: '14px', display: 'flex', gap: '6px' } }, [
    h('button', { class: 'btn btn-outline', style: { flex: 1, minHeight: '44px', fontSize: '10px' }, onclick: () => exportBackup() }, 'Export backup'),
    h('button', { class: 'btn btn-outline', style: { flex: 1, minHeight: '44px', fontSize: '10px' }, onclick: () => document.getElementById('backup-import').click() }, 'Import backup')
  ]));
  if (s.dataNote) dataCard.appendChild(h('div', { style: { marginTop: '10px', fontSize: '11px', color: ac() } }, s.dataNote));
  wrap.appendChild(dataCard);

  return wrap;
}

// Settings is a small section hub. Each control group gets its own page so
// users never have to scroll through unrelated settings.
function screenSettings() {
  const s = store.state;
  const all = screenSettingsAll();
  const nodes = Array.from(all.childNodes);
  const pages = {
    profile: { title: 'My Style Profile', index: 2, description: 'Build a personal styling profile in a few short steps. Your answers stay on this device.' },
    categories: { title: 'Wardrobe categories', index: 3, description: 'Rename, add or remove the main categories in your closet.' },
    subcategories: { title: 'Subcategories', index: 4, description: 'Organise each wardrobe category with its own subcategories.' },
    tags: { title: 'Occasion & mood tags', index: 5, description: 'Create tags you can use to describe when and how you wear each piece.' },
    claude: { title: 'Claude fashion match', index: 6, description: 'Connect your Anthropic API key for outfit matching and visual analysis.' },
    visual: { title: 'Wardrobe visual profiles', index: 7, description: 'Analyse photographed wardrobe pieces and review their visual details.' },
    data: { title: 'Data Backup', index: 8, description: 'Restore deleted pieces, export a backup or import an existing backup.' }
  };
  const requestedPage = s.settingsPage || 'home';
  const page = requestedPage === 'home' || Object.prototype.hasOwnProperty.call(pages, requestedPage) ? requestedPage : 'home';
  const wrap = h('div', { class: 'screen-pad settings-shell' });
  const head = h('div', { class: 'settings-page-head' });
  head.appendChild(eyebrow('The Closet · Settings'));
  head.appendChild(h('div', { class: 'title-serif', style: { fontSize: '38px', marginTop: '6px' } }, 'Settings'));
  if (page !== 'home') {
    const meta = pages[page];
    head.appendChild(h('button', { class: 'btn btn-ghost', style: { marginTop: '12px', minHeight: '34px', padding: '0 4px', minWidth: 0 }, onclick: () => store.set({ settingsPage: 'home' }) }, '← All settings'));
    head.appendChild(h('div', { class: 'settings-card-title', style: { marginTop: '14px' } }, meta.title));
    head.appendChild(h('div', { style: { marginTop: '5px', fontSize: '11.5px', lineHeight: '1.6', color: '#6B665B' } }, meta.description));
  } else {
    head.appendChild(h('div', { style: { marginTop: '6px', fontSize: '11.5px', lineHeight: '1.6', color: '#6B665B' } }, 'Choose a section to manage your profile and wardrobe.'));
  }
  wrap.appendChild(head);

  function settingLink(title, detail, key, nested) {
    return h('button', { class: 'settings-link', onclick: () => store.set({ settingsPage: key }) }, [
      h('div', { class: 'settings-link-copy' }, [
        h('div', { class: 'settings-link-title' }, title),
        h('div', { class: 'settings-link-detail' }, detail)
      ]),
      h('span', { class: 'settings-link-arrow' }, '↗')
    ]);
  }
  if (page === 'home') {
    const list = h('div', { class: 'settings-links' });
    list.appendChild(settingLink('My Style Profile', s.personalStyleProfile?.completedAt ? 'Your personal styling preferences are saved' : 'Create your personal styling profile', 'profile'));
    const wardrobe = h('div', { class: 'settings-group' }, [
      h('div', { class: 'settings-group-title' }, 'Wardrobe settings'),
      h('div', { class: 'settings-group-links' }, [
        settingLink('Wardrobe categories', store.allCats().length + ' main categories', 'categories'),
        settingLink('Subcategories', 'Organise items within each category', 'subcategories'),
        settingLink('Occasion & mood tags', s.tags.length + ' custom tags', 'tags')
      ])
    ]);
    list.appendChild(wardrobe);
    const claude = h('div', { class: 'settings-group' }, [
      h('div', { class: 'settings-group-title' }, 'Claude integration'),
      h('div', { class: 'settings-group-links' }, [
        settingLink('Claude fashion match', s.claudeApiKey ? 'API key saved on this device' : 'Connect your own Anthropic API key', 'claude'),
        settingLink('Wardrobe visual profiles', 'Analyse and review photographed items', 'visual')
      ])
    ]);
    list.appendChild(claude);
    list.appendChild(settingLink('Data Backup', 'Backups, restore and recently deleted items', 'data'));
    wrap.appendChild(list);
    return wrap;
  }

  const selected = nodes[pages[page].index];
  if (!selected) {
    wrap.appendChild(h('div', { class: 'settings-card' }, 'This settings page could not be opened. Return to All settings and choose a section.'));
    return wrap;
  }
  if (page === 'profile') {
    const profile = s.personalStyleProfile || {};
    const answers = profile;
    const fields = [{"path":"body.heightInches","question":"How tall are you? (inches)","placeholder":"e.g. 63","list":false},{"path":"body.bustInches","question":"What is your bust measurement? (inches)","placeholder":"Optional","list":false},{"path":"body.waistInches","question":"What is your waist measurement? (inches)","placeholder":"Optional","list":false},{"path":"body.hipInches","question":"What is your hip measurement? (inches)","placeholder":"Optional","list":false},{"path":"body.fitGoals","question":"What would you like your outfits to emphasise?","placeholder":"e.g. define waist, balance proportions, accentuate curves","list":true},{"path":"fit.waistAndHipSilhouettes","question":"How do you like clothes to fit at the waist and hips?","placeholder":"Describe preferred fits","list":true},{"path":"fit.hipAndThighFits","question":"How should bottoms fit around your hips and thighs?","placeholder":"e.g. skim, fitted, flowing","list":true},{"path":"fit.preferredNecklines","question":"Which necklines do you enjoy?","placeholder":"e.g. V-neck, scoop, square, wrap","list":true},{"path":"fit.avoidedNecklines","question":"Which necklines or cuts do you avoid?","placeholder":"Optional","list":true},{"path":"fit.croppedTops","question":"How do you feel about cropped tops?","placeholder":"Your preference","list":false},{"path":"fit.bottomRise","question":"Which bottom rises do you prefer?","placeholder":"e.g. mid-rise, high-rise","list":true},{"path":"fit.dressSilhouettes","question":"Which dress silhouettes do you enjoy?","placeholder":"e.g. wrap, fit-and-flare, bodycon","list":true},{"path":"fit.exposureComfort","question":"How comfortable are you showing midriff, back, shoulders, arms and legs?","placeholder":"Describe any boundaries","list":true},{"path":"fit.bustSupport","question":"What kind of bust support or room do you prefer?","placeholder":"Depends on garment, or describe","list":false},{"path":"fabrics.preferred","question":"Which fabrics do you enjoy wearing?","placeholder":"e.g. cotton, linen, silk","list":true},{"path":"fabrics.avoid","question":"Which fabrics or finishes do you dislike?","placeholder":"e.g. clingy, stiff, satin-like polyester","list":true},{"path":"fabrics.construction","question":"Do you prefer structured, soft, draped or a mix?","placeholder":"Describe what you like","list":false},{"path":"fabrics.layering","question":"How do you feel about layering?","placeholder":"Consider your climate","list":false},{"path":"palette.colourSeason","question":"Do you know your colour season?","placeholder":"Optional, e.g. Dark Autumn","list":false},{"path":"palette.temperature","question":"Do you prefer warm, cool or neutral colours?","placeholder":"Your preference","list":false},{"path":"palette.preferredColours","question":"Which colours do you love wearing?","placeholder":"List favourite colours","list":true},{"path":"palette.dislikedColours","question":"Which colours do you avoid?","placeholder":"List colours or shades","list":true},{"path":"palette.styling","question":"How do you like colours combined?","placeholder":"e.g. tonal, harmonious, colour blocking, neutrals","list":true},{"path":"prints.preferred","question":"What prints and patterns do you enjoy?","placeholder":"e.g. solids, delicate prints, florals","list":true},{"path":"occasions.priorities","question":"What occasions should Fashion IQ style for?","placeholder":"e.g. work, brunch, parties, ethnic wear, travel","list":true},{"path":"occasions.daytimeEffort","question":"How dressed up do you like to be for daytime occasions?","placeholder":"Your preference","list":false},{"path":"occasions.dinnerDirection","question":"What is your preferred direction for evening outfits?","placeholder":"e.g. elegant, relaxed, glamorous","list":false},{"path":"occasions.partyDetails","question":"Are there party details you enjoy or avoid?","placeholder":"e.g. shimmer, sequins, sheer fabrics","list":true},{"path":"occasions.ethnicWear.mostWorn","question":"Which Indian outfits do you wear most?","placeholder":"e.g. sarees, suits, kurtas, lehengas","list":true},{"path":"occasions.ethnicWear.everyday","question":"How do you prefer everyday ethnic styling?","placeholder":"e.g. contemporary, traditional, fusion","list":false},{"path":"occasions.ethnicWear.formalOrSpecial","question":"How do you prefer formal or special ethnic styling?","placeholder":"e.g. traditional, contemporary, fusion","list":false},{"path":"occasions.travel","question":"What matters most in travel outfits?","placeholder":"e.g. comfort, rewearing, versatility","list":true},{"path":"accessories.jewelleryMetal","question":"Which jewellery metals do you prefer?","placeholder":"e.g. gold, silver, rose gold, mixed","list":false},{"path":"accessories.jewelleryStyle","question":"What jewellery styles do you enjoy?","placeholder":"Depends on the outfit, or describe","list":false},{"path":"accessories.beltsAndStylingDetails","question":"Which accessories do you enjoy?","placeholder":"e.g. belts, scarves, hair accessories","list":true},{"path":"accessories.footwear","question":"Which footwear styles do you wear?","placeholder":"e.g. heels, flats, sneakers, boots","list":true},{"path":"accessories.bags","question":"Which bag styles do you use?","placeholder":"e.g. handbags, shoulder bags, totes","list":true},{"path":"accessories.heelHeight","question":"Do you have any heel-height or comfort limits?","placeholder":"Optional","list":false},{"path":"stylingApproach.generationDirections","question":"How adventurous should outfit suggestions be?","placeholder":"e.g. safe, experimental, bold, a mix","list":true},{"path":"stylingApproach.wardrobeFirst","question":"Should Fashion IQ prioritise clothes you already own?","placeholder":"Yes / no and any details","list":false},{"path":"stylingApproach.discovery","question":"Are you open to discovering unfamiliar combinations?","placeholder":"Describe how adventurous you want to be","list":false},{"path":"stylingApproach.explanationDefault","question":"How much explanation do you want with each outfit?","placeholder":"Brief reasoning by default, or describe","list":false},{"path":"stylingApproach.seasonControl","question":"Which seasonal styling options do you need?","placeholder":"e.g. summer, winter, all seasons","list":true},{"path":"learning.ratingOptions","question":"How would you like to give outfit feedback?","placeholder":"e.g. Loved it, Liked it, Not for me","list":true}];
    const chapters = [
      { title: 'Your proportions', note: 'Optional measurements and the fit you want from your clothes.', range: [0, 5] },
      { title: 'Fit & silhouettes', note: 'Tell Fashion IQ what feels good and what you prefer to avoid.', range: [5, 14] },
      { title: 'Fabrics & colours', note: 'Your preferred materials, colour direction and prints.', range: [14, 24] },
      { title: 'Occasions & outfits', note: 'The settings and kinds of outfits you want help with.', range: [24, 32] },
      { title: 'Accessories', note: 'Jewellery, footwear, bags and finishing touches.', range: [32, 38] },
      { title: 'Your styling approach', note: 'How adventurous Fashion IQ should be and how it should learn.', range: [38, 44] }
    ];
    const step = Math.max(0, Math.min(chapters.length - 1, Number(s.settingsProfileStep) || 0));
    const chapter = chapters[step];
    function readPath(path) {
      return path.split('.').reduce((value, key) => value && value[key], answers);
    }
    const card = h('div', { class: 'settings-card profile-form-card' });
    card.appendChild(h('div', { class: 'profile-progress' }, [
      h('div', { class: 'profile-progress-label' }, 'STEP ' + (step + 1) + ' OF ' + chapters.length),
      h('div', { class: 'profile-progress-track' }, h('div', { class: 'profile-progress-fill', style: { width: ((step + 1) / chapters.length * 100) + '%' } }))
    ]));
    card.appendChild(h('div', { class: 'profile-chapter-title' }, chapter.title));
    card.appendChild(h('div', { class: 'profile-chapter-note' }, chapter.note));
    const chapterFields = fields.slice(chapter.range[0], chapter.range[1]);
    function saveHeight(ft, inch) {
      store.updateStyleProfile('body.heightInches', ft * 12 + inch);
    }
    function wheelSelect(label, values, selected, onChange) {
      const column = h('label', { class: 'profile-wheel-column' });
      column.appendChild(h('span', { class: 'profile-wheel-label' }, label));
      const select = h('select', { class: 'profile-wheel', size: 5, 'aria-label': label });
      values.forEach(value => select.appendChild(h('option', { value: String(value), selected: Number(value) === Number(selected) }, String(value))));
      select.value = String(selected);
      select.addEventListener('change', () => onChange(Number(select.value)));
      column.appendChild(select);
      return column;
    }
    function ruler(label, path, min, max, unit, stepSize, formatValue) {
      const value = readPath(path);
      const current = Number.isFinite(Number(value)) && value !== null && value !== '' ? Number(value) : min;
      const group = h('div', { class: 'profile-ruler-group' });
      group.appendChild(h('div', { class: 'sheet-field-label' }, label));
      const readout = h('div', { class: 'profile-ruler-readout' }, [
        h('strong', {}, formatValue ? formatValue(current) : String(current)),
        h('span', {}, unit)
      ]);
      group.appendChild(readout);
      const input = h('input', { class: 'profile-ruler', type: 'range', min: String(min), max: String(max), step: String(stepSize || 1), value: String(current), 'aria-label': label });
      input.addEventListener('input', () => {
        readout.querySelector('strong').textContent = formatValue ? formatValue(Number(input.value)) : input.value;
        store.updateStyleProfile(path, Number(input.value));
      });
      group.appendChild(input);
      const ticks = h('div', { class: 'profile-ruler-ticks' });
      for (let i = 0; i < 11; i++) ticks.appendChild(h('span', { class: i % 5 === 0 ? 'major' : '' }));
      group.appendChild(ticks);
      group.appendChild(h('div', { class: 'profile-ruler-range' }, [String(min) + ' ' + unit, String(max) + ' ' + unit]));
      return group;
    }
    if (step === 0) {
      const heightInches = Number(readPath('body.heightInches')) || 63;
      const height = h('div', { class: 'profile-question' });
      height.appendChild(h('div', { class: 'sheet-field-label' }, 'How tall are you?'));
      height.appendChild(ruler('Height', 'body.heightInches', 48, 84, 'in', 1, value => Math.floor(value / 12) + ' ft ' + (value % 12) + ' in'));
      height.appendChild(h('div', { class: 'profile-measurement-hint' }, 'Slide to set your height. The value is saved in feet and inches.'));
      card.appendChild(height);
      card.appendChild(ruler('Weight', 'body.weightKg', 30, 200, 'kg', 1));
      [
        { label: 'Bust measurement', path: 'body.bustInches', min: 20, max: 70, unit: 'in' },
        { label: 'Waist measurement', path: 'body.waistInches', min: 20, max: 70, unit: 'in' },
        { label: 'Hip measurement', path: 'body.hipInches', min: 20, max: 80, unit: 'in' }
      ].forEach(item => {
        const current = readPath(item.path);
        const group = h('div', { class: 'profile-optional-measurement' });
        const label = h('div', { class: 'sheet-field-label' }, item.label);
        group.appendChild(label);
        if (current == null || current === '') {
          const prompt = h('div', { class: 'profile-measurement-empty' }, 'Not added');
          const add = h('button', { class: 'profile-optional-toggle', type: 'button', onclick: () => {
            group.replaceChild(ruler(item.label, item.path, item.min, item.max, item.unit, 1), prompt);
            add.textContent = 'Clear measurement';
            add.onclick = () => { store.updateStyleProfile(item.path, null); };
          } }, '＋ Add measurement');
          group.appendChild(prompt);
          group.appendChild(add);
        } else {
          group.appendChild(ruler(item.label, item.path, item.min, item.max, item.unit, 1));
          group.appendChild(h('button', { class: 'profile-optional-toggle', type: 'button', onclick: () => store.updateStyleProfile(item.path, null) }, 'Clear measurement'));
        }
        card.appendChild(group);
      });
      const goalField = chapterFields.find(field => field.path === 'body.fitGoals');
      const choices = ['Define my waist', 'Balance my proportions', 'Accentuate my curves', 'Create a taller look', 'Give my bust more room', 'Add shape or structure', 'Create a relaxed silhouette', 'Draw attention to my shoulders', 'Highlight my legs'];
      const selectedGoals = Array.isArray(readPath('body.fitGoals')) ? readPath('body.fitGoals') : [];
      const multi = h('div', { class: 'profile-question profile-multiselect' });
      multi.appendChild(h('div', { class: 'sheet-field-label' }, goalField.question));
      multi.appendChild(h('div', { class: 'profile-choice-grid' }, choices.map(choice => h('button', {
        class: 'profile-choice' + (selectedGoals.includes(choice) ? ' active' : ''),
        type: 'button',
        'aria-pressed': selectedGoals.includes(choice) ? 'true' : 'false',
        onclick: () => {
          const currentGoals = Array.isArray(store.state.personalStyleProfile?.body?.fitGoals) ? store.state.personalStyleProfile.body.fitGoals : [];
          const next = currentGoals.includes(choice) ? currentGoals.filter(x => x !== choice) : currentGoals.concat(choice);
          const button = multi.querySelectorAll('.profile-choice')[choices.indexOf(choice)];
          const isSelected = next.includes(choice);
          button.classList.toggle('active', isSelected);
          button.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
          store.updateStyleProfile('body.fitGoals', next);
        }
      }, choice))));
      card.appendChild(multi);
    } else {
      chapterFields.forEach(field => {
        const value = readPath(field.path);
        card.appendChild(h('div', { class: 'profile-question' }, [
          h('div', { class: 'sheet-field-label', style: { lineHeight: '1.45' } }, field.question),
          textField({
            value: Array.isArray(value) ? value.join(', ') : (value == null ? '' : String(value)),
            placeholder: field.placeholder,
            focusKey: 'style-profile-' + field.path,
            onInput: next => store.updateStyleProfile(field.path, field.list ? next.split(',').map(x => x.trim()).filter(Boolean) : (field.path.startsWith('body.') && field.path.endsWith('Inches') ? (next.trim() === '' ? null : Number(next)) : next))
          })
        ]));
      });
    }
    card.appendChild(h('div', { class: 'profile-step-controls' }, [
      h('button', { class: 'btn btn-outline', onclick: () => store.set({ settingsPage: 'home', settingsProfileStep: 0 }) }, 'Exit'),
      h('button', { class: 'btn btn-outline', disabled: step === 0, onclick: () => store.set({ settingsProfileStep: step - 1 }) }, 'Back'),
      step < chapters.length - 1
        ? h('button', { class: 'btn btn-primary', onclick: () => store.set({ settingsProfileStep: step + 1 }) }, 'Continue')
        : h('button', { class: 'btn btn-primary', onclick: () => { store.completeStyleProfile(); store.set({ settingsPage: 'home', settingsProfileStep: 0 }); } }, profile.completedAt ? 'Save profile' : 'Finish')
    ]));
    card.appendChild(h('div', { class: 'profile-local-note' }, profile.completedAt ? 'Your answers are saved on this device as you edit them.' : 'You can skip any question. Your answers save on this device as you go.'));
    wrap.appendChild(card);
    return wrap;
  }
  wrap.appendChild(selected);
  return wrap;
}

// ── sheet (add/edit piece) ───────────────────────────────────────────
function renderSheet() {
  const s = store.state;
  if (!s.sheet) return null;
  const sh = s.sheet;
  const overlay = h('div', { class: 'sheet-overlay' });
  overlay.appendChild(h('div', { class: 'sheet-scrim', onclick: () => store.closeSheet() }));
  const sheet = h('div', { class: 'sheet' });
  sheet.appendChild(h('div', { class: 'sheet-head' }, [
    h('div', { class: 'sheet-title' }, sh.id ? 'Edit piece' : 'Add a piece'),
    h('button', { class: 'btn btn-ghost', style: { minHeight: '36px', padding: '0 6px', minWidth: 0, fontSize: '10px', letterSpacing: '0.14em' }, onclick: () => store.closeSheet() }, 'Close')
  ]));

  const photoRow = h('div', { class: 'photo-row' });
  const previewItem = { cat: sh.cat, sub: sh.sub, jtype: sh.jtype, photoId: sh.photoId };
  let thumbEl;
  if (sh.photoPreviewUrl) {
    thumbEl = h('div', { class: 'thumb', style: { width: '96px', flex: 'none', aspectRatio: '3/4', border: '1px solid rgba(22,21,15,0.14)' } }, h('img', { src: sh.photoPreviewUrl, alt: '' }));
  } else {
    thumbEl = thumb(previewItem);
    thumbEl.style.width = '96px'; thumbEl.style.flex = 'none'; thumbEl.style.border = '1px solid rgba(22,21,15,0.14)';
  }
  photoRow.appendChild(thumbEl);
  photoRow.appendChild(h('div', { class: 'photo-actions' }, [
    h('button', { class: 'btn btn-outline', onclick: () => document.getElementById('photo-choose').click() }, 'Choose photo'),
    h('button', { class: 'btn btn-outline', onclick: () => document.getElementById('photo-capture').click() }, 'Take photo'),
    h('div', { class: 'photo-hint' }, 'Stored locally on this device.')
  ]));
  sheet.appendChild(photoRow);

  sheet.appendChild(h('div', { class: 'sheet-field-label' }, 'Item name'));
  sheet.appendChild(textField({ value: sh.name, placeholder: 'Ivory Kanjivaram', focusKey: 'sheet-name', onInput: v => store.mutate(st => { st.sheet.name = v; }) }));

  sheet.appendChild(h('div', { class: 'sheet-field-label' }, 'Category'));
  sheet.appendChild(h('div', { class: 'sheet-chip-row' }, store.allCats().map(c => h('button', { class: 'sheet-chip' + (sh.cat === c ? ' active' : ''), onclick: () => store.setOverlay({ sheet: { ...store.state.sheet, cat: c, sub: null, jtype: null } }) }, c))));

  const sheetSubList = sh.cat === 'Jewellery' ? JTYPES : (s.subs[sh.cat] || []);
  if (sh.cat !== 'Jewellery' && sheetSubList.length) {
    sheet.appendChild(h('div', { class: 'sheet-field-label' }, 'Subcategory'));
    sheet.appendChild(h('div', { class: 'sheet-chip-row' }, sheetSubList.map(x => h('button', { class: 'sheet-chip' + (sh.sub === x ? ' active' : ''), onclick: () => store.setOverlay({ sheet: { ...store.state.sheet, sub: store.state.sheet.sub === x ? null : x } }) }, x))));
  }
  if (sh.cat === 'Jewellery') {
    sheet.appendChild(h('div', { class: 'sheet-field-label' }, 'Jewellery type'));
    sheet.appendChild(h('div', { class: 'sheet-chip-row' }, JTYPES.map(x => h('button', { class: 'sheet-chip' + (sh.jtype === x ? ' active' : ''), onclick: () => store.setOverlay({ sheet: { ...store.state.sheet, jtype: store.state.sheet.jtype === x ? null : x } }) }, x))));
  }

  sheet.appendChild(h('div', { class: 'sheet-field-label' }, 'Mood & occasion'));
  sheet.appendChild(h('div', { class: 'sheet-chip-row' }, BASE_MOODS.concat(s.tags).map(m => {
    const has = sh.moods.includes(m);
    return h('button', { class: 'sheet-chip' + (has ? ' active' : ''), onclick: () => { const cur = store.state.sheet; const nowHas = cur.moods.includes(m); store.setOverlay({ sheet: { ...cur, moods: nowHas ? cur.moods.filter(x => x !== m) : cur.moods.concat([m]) } }); } }, m);
  })));

  if (sh.id && sh.visualProfile) {
    const vp = sh.visualProfile;
    const ai = vp.attributes || {};
    const effective = key => (vp.overrides && Object.prototype.hasOwnProperty.call(vp.overrides, key)) ? vp.overrides[key] : ai[key];
    const profile = h('div', { style: { marginTop: '22px', paddingTop: '18px', borderTop: '1px solid rgba(22,21,15,0.14)' } });
    profile.appendChild(h('div', { class: 'sheet-field-label' }, 'AI visual profile'));
    const statusText = vp.status === 'analyzing' ? 'Analysing photo…' : vp.status === 'ready' ? 'Profile ready · You can edit any field' : vp.status === 'failed' ? 'Analysis could not be completed' : 'Waiting for analysis';
    profile.appendChild(h('div', { style: { fontSize: '11px', color: '#6B665B', lineHeight: '1.6', marginBottom: '12px' } }, statusText + (vp.note ? ' ' + vp.note : '')));
    const fields = [
      ['garmentType','Item type',false],['subtype','Subtype',false],
      ['primaryColors','Main colours',true],['secondaryColors','Secondary colours',true],
      ['pattern','Pattern',false],['print','Print',false],['texture','Texture',false],
      ['fabricAppearance','Fabric appearance',false],['fit','Fit',false],
      ['silhouette','Silhouette',false],['shape','Shape',false],
      ['formality','Formality',false],['occasions','Likely occasions',true],
      ['styleTraits','Style character',true],['visualNotes','Visual notes',false],['uncertain','Uncertain details',true]
    ];
    if (vp.status === 'ready' || vp.status === 'failed') {
      fields.forEach(([key,label,isList]) => {
        const value = effective(key);
        profile.appendChild(h('div', { class: 'sheet-field-label', style: { marginTop: '10px' } }, label));
        profile.appendChild(textField({
          value: Array.isArray(value) ? value.join(', ') : (value || ''),
          placeholder: 'Not identified',
          focusKey: 'visual-profile-' + key,
          onInput: v => store.updateVisualProfile(key, isList ? v.split(',').map(x => x.trim()).filter(Boolean) : v)
        }));
      });
    }
    if (vp.status === 'failed' || vp.status === 'pending') {
      profile.appendChild(h('button', { class: 'btn btn-outline btn-block', style: { marginTop: '12px' }, onclick: () => store.analyzeItemVisual(sh.id) }, 'Analyse photo'));
    }
    sheet.appendChild(profile);
  }

  sheet.appendChild(h('button', { class: 'btn btn-primary btn-block', style: { marginTop: '20px', letterSpacing: '0.18em' }, onclick: () => sh.saved ? store.closeSheet() : store.saveSheet() }, sh.saved ? 'Done' : (sh.id ? 'Save changes' : 'Save to closet')));

  overlay.appendChild(sheet);
  return overlay;
}

// ── wizard ────────────────────────────────────────────────────────────
function renderWizard() {
  const s = store.state;
  const w = s.wiz;
  if (!w) return null;
  const steps = store.wizSteps(w);
  const curStep = steps[w.step];
  const overlay = h('div', { class: 'wizard' });
  const inner = h('div', { class: 'wizard-inner' });

  const head = h('div', { class: 'wiz-head' });
  head.appendChild(h('div', { class: 'wiz-head-row' }, [
    h('div', { class: 'eyebrow' }, 'Step ' + (w.step + 1) + ' of ' + steps.length),
    h('button', { class: 'btn btn-ghost', style: { minHeight: '36px', padding: '0 6px', minWidth: 0, fontSize: '10px', letterSpacing: '0.14em' }, onclick: () => store.setOverlay({ wiz: null }) }, 'Close')
  ]));
  head.appendChild(h('div', { class: 'wiz-title' }, curStep.t));
  head.appendChild(h('div', { class: 'wiz-dots' }, steps.map((x, i) => h('div', { class: 'wiz-dot' + (i <= w.step ? ' active' : '') }))));
  inner.appendChild(head);

  const body = h('div', { class: 'wiz-body' });
  const isJewelleryStep = curStep.k.indexOf('jewellery:') === 0;
  if (['base', 'blouse', 'bottoms', 'layering', 'footwear'].includes(curStep.k) || isJewelleryStep) {
    let list = [];
    if (curStep.k === 'base') list = s.items.filter(i => BASE_CATS.includes(i.cat) && (!w.vibe || i.moods.includes(w.vibe)));
    if (curStep.k === 'blouse') list = s.items.filter(i => i.cat === 'Blouse');
    if (curStep.k === 'bottoms') list = s.items.filter(i => i.cat === 'Bottoms');
    if (curStep.k === 'layering') list = s.items.filter(i => i.cat === 'Layering' || i.cat === 'Outerwear');
    if (curStep.k === 'footwear') list = s.items.filter(i => i.cat === 'Footwear');
    if (isJewelleryStep) { const jt = curStep.k.slice('jewellery:'.length); list = s.items.filter(i => i.cat === 'Jewellery' && i.jtype === jt); }
    const selectedId = ({ base: w.baseId, blouse: w.blouseId, bottoms: w.bottomsId, layering: w.layerId, footwear: w.shoeId })[curStep.k];
    if (list.length === 0) {
      body.appendChild(h('div', { style: { fontSize: '12px', lineHeight: '1.6', color: '#6B665B' } }, 'Nothing in the wardrobe fits this step yet. Skip it, or add a piece from the Closet first.'));
    } else {
      const grid = h('div', { class: 'wiz-grid' });
      list.forEach(it => {
        const isSel = isJewelleryStep ? w.jewelIds.includes(it.id) : selectedId === it.id;
        const opt = h('button', { class: 'wiz-option' + (isSel ? ' selected' : ''), onclick: () => store.wizSelect(curStep.k, it.id) });
        opt.appendChild(thumb(it));
        opt.appendChild(h('div', { class: 'wiz-option-body' }, [h('div', { class: 'wiz-option-name' }, it.name), h('div', { class: 'wiz-option-meta' }, it.sub || it.jtype || it.cat)]));
        grid.appendChild(opt);
      });
      body.appendChild(grid);
    }
  } else if (curStep.k === 'vibe') {
    const list = h('div', { class: 'wiz-vibe-list' });
    BASE_MOODS.concat(s.tags).forEach(v => {
      const sel = w.vibe === v;
      const note = v === 'Ethnic' ? 'Sarees, lehengas, kurta sets' : (v === 'Work' ? 'Suits and separates' : (v === 'Dressy' ? 'Evening and occasion' : 'Everyday'));
      list.appendChild(h('button', { class: 'wiz-vibe' + (sel ? ' selected' : ''), onclick: () => { store.setOverlay({ wiz: { ...store.state.wiz, vibe: v } }); store.wizNextSoft(); } }, [
        h('div', {}, [h('div', { class: 'wiz-vibe-label' }, v), h('div', { class: 'wiz-vibe-note' }, note)]),
        h('div', { style: { fontSize: '9px', letterSpacing: '0.12em', textTransform: 'uppercase', color: ac() } }, sel ? 'Chosen' : '')
      ]));
    });
    body.appendChild(list);
  } else if (curStep.k === 'details') {
    body.appendChild(h('div', { class: 'sheet-field-label' }, 'Event name'));
    body.appendChild(textField({ value: w.name, placeholder: "Anjali's mehndi", focusKey: 'wiz-name', onInput: v => store.mutate(st => { st.wiz.name = v; }) }));
    body.appendChild(h('div', { class: 'sheet-field-label' }, 'Date'));
    body.appendChild(textField({ type: 'date', value: w.date, focusKey: 'wiz-date', onInput: v => store.setOverlay({ wiz: { ...store.state.wiz, date: v } }) }));
  } else if (curStep.k === 'review') {
    const fmt = d => new Date(d + 'T00:00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
    body.appendChild(h('div', { class: 'wiz-review-name' }, w.name.trim() || 'Untitled event'));
    body.appendChild(h('div', { class: 'wiz-review-meta' }, fmt(w.date) + ' · ' + (w.vibe || '—')));
    const roles = [['Base', w.baseId], ['Blouse', w.blouseId], ['Bottoms', w.bottomsId], ['Layer', w.layerId], ['Footwear', w.shoeId]].concat(w.jewelIds.map(id => { const it = store.byId(id); return [it && it.jtype ? it.jtype : 'Jewellery', id]; }));
    const list = h('div', { style: { marginTop: '14px', display: 'flex', flexDirection: 'column' } });
    roles.filter(r => r[1]).forEach(r => {
      const it = store.byId(r[1]);
      list.appendChild(h('div', { class: 'wiz-review-row' }, [thumb(it), h('div', { style: { flex: 1, minWidth: 0 } }, [h('div', { style: { fontSize: '8.5px', letterSpacing: '0.14em', textTransform: 'uppercase', color: '#8A8579' } }, r[0]), h('div', { style: { fontFamily: "'Instrument Serif',Georgia,serif", fontSize: '17px', color: '#16150F', marginTop: '2px' } }, it ? it.name : '')])]));
    });
    body.appendChild(list);
    body.appendChild(h('div', { style: { marginTop: '12px', fontSize: '11px', lineHeight: '1.6', color: '#6B665B' } }, 'Each unique piece appears once. Marking this worn increments every piece exactly one time.'));
  }
  inner.appendChild(body);

  const nextLabel = curStep.k === 'review' ? (w.editId ? 'Save changes' : 'Save planned outfit') : 'Continue';
  inner.appendChild(h('div', { class: 'wiz-foot' }, [
    h('button', { class: 'btn btn-outline', style: { flex: 'none', minHeight: '50px', padding: '0 18px' }, onclick: () => store.wizBack() }, 'Back'),
    h('button', { class: 'btn btn-primary', style: { flex: 1, minHeight: '50px' }, onclick: () => store.wizNext() }, nextLabel)
  ]));

  overlay.appendChild(inner);
  return overlay;
}

// ── inspiration match (upload a look, Claude finds the closest pieces you own) ──
function renderInspo() {
  const s = store.state;
  const insp = s.inspo;
  if (!insp) return null;
  const overlay = h('div', { class: 'wizard' });
  const inner = h('div', { class: 'wizard-inner' });

  const head = h('div', { class: 'wiz-head' });
  head.appendChild(h('div', { class: 'wiz-head-row' }, [
    h('div', { class: 'eyebrow' }, 'Inspiration match'),
    h('button', { class: 'btn btn-ghost', style: { minHeight: '36px', padding: '0 6px', minWidth: 0, fontSize: '10px', letterSpacing: '0.14em' }, onclick: () => store.closeInspo() }, 'Close')
  ]));
  head.appendChild(h('div', { class: 'wiz-title' }, {
    upload: 'Upload a look you like', analyzing: 'Reading the photo…',
    results: 'Closest pieces in your closet', error: 'Something went wrong'
  }[insp.step]));
  inner.appendChild(head);

  const body = h('div', { class: 'wiz-body' });

  if (insp.step === 'upload') {
    if (insp.photoPreviewUrl) {
      body.appendChild(h('div', { class: 'thumb', style: { width: '100%', aspectRatio: '3/4', border: '1px solid rgba(22,21,15,0.14)' } }, h('img', { src: insp.photoPreviewUrl, alt: '' })));
    } else {
      body.appendChild(h('div', { style: { fontSize: '12px', lineHeight: '1.6', color: '#6B665B' } },
        'Upload a photo of an outfit you like — from anywhere, not just your own wardrobe. Claude compares it against pieces you actually own and pulls the closest match for each part of the look.'));
    }
    const actions = h('div', { class: 'photo-actions', style: { marginTop: '14px' } });
    actions.appendChild(h('button', { class: 'btn btn-outline', onclick: () => document.getElementById('inspo-choose').click() }, 'Choose photo'));
    actions.appendChild(h('button', { class: 'btn btn-outline', onclick: () => document.getElementById('inspo-capture').click() }, 'Take photo'));
    body.appendChild(actions);
    if (!(s.claudeApiKey || '').trim()) {
      body.appendChild(h('div', { style: { marginTop: '14px', fontSize: '11px', lineHeight: '1.6', color: ac() } }, 'Add a Claude API key in Settings before matching — this feature calls Claude directly from your browser.'));
    }
  } else if (insp.step === 'analyzing') {
    body.appendChild(h('div', { style: { fontSize: '12px', lineHeight: '1.6', color: '#6B665B' } }, 'Comparing this look against your wardrobe — this can take up to half a minute.'));
  } else if (insp.step === 'error') {
    body.appendChild(h('div', { style: { fontSize: '12px', lineHeight: '1.6', color: '#6B665B' } }, insp.error));
    if (insp.error.indexOf('Settings') !== -1) {
      body.appendChild(h('button', { class: 'btn btn-outline', style: { marginTop: '12px', minHeight: '42px' }, onclick: () => store.set({ inspo: null, screen: 'settings' }) }, 'Open Settings'));
    }
  } else if (insp.step === 'results') {
    if (insp.summary) body.appendChild(h('div', { style: { fontSize: '12px', lineHeight: '1.6', color: '#6B665B', marginBottom: '14px' } }, insp.summary));
    if (!insp.matches.length) body.appendChild(h('div', { style: { fontSize: '12px', color: '#8A8579' } }, 'No matches found.'));
    const list = h('div', { style: { display: 'flex', flexDirection: 'column', gap: '14px' } });
    insp.matches.forEach((m, i) => {
      const chosen = m.chosenId ? store.byId(m.chosenId) : null;
      const block = h('div', {});
      block.appendChild(h('div', { style: { fontSize: '8.5px', letterSpacing: '0.14em', textTransform: 'uppercase', color: '#8A8579' } }, m.jtype || m.category));
      if (chosen) {
        block.appendChild(h('div', { class: 'wiz-review-row', style: { borderBottom: 'none', padding: '6px 0' } }, [
          thumb(chosen),
          h('div', { style: { flex: 1, minWidth: 0 } }, [
            h('div', { style: { fontFamily: "'Instrument Serif',Georgia,serif", fontSize: '17px', color: '#16150F' } }, chosen.name),
            m.confidence ? h('div', { style: { fontSize: '10.5px', color: '#8A8579', marginTop: '2px' } }, m.confidence + ' confidence') : null,
            m.reasoning ? h('div', { style: { fontSize: '10.5px', color: '#6B665B', marginTop: '3px' } }, m.reasoning) : null
          ])
        ]));
      } else {
        block.appendChild(h('div', { style: { fontSize: '11.5px', color: '#8A8579', padding: '6px 0' } }, "Claude didn't find a strong match — pick one below if you'd like, or leave this piece out."));
      }
      const alts = (m.candidateIds || []).filter(id => id !== m.chosenId);
      if (alts.length) {
        const strip = h('div', { style: { display: 'flex', gap: '6px', marginTop: '4px' } });
        alts.forEach(id => {
          const it = store.byId(id);
          if (!it) return;
          strip.appendChild(h('button', { class: 'inspo-alt-thumb', title: 'Use this instead', onclick: () => store.chooseInspoMatch(i, id) }, thumb(it)));
        });
        block.appendChild(strip);
      }
      list.appendChild(block);
    });
    body.appendChild(list);
  }
  inner.appendChild(body);

  const foot = h('div', { class: 'wiz-foot' });
  if (insp.step === 'upload') {
    foot.appendChild(h('button', { class: 'btn btn-primary', style: { flex: 1, minHeight: '50px' }, disabled: !insp.photoBlob, onclick: () => store.runInspoMatch() }, 'Find matches'));
  } else if (insp.step === 'error') {
    foot.appendChild(h('button', { class: 'btn btn-outline', style: { flex: 'none', minHeight: '50px', padding: '0 18px' }, onclick: () => store.setInspoPhoto(insp.photoBlob, insp.photoPreviewUrl) }, 'Back'));
    if (insp.photoBlob) foot.appendChild(h('button', { class: 'btn btn-primary', style: { flex: 1, minHeight: '50px' }, onclick: () => store.runInspoMatch() }, 'Retry'));
  } else if (insp.step === 'results') {
    const anyChosen = insp.matches.some(m => m.chosenId);
    foot.appendChild(h('button', { class: 'btn btn-primary', style: { flex: 1, minHeight: '50px' }, disabled: !anyChosen, onclick: () => store.buildOutfitFromInspo() }, 'Build this outfit'));
  }
  if (foot.childNodes.length) inner.appendChild(foot);

  overlay.appendChild(inner);
  return overlay;
}

// ── build around a piece (pick a base item, skip mood entirely) ──
function renderBasePicker() {
  const s = store.state;
  const bp = s.basePicker;
  if (!bp) return null;
  const overlay = h('div', { class: 'wizard' });
  const inner = h('div', { class: 'wizard-inner' });

  const head = h('div', { class: 'wiz-head' });
  head.appendChild(h('div', { class: 'wiz-head-row' }, [
    h('div', { class: 'eyebrow' }, 'Build around a piece'),
    h('button', { class: 'btn btn-ghost', style: { minHeight: '36px', padding: '0 6px', minWidth: 0, fontSize: '10px', letterSpacing: '0.14em' }, onclick: () => store.closeBasePicker() }, 'Close')
  ]));
  head.appendChild(h('div', { class: 'wiz-title' }, 'Choose the base piece'));
  inner.appendChild(head);

  const body = h('div', { class: 'wiz-body' });
  const eligible = s.items.filter(i => BASE_CATS.includes(i.cat));
  body.appendChild(h('div', { class: 'chip-row', style: { flexWrap: 'wrap' } },
    ['All'].concat(BASE_CATS).map(c => chip(c, bp.catFilter === c, () => store.setBasePickerCat(c), 'chip-sm'))));
  const list = bp.catFilter === 'All' ? eligible : eligible.filter(i => i.cat === bp.catFilter);
  if (list.length === 0) {
    body.appendChild(h('div', { style: { marginTop: '14px', fontSize: '12px', lineHeight: '1.6', color: '#6B665B' } },
      eligible.length === 0
        ? "Nothing in the closet yet can anchor an outfit — add a saree, dress, top, or similar first."
        : 'Nothing in this category. Try another, or pick "All".'));
  } else {
    const grid = h('div', { class: 'wiz-grid', style: { marginTop: '14px' } });
    list.forEach(it => {
      const opt = h('button', { class: 'wiz-option', onclick: () => store.pullAroundItem(it.id) });
      opt.appendChild(thumb(it));
      opt.appendChild(h('div', { class: 'wiz-option-body' }, [h('div', { class: 'wiz-option-name' }, it.name), h('div', { class: 'wiz-option-meta' }, it.sub || it.cat)]));
      grid.appendChild(opt);
    });
    body.appendChild(grid);
  }
  inner.appendChild(body);

  overlay.appendChild(inner);
  return overlay;
}

function renderToast() {
  const s = store.state;
  if (!s.toast) return null;
  const t = h('div', { class: 'toast' }, [
    h('div', { class: 'toast-dot' }),
    h('div', { class: 'toast-msg' }, s.toast)
  ]);
  if (s.undoFn) t.appendChild(h('button', { class: 'toast-undo', onclick: () => { const f = store.state.undoFn; store.setOverlay({ toast: '', undoFn: null }); if (f) f(); } }, 'Undo'));
  t.appendChild(h('button', { class: 'toast-close', onclick: () => store.setOverlay({ toast: '', undoFn: null }) }, icon.iconClose()));
  return t;
}

function navButtons(activeKey) {
  return NAV.map(n => {
    const active = activeKey === n.key;
    const btn_ = h('button', { class: 'nav-btn' + (active ? ' active' : ''), onclick: () => store.set({ screen: n.key }) });
    btn_.appendChild(h('div', { class: 'nav-bar' }));
    btn_.appendChild(icon.iconNav(NAV_ICONS[n.key], active ? ac() : '#8A8579', active ? 1.9 : 1.4));
    btn_.appendChild(h('span', {}, n.label));
    return btn_;
  });
}

const SCREEN_MAP = { put: screenOutfit, closet: screenCloset, iq: screenIQ, planned: screenPlanned, settings: screenSettings };

// The app shell (nav rails, the .screen scroll container, the bottom nav,
// the overlays host) is built ONCE and kept mounted from then on. Every
// earlier bug report of "the page jumps to the top" (locking/shuffling an
// outfit slot, starring an item, changing a filter, rating an IQ pair —
// anything that re-renders while scrolled down) traced back to the same
// cause: renderApp() used to tear down and recreate the whole DOM tree
// every time, including the .screen div itself, so its scrollTop was
// always a fresh 0. Now a render only replaces the *contents* of the
// existing .screen node when the active tab hasn't changed, which leaves
// its scrollTop untouched; switching tabs still resets to the top, which
// is the one case where that's actually wanted.
let mounted = null;

function buildShell(root) {
  const frame = h('div', { class: 'app-frame' });
  const shell = h('div', { class: 'shell has-side-nav' });

  const sideNav = h('div', { class: 'side-nav' });
  shell.appendChild(sideNav);

  const screenArea = h('div', { class: 'screen-area', style: { display: 'flex', flexDirection: 'column', flex: '1', minWidth: 0, minHeight: 0, position: 'relative' } });
  const screenWrap = h('div', { class: 'screen' });
  screenArea.appendChild(screenWrap);
  const bottomNav = h('div', { class: 'bottom-nav' });
  screenArea.appendChild(bottomNav);
  const overlaysEl = h('div', { class: 'overlays-root' });
  screenArea.appendChild(overlaysEl);

  shell.appendChild(screenArea);
  frame.appendChild(shell);
  root.appendChild(frame);

  mounted = { root, sideNav, screenWrap, bottomNav, overlaysEl, fabEl: null, lastScreen: null };
}

function updateNav() {
  const s = store.state;
  clear(mounted.sideNav);
  mounted.sideNav.appendChild(h('div', { class: 'side-brand' }, 'The Closet'));
  navButtons(s.screen).forEach(b => mounted.sideNav.appendChild(b));
  clear(mounted.bottomNav);
  mounted.bottomNav.appendChild(h('div', { class: 'nav-row' }, navButtons(s.screen)));
}

function updateFab() {
  const s = store.state;
  if (mounted.fabEl) { mounted.fabEl.remove(); mounted.fabEl = null; }
  if (s.screen === 'closet') {
    mounted.fabEl = h('button', { class: 'fab', onclick: () => store.openAdd() }, [icon.iconPlus(), 'Add piece']);
    mounted.bottomNav.parentNode.insertBefore(mounted.fabEl, mounted.bottomNav);
  }
}

function updateScreenContent() {
  const s = store.state;
  const switchedTab = mounted.lastScreen !== s.screen;
  clear(mounted.screenWrap);
  mounted.screenWrap.appendChild((SCREEN_MAP[s.screen] || screenOutfit)());
  if (switchedTab) mounted.screenWrap.scrollTop = 0;
  mounted.lastScreen = s.screen;
}

function renderOverlaysInto(container) {
  clear(container);
  const sheetEl = renderSheet();
  if (sheetEl) container.appendChild(sheetEl);
  const wizEl = renderWizard();
  if (wizEl) container.appendChild(wizEl);
  const inspoEl = renderInspo();
  if (inspoEl) container.appendChild(inspoEl);
  const basePickerEl = renderBasePicker();
  if (basePickerEl) container.appendChild(basePickerEl);
  const toastEl = renderToast();
  if (toastEl) container.appendChild(toastEl);
}

export function renderOverlaysOnly(root) {
  if (!mounted || mounted.root !== root) { renderApp(root); return; }
  renderOverlaysInto(mounted.overlaysEl);
}

export function renderApp(root) {
  document.documentElement.style.setProperty('--accent', ac());
  if (!mounted || mounted.root !== root) {
    clear(root);
    buildShell(root);
  }
  updateNav();
  updateScreenContent();
  updateFab();
  renderOverlaysInto(mounted.overlaysEl);
}
