/* Strans Service — interactions. No dependencies. */
(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mqDesktop = window.matchMedia('(min-width: 1081px)');

  // Where leads are sent. Set <html data-lead-endpoint="https://..."> or
  // window.STRANS_LEAD_ENDPOINT before this script to connect a CRM / webhook.
  const LEAD_ENDPOINT = document.documentElement.dataset.leadEndpoint || window.STRANS_LEAD_ENDPOINT || '';

  /* ---------- UTM capture ---------- */
  const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid'];
  try {
    const qs = new URLSearchParams(location.search);
    UTM_KEYS.forEach((k) => { if (qs.get(k)) sessionStorage.setItem(k, qs.get(k)); });
  } catch (e) { /* storage unavailable */ }
  const getUtm = () => {
    const o = {};
    try { UTM_KEYS.forEach((k) => { const v = sessionStorage.getItem(k); if (v) o[k] = v; }); } catch (e) { /* noop */ }
    return o;
  };

  /* ---------- header ---------- */
  const hdr = $('[data-header]');
  const onScroll = () => hdr && hdr.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- mobile nav ---------- */
  const burger = $('[data-burger]');
  const nav = $('[data-nav]');
  const setNav = (open) => {
    if (!burger || !nav) return;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
  };
  burger && burger.addEventListener('click', () => setNav(burger.getAttribute('aria-expanded') !== 'true'));
  nav && nav.addEventListener('click', (e) => { if (e.target.closest('a')) setNav(false); });
  mqDesktop.addEventListener('change', () => setNav(false));

  /* ---------- dropdown ---------- */
  $$('[data-dd]').forEach((item) => {
    const btn = $('[data-dd-toggle]', item);
    let t;
    const set = (open) => { item.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', String(open)); };
    btn.addEventListener('click', () => set(!item.classList.contains('is-open')));
    item.addEventListener('mouseenter', () => { if (!mqDesktop.matches) return; clearTimeout(t); set(true); });
    item.addEventListener('mouseleave', () => { if (!mqDesktop.matches) return; t = setTimeout(() => set(false), 160); });
    item.addEventListener('focusout', (e) => { if (mqDesktop.matches && !item.contains(e.relatedTarget)) set(false); });
    document.addEventListener('click', (e) => { if (mqDesktop.matches && !item.contains(e.target)) set(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && item.classList.contains('is-open')) { set(false); btn.focus(); } });
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav && nav.classList.contains('is-open')) { setNav(false); burger.focus(); } });

  /* ---------- modal ---------- */
  const modal = $('#lead-modal');
  const openModal = (opts = {}) => {
    if (!modal) return;
    setNav(false);
    const form = $('form', modal);
    if (form.classList.contains('is-done')) resetForm(form);
    const svc = $('[name="service"]', form);
    if (svc && opts.service) {
      const opt = Array.from(svc.options).find((o) => o.text === opts.service);
      if (opt) svc.value = opt.text;
    } else if (svc && !opts.keep) svc.selectedIndex = defaultServiceIndex(svc);
    const loc = $('[name="location"]', form);
    if (loc && opts.location) loc.value = opts.location;
    if (typeof modal.showModal === 'function') modal.showModal(); else modal.setAttribute('open', '');
    document.body.classList.add('modal-open');
    setTimeout(() => { const f = $('input[name="phone"]', form); f && f.focus(); }, 60);
    track('lead_modal_open', { service: svc ? svc.value : '' });
  };
  const closeModal = () => { if (!modal) return; if (modal.open && modal.close) modal.close(); else modal.removeAttribute('open'); };
  const pageService = document.querySelector('.phero__form [name="service"]');
  const defaultServiceIndex = (svc) => {
    if (!pageService) return 0;
    const i = Array.from(svc.options).findIndex((o) => o.text === pageService.value);
    return i < 0 ? 0 : i;
  };
  if (modal) {
    modal.addEventListener('close', () => document.body.classList.remove('modal-open'));
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
    $$('[data-close-modal]', modal).forEach((b) => b.addEventListener('click', closeModal));
  }
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-open-lead]');
    if (!t) return;
    e.preventDefault();
    openModal({ service: t.dataset.service, location: t.dataset.location });
  });

  /* ---------- phone mask ---------- */
  const toLocal = (v) => {
    let d = String(v).replace(/\D/g, '');
    if (d.startsWith('380')) d = d.slice(2);
    else if (d.startsWith('38')) d = d.slice(2);
    while (d.startsWith('00')) d = d.slice(1);
    if (d && d[0] !== '0') d = '0' + d;
    return d.slice(0, 10);
  };
  const fmt = (l) => {
    if (!l) return '';
    let s = '+38 (' + l.slice(0, 3);
    if (l.length > 3) s += ') ' + l.slice(3, 6);
    if (l.length > 6) s += '-' + l.slice(6, 8);
    if (l.length > 8) s += '-' + l.slice(8, 10);
    return s;
  };
  $$('input[name="phone"]').forEach((inp) => {
    inp.addEventListener('input', () => { inp.value = fmt(toLocal(inp.value)); clearErr(inp); });
    inp.addEventListener('focus', () => { if (!inp.value) inp.value = '+38 (0'; });
    inp.addEventListener('blur', () => { if (toLocal(inp.value).length <= 1) inp.value = ''; });
  });

  /* ---------- forms ---------- */
  const fieldOf = (inp) => inp.closest('.field');
  const setErr = (inp, msg) => {
    const f = fieldOf(inp); if (!f) return;
    f.classList.add('is-invalid'); inp.setAttribute('aria-invalid', 'true');
    const p = $('.field__err', f); if (p) p.textContent = msg;
  };
  const clearErr = (inp) => {
    const f = fieldOf(inp); if (!f) return;
    f.classList.remove('is-invalid'); inp.removeAttribute('aria-invalid');
    const p = $('.field__err', f); if (p) p.textContent = '';
  };
  const resetForm = (form) => {
    form.reset();
    form.classList.remove('is-done');
    $('.lead__done', form).hidden = true;
    $$('.field', form).forEach((f) => f.classList.remove('is-invalid'));
  };

  const track = (event, data = {}) => {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event, ...data });
  };

  $$('form[data-lead]').forEach((form) => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const phone = $('input[name="phone"]', form);
      const local = toLocal(phone.value);
      if (local.length !== 10) {
        setErr(phone, local.length ? 'Перевірте номер: потрібно 10 цифр, напр. 067 123 45 67' : 'Вкажіть номер телефону — ми передзвонимо');
        phone.focus();
        return;
      }
      if ($('input[name="company"]', form).value) return; // honeypot

      const fd = new FormData(form);
      const payload = {
        phone: '+38' + local,
        name: (fd.get('name') || '').toString().trim(),
        service: (fd.get('service') || '').toString(),
        location: (fd.get('location') || '').toString(),
        message: (fd.get('message') || '').toString().trim(),
        page: location.href,
        title: document.title,
        ts: new Date().toISOString(),
        ...getUtm(),
      };

      const btn = $('button[type="submit"]', form);
      btn.disabled = true; btn.classList.add('is-loading');
      try {
        if (LEAD_ENDPOINT) {
          const res = await fetch(LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
          if (!res.ok) throw new Error('HTTP ' + res.status);
        } else {
          console.info('[Strans Service] Lead endpoint is not configured. Payload:', payload);
        }
        form.classList.add('is-done');
        const done = $('.lead__done', form);
        done.hidden = false;
        done.setAttribute('tabindex', '-1');
        done.focus({ preventScroll: true });
        track('lead_submit', { service: payload.service, location: payload.location });
      } catch (err) {
        setErr(phone, 'Не вдалося надіслати заявку. Спробуйте ще раз або зателефонуйте на гарячу лінію.');
      } finally {
        btn.disabled = false; btn.classList.remove('is-loading');
      }
    });
  });

  // Track phone clicks as micro-conversions
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="tel:"]');
    if (a) track('phone_click', { phone: a.getAttribute('href').slice(4) });
  });

  /* ---------- reveal on scroll ---------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  /* ---------- truck schematic ---------- */
  const sch = $('[data-schematic]');
  if (sch) {
    const spots = $$('.hs', sch);
    const partEl = (name) => sch.querySelector('#p-' + name);
    const hot = (spot, on) => {
      spot.classList.toggle('is-hot', on);
      const p = partEl(spot.dataset.part);
      p && p.classList.toggle('is-hot', on);
    };
    let idx = -1; let timer = null; let userActive = false;
    const clearAll = () => spots.forEach((s) => hot(s, false));
    const cycle = () => {
      if (userActive) return;
      clearAll();
      idx = (idx + 1) % spots.length;
      hot(spots[idx], true);
    };
    spots.forEach((s) => {
      const on = () => { userActive = true; clearAll(); hot(s, true); };
      const off = () => { hot(s, false); userActive = false; };
      s.addEventListener('mouseenter', on); s.addEventListener('focus', on);
      s.addEventListener('mouseleave', off); s.addEventListener('blur', off);
    });
    if (!reduceMotion && 'IntersectionObserver' in window) {
      new IntersectionObserver(([en]) => {
        if (en.isIntersecting && !timer) { cycle(); timer = setInterval(cycle, 2200); }
        else if (!en.isIntersecting && timer) { clearInterval(timer); timer = null; clearAll(); }
      }, { threshold: 0.3 }).observe(sch);
    }
  }

  /* ---------- mobile sticky bar: hide when a form is on screen ---------- */
  const mbar = $('[data-mbar]');
  if (mbar && 'IntersectionObserver' in window) {
    const visible = new Set();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => (en.isIntersecting ? visible.add(en.target) : visible.delete(en.target)));
      mbar.classList.toggle('is-hidden', visible.size > 0);
    }, { threshold: 0.15 });
    $$('.cta-final__form, .phero__form, .hero__actions, .ftr').forEach((el) => io.observe(el));
  }

  /* ---------- FAQ: one open at a time ---------- */
  const qas = $$('.qa');
  qas.forEach((d) => d.addEventListener('toggle', () => {
    if (d.open) qas.forEach((o) => { if (o !== d) o.open = false; });
  }));
})();
