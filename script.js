/* Silver State Hotdogs — site interactions */

/* ===== Business settings: fill these in when the client sends them =====
   phone: digits only, e.g. '7755551234'  → adds "Call" + "Send by text"
   email: e.g. 'silverstatehotdogs@gmail.com' → adds "Send by email"
   With both blank, booking requests go through Instagram DM.            */
const CONFIG = {
  instagram: 'silverstatehotdogs',
  phone: '',
  email: ''
};

(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TZ = 'America/Los_Angeles';
  const I18N = window.SSH_I18N || { es: {}, js: { en: {}, es: {} } };
  const store = {
    get: k => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } }
  };

  let lang = 'en';
  const T = () => I18N.js[lang] || I18N.js.en;

  /* ---------- Year ---------- */
  const y = $('#year'); if (y) y.textContent = new Date().getFullYear();

  /* ---------- Toast ---------- */
  const toast = $('#toast');
  const say = msg => { toast.textContent = msg; toast.classList.add('show'); clearTimeout(say.t); say.t = setTimeout(() => toast.classList.remove('show'), 2600); };

  /* ---------- Language switch (EN ⇄ ES) ---------- */
  const i18nEls = $$('[data-i18n]');
  i18nEls.forEach(el => { el.dataset.en = el.innerHTML; });
  const phEls = $$('[data-i18n-ph]');
  phEls.forEach(el => { el.dataset.enPh = el.placeholder; });

  const ticker = $('#ticker');
  const buildTicker = () => {
    $$('.clone', ticker).forEach(n => n.remove());
    [...ticker.children].forEach(n => { const c = n.cloneNode(true); c.classList.add('clone'); c.removeAttribute('data-i18n'); ticker.appendChild(c); });
  };

  const listeners = [];
  const setLang = (l, animate) => {
    lang = l === 'es' ? 'es' : 'en';
    document.documentElement.lang = lang;
    i18nEls.forEach(el => {
      const key = el.dataset.i18n;
      const html = lang === 'es' ? (I18N.es[key] ?? el.dataset.en) : el.dataset.en;
      if (el.innerHTML !== html) {
        el.innerHTML = html;
        if (animate && !reduceMotion) { el.classList.remove('i18n-fade'); void el.offsetWidth; el.classList.add('i18n-fade'); }
      }
    });
    phEls.forEach(el => { el.placeholder = lang === 'es' ? (I18N.es[el.dataset.i18nPh] ?? el.dataset.enPh) : el.dataset.enPh; });
    $$('.lang__opt').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    buildTicker();
    store.set('ssh-lang', lang);
    listeners.forEach(fn => fn());
  };
  $$('.lang__opt').forEach(b => b.addEventListener('click', () => { if (b.dataset.lang !== lang) setLang(b.dataset.lang, true); }));
  // Click anywhere on the pill toggles too
  $('.lang')?.addEventListener('click', e => { if (e.target.classList.contains('lang') || e.target.classList.contains('lang__knob')) setLang(lang === 'en' ? 'es' : 'en', true); });

  /* ---------- Logo → back to top ---------- */
  const toggle = $('.nav__toggle');
  const mnav = $('#mobile-nav');
  $$('a[href="#top"]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    history.replaceState(null, '', location.pathname + location.search);
    toggle?.setAttribute('aria-expanded', 'false');
    mnav?.classList.remove('is-open');
  }));

  /* ---------- Mobile nav ---------- */
  toggle?.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!open));
    mnav.classList.toggle('is-open', !open);
  });
  $$('#mobile-nav a').forEach(a => a.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', 'false');
    mnav.classList.remove('is-open');
  }));

  /* ---------- Reno time + weekly schedule ---------- */
  const renoParts = () => {
    const p = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: 'numeric', hour12: false }).formatToParts(new Date());
    const g = t => p.find(x => x.type === t)?.value;
    return { weekday: g('weekday'), iso: `${g('year')}-${g('month')}-${g('day')}`, hour: parseInt(g('hour'), 10) % 24 };
  };
  const now = renoParts();
  $$('.day').forEach(d => d.classList.toggle('is-today', d.dataset.day === now.weekday));
  const todayCard = $('.day.is-today');
  if (todayCard && window.innerWidth < 980) {
    const week = $('#week');
    week.scrollLeft = todayCard.offsetLeft - week.clientWidth / 2 + todayCard.clientWidth / 2;
  }
  const status = $('#today-status');
  const renderStatus = () => {
    if (todayCard) todayCard.dataset.today = T().today;
    if (!status) return;
    const txt = $('.status__text', status);
    status.classList.remove('is-live');
    if (now.weekday === 'Fri') {
      if (now.hour >= 21) txt.textContent = T().wrapped;
      else { status.classList.add('is-live'); txt.textContent = T().liveFri; }
    } else {
      txt.textContent = T().offDay;
    }
  };
  listeners.push(renderStatus);

  /* ---------- Active nav link + reveal ---------- */
  const links = $$('.nav__links a');
  const sections = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const navIO = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id)); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => navIO.observe(s));
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    $$('.reveal').forEach(el => io.observe(el));
  } else {
    $$('.reveal').forEach(el => el.classList.add('is-visible'));
  }

  /* ---------- Hero video ---------- */
  const heroVid = $('.hero__video');
  if (heroVid) {
    if (reduceMotion) { heroVid.removeAttribute('autoplay'); heroVid.pause(); }
    else if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => { e.isIntersecting ? heroVid.play().catch(() => {}) : heroVid.pause(); }).observe(heroVid);
    }
  }

  /* ---------- Video cards ---------- */
  const vcards = $$('.vcard').filter(c => $('video', c));
  vcards.forEach(card => {
    const v = $('video', card);
    const btn = $('.vcard__play', card);
    btn.addEventListener('click', () => { v.controls = true; v.play().catch(() => {}); });
    v.addEventListener('play', () => {
      card.classList.add('is-playing');
      vcards.forEach(o => { if (o !== card) $('video', o).pause(); });
      heroVid?.pause();
    });
    v.addEventListener('ended', () => { card.classList.remove('is-playing'); v.controls = false; v.currentTime = 0; });
  });

  /* ---------- Dog builder ---------- */
  const TOP_KEYS = { onion: 'top.onion', pepper: 'top.pepper', jala: 'top.jala', mustard: 'top.mustard', ketchup: 'top.ketchup', mayo: 'top.mayo', cheeto: 'top.cheeto' };
  const topName = k => {
    const el = $(`#top-picker input[value="${k}"] + span b`);
    return el ? el.textContent : k;
  };
  const cheetoLayer = $('#l-cheeto');
  if (cheetoLayer) {
    // scatter Flamin' Hot crumbs along the dog
    let s = '';
    for (let i = 0; i < 46; i++) {
      const x = 50 + Math.random() * 300, yy = 80 + Math.random() * 26, w = 5 + Math.random() * 7, h = 4 + Math.random() * 5;
      s += `<rect x="${x.toFixed(1)}" y="${yy.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="2" transform="rotate(${(Math.random() * 80 - 40).toFixed(0)} ${x.toFixed(0)} ${yy.toFixed(0)})" fill="${Math.random() > .5 ? '#ff3d00' : '#e8290b'}"/>`;
    }
    cheetoLayer.innerHTML = s;
  }
  const plate = $('.plate');
  const renderDog = (bump) => {
    if (!plate) return;
    const base = $('#base-picker input:checked')?.value || 'bacon';
    const tops = $$('#top-picker input:checked').map(i => i.value);
    $('#l-bacon').classList.toggle('off', base !== 'bacon');
    $('#l-cheddar').classList.toggle('off', base !== 'cheddar');
    Object.keys(TOP_KEYS).forEach(k => $('#l-' + k)?.classList.toggle('off', !tops.includes(k)));
    $('#smalls-x2').classList.toggle('on', base === 'smalls');
    $('#l-frank').setAttribute('fill', base === 'cheddar' ? '#c9573a' : 'url(#frank)');

    const t = T();
    let name = t.names[base];
    if (tops.includes('cheeto')) name = lang === 'es' ? `${name} ${t.fire} 🔥` : `The ${t.fire} ${name.replace(/^The /, '')} 🔥`;
    const names = tops.map(topName);
    let desc = names.length
      ? `${t.withT} ${names.length > 1 ? names.slice(0, -1).join(', ') + ' ' + t.and + ' ' + names.at(-1) : names[0]}.`
      : t.plain;
    if (base === 'smalls') desc += ` ${t.smallsNote}.`;
    $('#dog-name').textContent = name;
    $('#dog-desc').textContent = desc;
    $('#dog-price').textContent = '$10';
    if (bump && !reduceMotion) { plate.classList.remove('bump'); void plate.offsetWidth; plate.classList.add('bump'); }
  };
  $$('#base-picker input, #top-picker input').forEach(i => i.addEventListener('change', () => renderDog(true)));
  $('#dog-random')?.addEventListener('click', () => {
    const bases = $$('#base-picker input');
    bases[Math.floor(Math.random() * bases.length)].checked = true;
    $$('#top-picker input').forEach(i => { i.checked = Math.random() < .5; });
    renderDog(true);
  });
  $('#dog-share')?.addEventListener('click', async () => {
    const text = T().share($('#dog-name').textContent, $('#dog-desc').textContent);
    const url = location.origin + location.pathname + '#build';
    if (navigator.share) { try { await navigator.share({ text, url }); return; } catch { /* cancelled */ } }
    try { await navigator.clipboard.writeText(`${text} ${url}`); say(T().copied); } catch { say(text); }
  });
  listeners.push(() => renderDog(false));

  /* ---------- Gallery lightbox ---------- */
  const shots = $$('.shot');
  const lb = $('#lightbox');
  const lbImg = $('img', lb);
  let idx = 0, lastFocus = null;
  const show = i => { idx = (i + shots.length) % shots.length; lbImg.src = shots[idx].dataset.full; lbImg.alt = $('img', shots[idx]).alt; };
  const openLB = i => { lastFocus = document.activeElement; show(i); lb.hidden = false; document.body.style.overflow = 'hidden'; $('.lightbox__close', lb).focus(); };
  const closeLB = () => { lb.hidden = true; document.body.style.overflow = ''; lastFocus?.focus(); };
  shots.forEach((s, i) => s.addEventListener('click', () => openLB(i)));
  $('.lightbox__close', lb).addEventListener('click', closeLB);
  $('.lightbox__prev', lb).addEventListener('click', () => show(idx - 1));
  $('.lightbox__next', lb).addEventListener('click', () => show(idx + 1));
  lb.addEventListener('click', e => { if (e.target === lb) closeLB(); });
  let tx = 0;
  lb.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1)); });

  /* ---------- Contact details from CONFIG ---------- */
  const digits = CONFIG.phone.replace(/\D/g, '');
  const prettyPhone = digits.length === 10 ? `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}` : CONFIG.phone;
  if (digits) { const a = $('#contact-phone'); a.href = `tel:+1${digits}`; $('b', a).textContent = prettyPhone; a.hidden = false; }
  if (CONFIG.email) { const a = $('#contact-email'); a.href = `mailto:${CONFIG.email}`; $('b', a).textContent = CONFIG.email; a.hidden = false; }

  /* ---------- Booking form ---------- */
  const form = $('#booking-form');
  const range = $('#guest-range');
  const out = $('#guest-out');
  const hint = $('#guest-hint');
  const dateInput = form?.elements.date;
  if (dateInput) dateInput.min = now.iso;
  const renderGuests = () => {
    if (!range) return;
    const n = +range.value;
    out.textContent = n >= 300 ? '300+' : n;
    hint.innerHTML = T().guestHint(n >= 300 ? '300+' : n, Math.ceil(n * 1.5));
  };
  range?.addEventListener('input', renderGuests);
  listeners.push(renderGuests);

  const modal = $('#book-modal');
  const closeModal = () => { modal.hidden = true; document.body.style.overflow = ''; };
  $('.modal__close', modal).addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (!modal.hidden) closeModal(); if (!lb.hidden) closeLB(); }
    if (!lb.hidden && e.key === 'ArrowLeft') show(idx - 1);
    if (!lb.hidden && e.key === 'ArrowRight') show(idx + 1);
  });

  const copyText = async txt => { try { await navigator.clipboard.writeText(txt); return true; } catch { return false; } };

  form?.addEventListener('submit', e => {
    e.preventDefault();
    const req = ['date', 'location', 'name', 'phone'].map(n => form.elements[n]);
    let firstBad = null;
    req.forEach(inp => { const bad = !inp.value.trim(); inp.classList.toggle('invalid', bad); if (bad && !firstBad) firstBad = inp; });
    if (firstBad) { firstBad.focus(); say(T().needed); return; }

    const f = new FormData(form);
    const t = T(); const L = t.fields;
    const typeLabel = $('#event-type input:checked + span')?.textContent.replace(/^\S+\s/, '') || f.get('type');
    const dogs = $$('.form__dogs input:checked').map(i => i.nextElementSibling.textContent).join(', ') || '-';
    const guests = +f.get('guests') >= 300 ? '300+' : f.get('guests');
    const lines = [
      t.msgHead, '',
      `${L.type}: ${typeLabel}`,
      `${L.date}: ${f.get('date')}${f.get('time') ? ' · ' + f.get('time') : ''}`,
      `${L.guests}: ${guests}`,
      `${L.dogs}: ${dogs}`,
      `${L.location}: ${f.get('location')}`,
      `${L.name}: ${f.get('name')}`,
      `${L.phone}: ${f.get('phone')}`
    ];
    if (f.get('email')) lines.push(`${L.email}: ${f.get('email')}`);
    if ((f.get('details') || '').toString().trim()) lines.push('', `${L.details}: ${f.get('details')}`);
    const msg = lines.join('\n');
    const subject = `${t.msgHead} – ${f.get('name')} – ${f.get('date')}`;

    $('#modal-msg').textContent = msg;
    const actions = $('#modal-actions');
    actions.innerHTML = '';
    const addBtn = (label, cls, onClick, href) => {
      const b = document.createElement(href ? 'a' : 'button');
      b.className = `btn ${cls}`; b.textContent = label;
      if (href) { b.href = href; if (href.startsWith('http')) { b.target = '_blank'; b.rel = 'noopener'; } } else b.type = 'button';
      if (onClick) b.addEventListener('click', onClick);
      actions.appendChild(b);
    };
    if (CONFIG.email) addBtn(t.sendEmail, 'btn--fire', null, `mailto:${CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(msg)}`);
    if (digits) addBtn(t.sendText, CONFIG.email ? 'btn--chrome' : 'btn--fire', null, `sms:+1${digits}?&body=${encodeURIComponent(msg)}`);
    addBtn(t.sendDM, CONFIG.email || digits ? 'btn--chrome' : 'btn--fire', async () => { await copyText(msg); say(t.dmToast); }, `https://ig.me/m/${CONFIG.instagram}`);
    addBtn(t.copy, 'btn--ghost', async () => { say((await copyText(msg)) ? t.copied : msg); });

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    $('.modal__close', modal).focus();
  });
  form?.addEventListener('input', e => { if (e.target.classList.contains('invalid') && e.target.value.trim()) e.target.classList.remove('invalid'); });

  /* ---------- Start ---------- */
  const saved = store.get('ssh-lang');
  const auto = (navigator.languages || [navigator.language || 'en']).some(l => /^es\b/i.test(l)) ? 'es' : 'en';
  const fromUrl = new URLSearchParams(location.search).get('lang');
  setLang(fromUrl || saved || auto, false);
})();
