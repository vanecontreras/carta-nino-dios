// Carta al niño Dios · app
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const cfg = window.CARTA_CONFIG || {};
const configured = cfg.SUPABASE_URL && cfg.SUPABASE_URL.startsWith('http') && cfg.SUPABASE_KEY && !cfg.SUPABASE_KEY.startsWith('PEGA');
const db = configured ? createClient(cfg.SUPABASE_URL, cfg.SUPABASE_KEY, { auth: { persistSession: false } }) : null;

const STORE_KEY = 'carta-me';
const app = document.getElementById('app');

const ALT = {
  deer: 'Reno', gingerbread: 'Galleta de jengibre', tree: 'Árbol de navidad', bauble: 'Bola de navidad',
  santa: 'Santa', snowman: 'Muñeco de nieve', 'deer-long': 'Reno', sleigh: 'Trineo'
};
const charSrc = (c) => `assets/characters/${c}.svg`;
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const delay = (i, base) => `animation-delay:${(base + i * 0.06).toFixed(2)}s`;

const ICON_CHECK = '<svg width="28" height="20" viewBox="0 0 28 20" fill="none" aria-hidden="true"><path d="M2.5 10.5l7.5 7 15.5-15.5" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ICON_USERS = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>';
const ICON_GIFT = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/></svg>';
const ICON_TRASH = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>';
const ICON_ARROW = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg>';

const STARS = [
  [300, 16, 14, '#fff', .2], [36, 20, 10, '#f2373a', 1.1], [352, 150, 10, '#fff', .6], [6, 330, 9, '#f2373a', 1.6],
  [352, 430, 12, '#f2373a', .9], [8, 560, 10, '#fff', 2], [190, 600, 16, '#fff', 1.3], [320, 676, 10, '#f2373a', .4], [24, 666, 12, '#fff', 1.8]
];
const starsHtml = (list) => `<div class="stars" aria-hidden="true">${list.map(([x, y, s, c, d]) =>
  `<span class="star" style="left:${(x / 375 * 100).toFixed(1)}%;top:${y}px;width:${s}px;height:${s}px;background:${c};animation-delay:${d}s"></span>`).join('')}</div>`;

// ---------- Estado
const state = {
  screen: 'loading',
  me: null,
  people: [],
  gifts: [],
  res: [],
  pick: null,
  idx: 0,
  friend: null,
  busy: false,
  toast: null,
  error: null
};
let lastScreen = null;

const byId = (id) => state.people.find((p) => p.id === id);
const giftsOf = (pid) => state.gifts.filter((g) => g.person_id === pid && !g.is_outside).sort((a, b) => a.sort - b.sort);
const outsideOf = (pid) => state.gifts.find((g) => g.person_id === pid && g.is_outside);
const giftById = (id) => state.gifts.find((g) => g.id === id);
const myRes = () => state.res.filter((r) => r.buyer_id === state.me);

function go(screen, extra) {
  Object.assign(state, extra || {}, { screen });
  render();
}

let toastTimer;
function flash(text, action) {
  clearTimeout(toastTimer);
  state.toast = text;
  state.toastAction = action || null;
  drawToast();
  toastTimer = setTimeout(() => { state.toast = null; state.toastAction = null; drawToast(); }, action ? 5000 : 2400);
}
function drawToast() {
  const old = app.querySelector('.toast');
  if (old) old.remove();
  if (!state.toast) return;
  const t = document.createElement('div');
  t.className = 'toast' + (app.querySelector('.tabs') ? '' : ' top');
  t.setAttribute('role', 'status');
  const span = document.createElement('span');
  span.textContent = state.toast;
  t.appendChild(span);
  if (state.toastAction) {
    const b = document.createElement('button');
    b.className = 'toast-btn';
    b.textContent = state.toastAction.label;
    b.addEventListener('click', () => {
      const fn = state.toastAction.run;
      clearTimeout(toastTimer);
      state.toast = null; state.toastAction = null; drawToast();
      fn();
    });
    t.appendChild(b);
  }
  app.appendChild(t);
}

// ---------- Datos
async function loadAll() {
  const [p, g, r] = await Promise.all([
    db.from('people').select('*').order('sort'),
    db.from('gifts').select('*'),
    db.from('reservations').select('*')
  ]);
  const err = p.error || g.error || r.error;
  if (err) throw err;
  state.people = p.data;
  state.gifts = g.data;
  state.res = r.data;
}
async function refreshRes() {
  const { data, error } = await db.from('reservations').select('*');
  if (!error) { state.res = data; render(); }
}

async function reserve(giftId) {
  if (state.busy) return;
  state.busy = true;
  const { data, error } = await db.from('reservations').insert({ gift_id: giftId, buyer_id: state.me }).select().single();
  state.busy = false;
  if (error) {
    flash(/reservado/i.test(error.message) ? 'Alguien lo acaba de reservar' : 'No se pudo reservar. Intenta otra vez');
    return refreshRes();
  }
  state.res.push(data);
  render();
  flash(giftById(giftId).is_outside ? 'Regalo sorpresa reservado' : 'Agregado a Mis reservas');
}
async function release(resId) {
  if (state.busy) return;
  state.busy = true;
  const { error } = await db.from('reservations').delete().eq('id', resId);
  state.busy = false;
  if (error) return flash('No se pudo soltar. Intenta otra vez');
  state.res = state.res.filter((r) => r.id !== resId);
  render();
  flash('Reserva soltada');
}
async function buy(resId) {
  if (state.busy) return;
  state.busy = true;
  const { error } = await db.from('reservations').update({ bought: true }).eq('id', resId);
  state.busy = false;
  if (error) return flash('No se pudo guardar. Intenta otra vez');
  const r = state.res.find((x) => x.id === resId);
  if (r) r.bought = true;
  render();
  flash('¡Listo! Marcado como comprado');
}

async function unbuy(resId) {
  if (state.busy) return;
  state.busy = true;
  const { error } = await db.from('reservations').update({ bought: false }).eq('id', resId);
  state.busy = false;
  if (error) return flash('No se pudo guardar. Intenta otra vez');
  const r = state.res.find((x) => x.id === resId);
  if (r) r.bought = false;
  state.openRes = null;
  render();
  flash('Marcado como por comprar');
}
async function removeRes(resId) {
  if (state.busy) return;
  const r = state.res.find((x) => x.id === resId);
  if (!r) return;
  state.busy = true;
  const { error } = await db.from('reservations').delete().eq('id', resId);
  state.busy = false;
  if (error) return flash('No se pudo borrar. Intenta otra vez');
  state.res = state.res.filter((x) => x.id !== resId);
  state.openRes = null; state.swiped = null;
  render();
  flash('Reserva borrada', { label: 'Deshacer', run: () => restore(r) });
}
async function restore(r) {
  const { data, error } = await db.from('reservations').insert({ gift_id: r.gift_id, buyer_id: r.buyer_id, bought: r.bought }).select().single();
  if (error) {
    flash(/reservado/i.test(error.message) ? 'Alguien lo reservó mientras tanto' : 'No se pudo deshacer');
    return refreshRes();
  }
  state.res.push(data);
  render();
  flash('Reserva recuperada');
}

// ---------- Vistas de regalos
function giftView(g) {
  const all = state.res.filter((r) => r.gift_id === g.id);
  const mine = all.find((r) => r.buyer_id === state.me);
  const total = all.length;
  const out = g.is_unique && !mine && total >= 1;
  let detail;
  if (g.is_outside) detail = mine ? 'Reservaste un regalo sorpresa' : 'Algo que no está en la carta';
  else if (g.is_unique) detail = mine ? 'Único · reservado por ti' : out ? 'Único · ya reservado' : 'Único · disponible';
  else detail = 'Se puede repetir · ' + (total === 0 ? 'nadie lo ha reservado' : total === 1 ? '1 reserva' : total + ' reservas');
  return { g, mine, out, avail: !mine && !out, detail };
}

// ---------- Pantallas
function coverHtml() {
  return `<div class="cover">
    <div class="cover-art">
      <img src="assets/cover/bg.svg" alt="" style="left:0;top:48px;width:352px;height:701px;animation:fadein 1.2s ease both, floaty 9s ease-in-out 1.2s infinite">
      <h1 class="sr-only">Carta al Niño Dios</h1>
      <img class="letterin" src="assets/cover/carta.svg" alt="" style="left:32px;top:190px;width:226px;height:132px;animation-delay:.25s">
      <img class="letterin" src="assets/cover/al.svg" alt="" style="left:237px;top:204px;width:74px;height:83px;animation-delay:.45s">
      <img class="letterin" src="assets/cover/nino.svg" alt="" style="left:11px;top:294px;width:179px;height:125px;animation-delay:.65s">
      <img class="letterin" src="assets/cover/dios.svg" alt="" style="left:152px;top:254px;width:220px;height:160px;animation-delay:.85s">
      <div class="sway" style="position:absolute;left:134px;top:370px;width:214px;height:231px;animation-delay:1.9s"><img class="giftin" src="assets/cover/regalo-grande.svg" alt="" style="position:static;width:214px;height:231px;animation-delay:1.1s"></div>
      <div class="bob" style="position:absolute;left:46px;top:436px;width:158px;height:177px;animation-delay:2.1s"><img class="giftin" src="assets/cover/regalo-pequeno.svg" alt="" style="position:static;width:158px;height:177px;animation-delay:1.3s"></div>
      ${starsHtml([[196, 52, 18, '#f2373a', .2], [60, 118, 26, '#fff', .9], [300, 610, 20, '#fff', 1.4], [72, 722, 16, '#f2373a', .5], [330, 300, 12, '#fff', 1.9]])}
    </div>
    <button class="tap cover-go pop-now" data-act="start" aria-label="Empezar" style="animation-delay:1.6s">${ICON_ARROW}</button>
  </div>`;
}

function enterHtml() {
  const slides = state.people.map((p, i) => `
    <div class="wslide">
      <div class="wchar${i === state.idx ? ' on' : ''}"><img src="${charSrc(p.character)}" alt="${esc(ALT[p.character] || '')}"></div>
      <button class="nc${state.pick === p.id ? ' sel' : ''}" role="radio" aria-checked="${state.pick === p.id}" data-act="pick" data-id="${p.id}" data-i="${i}">
        <span class="nc-body"><span>${esc(p.name)}</span></span>
        <span class="nc-ring" aria-hidden="true"></span><span class="nc-fill" aria-hidden="true"></span>
        <span class="nc-badge" aria-hidden="true">${ICON_CHECK}</span>
      </button>
    </div>`).join('');
  const dots = state.people.map((p, i) =>
    `<button class="dot${i === state.idx ? ' on' : ''}" data-act="dot" data-i="${i}" aria-label="Ver a ${esc(p.name)}" aria-current="${i === state.idx}"></button>`).join('');
  return `${starsHtml(STARS)}
  <div class="screen">
    <div class="head rise">
      <h1>Carta al niño Dios</h1>
      <p class="sub">¿Quién eres? Desliza para ver y elige tu nombre.</p>
    </div>
    <div class="wtrack fadein" role="radiogroup" aria-label="Tu nombre" style="animation-delay:.15s">${slides}</div>
    <div class="dots fadein" style="animation-delay:.35s">${dots}</div>
    <div style="flex:1"></div>
    <div class="rise" style="animation-delay:.4s"><button class="tap btn btn-primary" data-act="enter" ${state.pick ? '' : 'disabled'}>Entrar</button></div>
    <p class="note fadein" style="animation-delay:.5s">La app recuerda tu nombre en este celular.</p>
  </div>`;
}

function friendsHtml() {
  const me = byId(state.me);
  const rows = state.people.filter((p) => p.id !== state.me).map((f, i) => {
    const list = giftsOf(f.id);
    const avail = list.map(giftView).filter((v) => v.avail).length;
    const has = state.res.some((r) => r.buyer_id === state.me && giftById(r.gift_id).person_id === f.id);
    return `<button class="tap rise card" data-act="open" data-id="${f.id}" style="${delay(i, .1)}">
      <span class="av" style="width:44px;height:44px"><img src="${charSrc(f.character)}" alt="" style="width:32px;height:32px"></span>
      <span class="card-text"><span class="t-lg">${esc(f.name)}</span><span class="t-sm muted">${list.length ? `${avail} de ${list.length} ideas disponibles` : 'Carta pendiente'}</span></span>
      ${has ? '<span class="tag pop"><span class="d"></span>Listo</span>' : ''}
      <span class="chev" aria-hidden="true">›</span>
    </button>`;
  }).join('');
  return `${starsHtml(STARS)}
  <div class="screen scroll">
    <div class="head rise"><h1>Hola, ${esc(me ? me.name : '')}</h1><p class="sub">¿A quién le vas a regalar?</p>
      <button class="tap switch" data-act="switch">¿No eres ${esc(me ? me.name : '')}? Cambiar de nombre</button></div>
    <div class="list">${rows}</div>
  </div>`;
}

function giftCard(v, i) {
  const { g, mine, out, avail, detail } = v;
  return `<div class="rise card${mine ? ' mine' : ''}" style="${delay(i, .12)}">
    <div class="card-text">
      <span class="t-lg${out ? ' out' : ''}">${esc(g.title)}</span>
      ${g.note ? `<span class="t-sm">${esc(g.note)}</span>` : ''}
      <span class="t-sm muted">${detail}</span>
    </div>
    ${avail ? `<button class="tap btn-sm primary" data-act="reserve" data-id="${g.id}">Reservar</button>` : ''}
    ${mine ? `<button class="tap btn-sm secondary pop-now" data-act="release" data-id="${mine.id}">Soltar</button>` : ''}
    ${out ? '<span class="tag plain">Agotado</span>' : ''}
  </div>`;
}

function letterHtml() {
  const f = byId(state.friend);
  const list = giftsOf(f.id);
  const views = list.map(giftView);
  const outside = outsideOf(f.id);
  if (outside) views.push(giftView(outside));
  return `${starsHtml(STARS)}
  <div class="screen scroll letter">
    <button class="tap back fadein" data-act="friends">‹ Amigos</button>
    <div class="rise" style="display:flex;align-items:center;gap:12px">
      <span class="av pop" style="width:56px;height:56px;animation-delay:.15s"><img src="${charSrc(f.character)}" alt="" style="width:42px;height:42px"></span>
      <h1>Carta de ${esc(f.name)}</h1>
    </div>
    <p class="sub rise" style="animation-delay:.05s">${list.length ? `${list.length} ideas de regalo. Reserva la que vas a comprar.` : 'Mientras tanto, puedes reservar un regalo fuera de la lista.'}</p>
    ${list.length ? '' : `<div class="rise empty t-lg" style="animation-delay:.1s">${esc(f.name)} todavía no ha escrito su carta.</div>`}
    <div class="list">${views.map(giftCard).join('')}</div>
  </div>`;
}

function resHtml() {
  const mine = myRes();
  const pending = mine.filter((r) => !r.bought).length;
  const bought = mine.length - pending;
  const items = mine.map((r, i) => {
    const g = giftById(r.gift_id);
    const p = byId(g.person_id);
    const head = `<div style="display:flex;align-items:center;gap:12px">
        <span class="av" style="width:44px;height:44px"><img src="${charSrc(p.character)}" alt="" style="width:32px;height:32px"></span>
        <div class="card-text"><span class="t-lg">${esc(g.title)}</span><span class="t-sm muted">Para ${esc(p.name)}</span></div>
        ${r.bought ? '<span class="tag pop"><span class="d"></span>Comprado</span>' : ''}
      </div>`;
    if (!r.bought) {
      return `<div class="rise card col" style="${delay(i, .1)}">${head}
      <div class="row">
        <button class="tap btn-sm primary" data-act="buy" data-id="${r.id}">Ya lo compré</button>
        <button class="tap btn-sm secondary" data-act="release" data-id="${r.id}">Soltar</button>
      </div></div>`;
    }
    const open = state.openRes === r.id;
    const swiped = state.swiped === r.id;
    return `<div class="rise swipe${swiped ? ' open' : ''}" data-id="${r.id}" style="${delay(i, .1)}">
      <button class="swipe-del" data-act="remove" data-id="${r.id}" aria-label="Borrar reserva" tabindex="${swiped ? 0 : -1}">${ICON_TRASH}</button>
      <div class="card col swipe-card" data-act="toggle" data-id="${r.id}" role="button" tabindex="0" aria-expanded="${open}">${head}
        ${open ? `<div class="row pop-now">
          <button class="tap btn-sm secondary" data-act="unbuy" data-id="${r.id}">Desmarcar</button>
          <button class="tap btn-sm primary" data-act="remove" data-id="${r.id}">Borrar</button>
        </div>` : ''}
      </div>
    </div>`;
  }).join('');
  return `${starsHtml(STARS)}
  <div class="screen scroll">
    <div class="head rise"><h1>Mis reservas</h1><p class="sub">${pending} por comprar · ${bought} ${bought === 1 ? 'comprada' : 'compradas'}</p></div>
    ${mine.length ? '' : `<div class="rise empty"><p class="t-lg" style="margin:0">Todavía no has reservado nada.</p><button class="tap btn btn-primary" data-act="friends">Ver las cartas</button></div>`}
    <div class="list">${items}</div>
  </div>`;
}

function tabsHtml() {
  const onF = state.screen === 'friends' || state.screen === 'letter';
  const onR = state.screen === 'reservas';
  const pending = myRes().filter((r) => !r.bought).length;
  const tab = (on, act, icon, label, extra) => `<button class="tap tab${on ? ' on' : ''}" data-act="${act}" ${on ? 'aria-current="page"' : ''}>
    <span class="bump" aria-hidden="true"><span></span></span>
    <span class="ic">${icon}</span>
    <span class="lbl">${label}${extra || ''}</span></button>`;
  return `<nav class="tabs" aria-label="Secciones">
    ${tab(onF, 'friends', ICON_USERS, 'Amigos')}
    ${tab(onR, 'reservas', ICON_GIFT, 'Mis reservas', pending ? `<span class="badge pop">${pending}</span>` : '')}
  </nav>`;
}

function messageHtml(title, text, action) {
  return `${starsHtml(STARS)}<div class="center anim">
    <h1 class="rise">${title}</h1><p class="sub rise">${text}</p>${action || ''}</div>`;
}

function render() {
  const s = state.screen;
  const fresh = s !== lastScreen || (s === 'letter' && app.dataset.friend !== state.friend);
  const scroller = app.querySelector('.screen.scroll');
  const keepScroll = !fresh && scroller ? scroller.scrollTop : 0;
  let html = '';
  if (s === 'loading') html = `<div class="center"><p class="sub">Cargando cartas…</p></div>`;
  else if (s === 'setup') html = messageHtml('Falta conectar Supabase', 'Pega la Project URL y la publishable key en el archivo config.js.');
  else if (s === 'error') html = messageHtml('No pudimos cargar las cartas', 'Revisa tu conexión e intenta otra vez.', '<button class="tap btn btn-primary rise" data-act="retry">Intentar otra vez</button>');
  else if (s === 'cover') html = coverHtml();
  else if (s === 'enter') html = enterHtml();
  else if (s === 'friends') html = friendsHtml() + tabsHtml();
  else if (s === 'letter') html = letterHtml() + tabsHtml();
  else if (s === 'reservas') html = resHtml() + tabsHtml();
  app.innerHTML = html;
  app.dataset.friend = state.friend || '';
  app.classList.toggle('anim', fresh);
  const sc = app.querySelector('.screen.scroll');
  if (sc && keepScroll) sc.scrollTop = keepScroll;
  if (s === 'enter') setupCarousel(fresh);
  if (state.toast) drawToast();
  lastScreen = s;
}

// ---------- Carrusel
function slideStep(track) {
  const s = track.querySelector('.wslide');
  return s ? s.getBoundingClientRect().width + 24 : 351;
}
function setIdx(i) {
  if (i === state.idx) return;
  state.idx = i;
  app.querySelectorAll('.wchar').forEach((el, k) => el.classList.toggle('on', k === i));
  app.querySelectorAll('.dot').forEach((el, k) => { el.classList.toggle('on', k === i); el.setAttribute('aria-current', String(k === i)); });
}
function scrollToIdx(i, smooth) {
  const track = app.querySelector('.wtrack');
  if (track) track.scrollTo({ left: i * slideStep(track), behavior: smooth ? 'smooth' : 'auto' });
  setIdx(i);
}
function setupCarousel(fresh) {
  const track = app.querySelector('.wtrack');
  if (!track) return;
  if (!fresh || state.idx) requestAnimationFrame(() => { track.scrollLeft = state.idx * slideStep(track); });
  let raf;
  track.addEventListener('scroll', () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const i = Math.max(0, Math.min(state.people.length - 1, Math.round(track.scrollLeft / slideStep(track))));
      setIdx(i);
    });
  }, { passive: true });
  track.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return;
    drag = { track, x: e.clientX, left: track.scrollLeft, moved: false };
  });
}
// Arrastre con mouse en computador (en el celular el dedo ya desliza solo).
let drag = null;
window.addEventListener('pointermove', (e) => {
  if (!drag) return;
  const dx = e.clientX - drag.x;
  if (Math.abs(dx) > 4) { drag.moved = true; drag.track.classList.add('drag'); }
  if (drag.moved) drag.track.scrollLeft = drag.left - dx;
});
window.addEventListener('pointerup', () => {
  if (!drag) return;
  const { track, moved } = drag;
  drag = null;
  track.classList.remove('drag');
  if (moved) {
    track.dataset.justDragged = '1';
    setTimeout(() => { delete track.dataset.justDragged; }, 60);
    scrollToIdx(Math.round(track.scrollLeft / slideStep(track)), true);
  }
});

// ---------- Acciones
app.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (state.swiped && (!el || (el.dataset.act !== 'remove'))) {
    if (!el || el.dataset.act === 'toggle') { state.swiped = null; render(); return; }
    state.swiped = null;
  }
  if (!el || el.disabled) return;
  const act = el.dataset.act;
  const id = el.dataset.id;
  if (act === 'start') go('enter');
  else if (act === 'pick') {
    const track = app.querySelector('.wtrack');
    if (track && track.dataset.justDragged) return;
    const i = Number(el.dataset.i);
    state.pick = state.pick === id ? null : id;
    app.querySelectorAll('.nc').forEach((n) => {
      const on = n.dataset.id === state.pick;
      n.classList.toggle('sel', on);
      n.setAttribute('aria-checked', String(on));
    });
    const btn = app.querySelector('[data-act="enter"]');
    if (btn) btn.disabled = !state.pick;
    if (i !== state.idx) scrollToIdx(i, true);
  }
  else if (act === 'dot') scrollToIdx(Number(el.dataset.i), true);
  else if (act === 'enter') {
    if (!state.pick) return;
    try { localStorage.setItem(STORE_KEY, state.pick); } catch (err) { /* sin almacenamiento: solo dura la sesión */ }
    go('friends', { me: state.pick });
  }
  else if (act === 'switch') {
    try { localStorage.removeItem(STORE_KEY); } catch (err) { /* nada */ }
    const i = Math.max(0, state.people.findIndex((p) => p.id === state.me));
    go('enter', { me: null, pick: null, idx: i });
  }
  else if (act === 'toggle') {
    if (swipeJustMoved) return;
    if (state.swiped) { state.swiped = null; return render(); }
    state.openRes = state.openRes === id ? null : id;
    render();
  }
  else if (act === 'unbuy') unbuy(id);
  else if (act === 'remove') removeRes(id);
  else if (act === 'friends') go('friends');
  else if (act === 'reservas') go('reservas');
  else if (act === 'open') go('letter', { friend: id });
  else if (act === 'reserve') reserve(id);
  else if (act === 'release') release(id);
  else if (act === 'buy') buy(id);
  else if (act === 'retry') start();
});

// ---------- Deslizar tarjetas compradas para borrar
const SWIPE_OPEN = -88;
let sw = null;
let swipeJustMoved = false;
app.addEventListener('pointerdown', (e) => {
  const card = e.target.closest('.swipe-card');
  if (!card) return;
  const wrap = card.parentElement;
  sw = { card, wrap, id: wrap.dataset.id, x: e.clientX, y: e.clientY, base: wrap.classList.contains('open') ? SWIPE_OPEN : 0, dx: 0, active: false, dead: false };
});
window.addEventListener('pointermove', (e) => {
  if (!sw || sw.dead) return;
  const dx = e.clientX - sw.x, dy = e.clientY - sw.y;
  if (!sw.active) {
    if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { sw.dead = true; return; }
    if (Math.abs(dx) < 8) return;
    sw.active = true;
    sw.card.style.transition = 'none';
  }
  sw.dx = dx;
  const x = Math.max(SWIPE_OPEN - 24, Math.min(0, sw.base + dx));
  sw.card.style.transform = `translateX(${x}px)`;
});
function endSwipe() {
  if (!sw) return;
  const { card, active, base, dx, id } = sw;
  sw = null;
  if (!active) return;
  swipeJustMoved = true;
  setTimeout(() => { swipeJustMoved = false; }, 60);
  card.style.transition = '';
  card.style.transform = '';
  const open = base + dx < SWIPE_OPEN / 2;
  state.swiped = open ? id : null;
  state.openRes = null;
  render();
}
window.addEventListener('pointerup', endSwipe);
window.addEventListener('pointercancel', endSwipe);
app.addEventListener('keydown', (e) => {
  const card = e.target.closest && e.target.closest('.swipe-card');
  if (card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); card.click(); }
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && db && state.me && ['friends', 'letter', 'reservas'].includes(state.screen)) refreshRes();
});

// ---------- Inicio
async function start() {
  if (!db) return go('setup');
  // ?salir borra el nombre guardado en este celular (por si alguien eligió mal).
  const params = new URLSearchParams(location.search);
  if (params.has('salir')) {
    try { localStorage.removeItem(STORE_KEY); } catch (err) { /* nada */ }
    history.replaceState(null, '', location.pathname);
  }
  go('loading');
  try {
    await loadAll();
  } catch (err) {
    console.error(err);
    return go('error');
  }
  let saved = null;
  try { saved = localStorage.getItem(STORE_KEY); } catch (err) { /* nada */ }
  if (saved && byId(saved)) go('friends', { me: saved });
  else go('cover');
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
start();
