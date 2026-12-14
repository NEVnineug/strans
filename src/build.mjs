// Static site generator for Strans Service. Run: node src/build.mjs
// Output: docs/ (ready for GitHub Pages or any static hosting).
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  SITE, NETWORK, TRUCK_BRANDS, DISMANTLE_BRANDS, LOCATIONS, GROUPS,
  SERVICES, SERVICE_ORDER, ZF, FAQ,
} from './data.mjs';
import { logo, icon, truck, HOTSPOTS } from './svg.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'docs');
const VERSION = Date.now().toString(36);

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const canonical = (path) => `${SITE.domain}${SITE.basePath}${path === '/' ? '' : path}`;

// ---------- shared fragments ----------
const ctx = (depth) => {
  const r = depth ? '../'.repeat(depth) : './';
  return {
    r,
    home: r,
    svc: (slug) => `${r}sto/${slug}/`,
    contacts: `${r}kontakty/`,
    asset: (p) => `${r}assets/${p}`,
  };
};

const head = (c, { title, description, path, jsonld = [], ogType = 'website' }) => `<!DOCTYPE html>
<html lang="uk">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<script>document.documentElement.classList.add('js')</script>
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical(path)}">
<meta name="theme-color" content="#111418">
<meta property="og:type" content="${ogType}">
<meta property="og:locale" content="uk_UA">
<meta property="og:site_name" content="Strans Service">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical(path)}">
<meta property="og:image" content="${SITE.domain}${SITE.basePath}/assets/img/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${c.asset('img/favicon.svg')}" type="image/svg+xml">
<link rel="apple-touch-icon" href="${c.asset('img/apple-touch-icon.png')}">
<link rel="preload" href="${c.asset('fonts/onest-cyr.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${c.asset('css/main.css')}?v=${VERSION}">
<script defer src="${c.asset('js/main.js')}?v=${VERSION}"></script>
${jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join('\n')}
</head>`;

const serviceMenu = (c, current) => SERVICE_ORDER.map((slug) => {
  const s = SERVICES[slug];
  return `<li><a class="dd__link${slug === current ? ' is-current' : ''}" href="${c.svc(slug)}"${slug === current ? ' aria-current="page"' : ''}>
    <span class="dd__icon">${icon(s.icon)}</span>
    <span><strong>${esc(s.navName || s.name)}</strong><small>${esc(s.short)}</small></span></a></li>`;
}).join('');

const header = (c, { current = '', active = '' } = {}) => `
<a class="skip" href="#main">Перейти до змісту</a>
<header class="hdr" data-header>
  <div class="wrap hdr__in">
    <a class="hdr__logo" href="${c.home}" aria-label="Strans Service — на головну">${logo('light')}</a>
    <nav class="nav" id="site-nav" aria-label="Головна навігація" data-nav>
      <ul class="nav__list">
        <li class="nav__item nav__item--dd" data-dd>
          <button class="nav__link${active === 'services' ? ' is-active' : ''}" type="button" aria-expanded="false" aria-controls="dd-services" data-dd-toggle>
            Послуги ${icon('chevron', 'nav__chev')}
          </button>
          <div class="dd" id="dd-services">
            <ul class="dd__grid">${serviceMenu(c, current)}</ul>
            <div class="dd__foot">
              <span>Не знаєте, що саме потрібно?</span>
              <button class="link-arrow" type="button" data-open-lead data-service="Консультація">Опишіть проблему — підкажемо ${icon('arrow')}</button>
            </div>
          </div>
        </li>
        <li class="nav__item"><a class="nav__link${current === 'remont-kpp' ? ' is-active' : ''}" href="${c.svc('remont-kpp')}">КПП · ZF</a></li>
        <li class="nav__item"><a class="nav__link" href="${c.home}#zapchastyny">Запчастини</a></li>
        <li class="nav__item"><a class="nav__link" href="${c.home}#adresy">Адреси СТО</a></li>
        <li class="nav__item"><a class="nav__link${active === 'contacts' ? ' is-active' : ''}" href="${c.contacts}"${active === 'contacts' ? ' aria-current="page"' : ''}>Контакти</a></li>
      </ul>
      <div class="nav__mobile">
        <a class="nav__phone" href="tel:${SITE.hotline.tel}">${icon('phone')}<span><small>Гаряча лінія · ${SITE.hotline.hours}</small>${SITE.hotline.label}</span></a>
        <button class="btn btn--brand btn--block" type="button" data-open-lead>Записатися на СТО</button>
      </div>
    </nav>
    <div class="hdr__actions">
      <a class="hdr__phone" href="tel:${SITE.hotline.tel}"><small>Гаряча лінія · Пн–Пт 9–18</small><span>${SITE.hotline.label}</span></a>
      <button class="btn btn--brand btn--sm hdr__cta" type="button" data-open-lead>Записатися</button>
      <button class="hdr__burger" type="button" aria-controls="site-nav" aria-expanded="false" aria-label="Відкрити меню" data-burger>
        <span></span><span></span><span></span>
      </button>
    </div>
  </div>
</header>`;

const serviceOptions = (selected = '') => ['Консультація', ...SERVICE_ORDER.map((s) => SERVICES[s].name), 'Ремонт причепа / напівпричепа']
  .map((n) => `<option${n === selected ? ' selected' : ''}>${esc(n)}</option>`).join('');

let formSeq = 0;
const leadForm = ({ variant = 'full', service = '', submit = 'Записатися на СТО', dark = false } = {}) => {
  const id = `f${++formSeq}`;
  const full = variant === 'full';
  return `
<form class="lead lead--${variant}${dark ? ' lead--dark' : ''}" data-lead novalidate>
  <div class="lead__fields">
    <div class="field">
      <label for="${id}-phone">Телефон <span aria-hidden="true">*</span></label>
      <input id="${id}-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+38 (0__) ___-__-__" required aria-describedby="${id}-phone-err">
      <p class="field__err" id="${id}-phone-err" aria-live="polite"></p>
    </div>
    <div class="field">
      <label for="${id}-name">Ім’я</label>
      <input id="${id}-name" name="name" type="text" autocomplete="given-name" placeholder="Як до вас звертатися">
    </div>
    ${variant !== 'mini' ? `
    <div class="field">
      <label for="${id}-service">Послуга</label>
      <div class="select"><select id="${id}-service" name="service" data-service-select>${serviceOptions(service)}</select>${icon('chevron')}</div>
    </div>
    <div class="field">
      <label for="${id}-loc">СТО</label>
      <div class="select"><select id="${id}-loc" name="location">
        <option>Черляни (Львівщина)</option><option>Київ</option><option>Підкажіть найзручнішу</option>
      </select>${icon('chevron')}</div>
    </div>` : `<input type="hidden" name="service" value="${esc(service || 'Консультація')}">`}
    ${full ? `
    <div class="field field--wide">
      <label for="${id}-msg">Марка авто та що турбує</label>
      <textarea id="${id}-msg" name="message" rows="3" placeholder="Напр.: MAN TGX, важко перемикаються передачі"></textarea>
    </div>` : ''}
  </div>
  <input type="text" name="company" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
  <div class="lead__submit">
    <button class="btn btn--brand btn--lg" type="submit"><span>${esc(submit)}</span>${icon('arrow')}</button>
    <p class="lead__legal">Передзвонимо в робочий час. Натискаючи кнопку, ви погоджуєтеся на обробку персональних даних.</p>
  </div>
  <div class="lead__done" hidden>
    <div class="lead__done-ic">${icon('check')}</div>
    <p class="lead__done-t">Дякуємо, заявку прийнято!</p>
    <p>Менеджер Strans Service зв’яжеться з вами найближчим часом у робочий час (${SITE.hotline.hours}). Якщо питання термінове — телефонуйте: <a href="tel:${SITE.hotline.tel}">${SITE.hotline.label}</a></p>
  </div>
</form>`;
};

const leadModal = () => `
<dialog class="modal" id="lead-modal" aria-labelledby="lead-modal-title">
  <div class="modal__box">
    <button class="modal__close" type="button" aria-label="Закрити" data-close-modal>${icon('close')}</button>
    <p class="eyebrow">Strans Service</p>
    <h2 class="modal__title" id="lead-modal-title">Запис на СТО</h2>
    <p class="modal__lead">Залиште телефон — менеджер передзвонить, уточнить задачу та підбере зручний час.</p>
    ${leadForm({ variant: 'modal', submit: 'Чекаю дзвінка' })}
  </div>
</dialog>`;

const footer = (c) => `
<footer class="ftr">
  <div class="wrap">
    <div class="ftr__top">
      <div class="ftr__brand">
        <a href="${c.home}" aria-label="Strans Service — на головну">${logo('light')}</a>
        <p>СТО національної мережі Strans: ремонт і обслуговування вантажних авто, автобусів, причепів та спецтехніки.</p>
        <a class="ftr__hot" href="tel:${SITE.hotline.tel}"><small>Гаряча лінія · ${SITE.hotline.hours}</small>${SITE.hotline.label}</a>
      </div>
      <nav class="ftr__col" aria-label="Послуги">
        <p class="ftr__h">Послуги</p>
        <ul>${SERVICE_ORDER.map((s) => `<li><a href="${c.svc(s)}">${esc(SERVICES[s].navName || SERVICES[s].name)}</a></li>`).join('')}</ul>
      </nav>
      <div class="ftr__col">
        <p class="ftr__h">Адреси СТО</p>
        <ul class="ftr__locs">${LOCATIONS.map((l) => `<li><strong>${esc(l.city)}</strong>${esc(l.address)}<br><a href="tel:${l.phones[0].tel}">${l.phones[0].label}</a></li>`).join('')}</ul>
        <p class="ftr__sched">${SITE.schedule.map(([d, t]) => `${d}: ${t}`).join(' · ')}</p>
      </div>
      <nav class="ftr__col" aria-label="Мережа Strans">
        <p class="ftr__h">Мережа Strans</p>
        <ul>
          <li><a href="https://strans.ua/">Магазини TIR-запчастин</a></li>
          <li><a href="https://strans-shop.com.ua/">Інтернет-магазин</a></li>
          <li><a href="https://strans.ua/sale-tir">Продаж TIR</a></li>
          <li><a href="https://strans.ua/kompaniia">Про компанію</a></li>
          <li><a href="https://strans.ua/kompaniia/sertyfikaty">Сертифікати</a></li>
          <li><a href="https://strans.ua/kompaniia/novyny">Новини</a></li>
          <li><a href="https://strans.ua/vakansii">Вакансії</a></li>
        </ul>
      </nav>
    </div>
    <div class="ftr__bot">
      <p>© ${new Date().getFullYear()} Strans. Довіра · Якість · Успіх</p>
      <a href="${c.contacts}">Усі контакти</a>
    </div>
  </div>
</footer>
<div class="mbar" data-mbar>
  <a class="mbar__call" href="tel:${SITE.hotline.tel}">${icon('phone')}<span>Подзвонити</span></a>
  <button class="mbar__cta" type="button" data-open-lead>${icon('calendar')}<span>Записатися на СТО</span></button>
</div>
${leadModal()}
</body>
</html>`;

const breadcrumbs = (c, items) => `
<nav class="crumbs" aria-label="Хлібні крихти">
  <ol>${items.map(([name, href], i) => `<li>${href && i < items.length - 1 ? `<a href="${href}">${esc(name)}</a>` : `<span aria-current="page">${esc(name)}</span>`}</li>`).join('')}</ol>
</nav>`;

const locationCards = (c, { compact = false } = {}) => `
<div class="locs${compact ? ' locs--compact' : ''}">
  ${LOCATIONS.map((l, i) => `
  <article class="loc reveal" style="--d:${i * 80}ms">
    <div class="loc__head">
      <span class="loc__idx">0${i + 1}</span>
      <div>
        <p class="loc__city">${esc(l.city)}</p>
        <h3 class="loc__title">${esc(l.address)}</h3>
        <p class="loc__region">${esc(l.region)}</p>
      </div>
    </div>
    <ul class="loc__meta">
      <li>${icon('wrench')}<span>${esc(l.note)}</span></li>
      <li>${icon('clock')}<span>${SITE.schedule.map(([d, t]) => `${d} ${t}`).join(' · ')}</span></li>
    </ul>
    <div class="loc__phones">
      ${l.phones.map((p) => `<a href="tel:${p.tel}">${p.label}</a>`).join('')}
      ${l.extraPhone ? `<a class="loc__extra" href="tel:${l.extraPhone.tel}"><small>${esc(l.extraPhone.caption)}</small>${l.extraPhone.label}</a>` : ''}
    </div>
    <div class="loc__actions">
      <button class="btn btn--brand" type="button" data-open-lead data-location="${l.id === 'kyiv' ? 'Київ' : 'Черляни (Львівщина)'}">Записатися сюди</button>
      <a class="btn btn--ghost" href="${l.map}" target="_blank" rel="noopener">${icon('route')} Маршрут</a>
    </div>
  </article>`).join('')}
</div>`;

const ctaFinal = (c, { service = '', title = 'Запишіться на СТО — ми передзвонимо', text = 'Залиште телефон, і менеджер Strans Service уточнить задачу, підкаже послугу та узгодить зручний час візиту.' } = {}) => `
<section class="cta-final" id="zapys" aria-labelledby="cta-title">
  <div class="wrap cta-final__in">
    <div class="cta-final__copy">
      <p class="eyebrow eyebrow--light">Запис на ремонт</p>
      <h2 class="h2" id="cta-title">${title}</h2>
      <p class="cta-final__text">${text}</p>
      <ul class="cta-final__contacts">
        <li><a href="tel:${SITE.hotline.tel}">${icon('phone')}<span><small>Гаряча лінія · ${SITE.hotline.hours}</small>${SITE.hotline.label}</span></a></li>
        ${LOCATIONS.map((l) => `<li><a href="tel:${l.phones[0].tel}">${icon('pin')}<span><small>СТО ${esc(l.city)}</small>${l.phones[0].label}</span></a></li>`).join('')}
      </ul>
    </div>
    <div class="cta-final__form">${leadForm({ variant: 'full', service, dark: true })}</div>
  </div>
</section>`;

const page = (c, meta, body, opts = {}) => `${head(c, meta)}
<body class="${opts.bodyClass || ''}">
${header(c, opts)}
<main id="main">
${body}
</main>
${footer(c)}`;

// ---------- JSON-LD ----------
const orgLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Strans',
  url: SITE.domain,
  slogan: 'Довіра · Якість · Успіх',
  contactPoint: [{ '@type': 'ContactPoint', telephone: SITE.hotline.tel, contactType: 'customer service', areaServed: 'UA', availableLanguage: 'uk' }],
};
const repairLd = LOCATIONS.map((l) => ({
  '@context': 'https://schema.org',
  '@type': 'AutoRepair',
  name: l.title,
  parentOrganization: { '@type': 'Organization', name: 'Strans', url: SITE.domain },
  url: canonical('/'),
  telephone: l.phones.map((p) => p.tel),
  address: { '@type': 'PostalAddress', streetAddress: l.geo.street, addressLocality: l.geo.locality, addressRegion: l.geo.region, addressCountry: 'UA' },
  openingHoursSpecification: [
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '08:00', closes: '18:00' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '08:00', closes: '15:00' },
  ],
}));
const faqLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
};

// ---------- reusable sections ----------
const brandsBand = () => `
<div class="brands" aria-label="Марки, з якими працюємо">
  ${TRUCK_BRANDS.map((b) => `<span>${b}</span>`).join('')}
</div>`;

const zfBlock = (c, { onService = false } = {}) => `
<section class="zf" id="zf" aria-labelledby="zf-title">
  <div class="wrap zf__in">
    <div class="zf__copy reveal">
      <p class="eyebrow eyebrow--light">Трансмісія</p>
      <h2 class="h2" id="zf-title">Авторизований партнер ZF з обслуговування</h2>
      <p class="zf__lead">Ремонт АКПП виконують сертифіковані спеціалісти СТО, які пройшли навчання в професійних сервісних центрах Європи.</p>
      <ul class="ticks ticks--light">
        <li>${icon('check')}<span>Діагностика, поточний і капітальний ремонт АКПП</span></li>
        <li>${icon('check')}<span>Гарантія <strong>1 рік</strong> на капітальний ремонт</span></li>
        <li>${icon('check')}<span>Демонтаж і монтаж — із заміною масла, сальників і прокладок</span></li>
      </ul>
      ${onService ? `<button class="btn btn--brand btn--lg" type="button" data-open-lead data-service="Ремонт КПП">Записатися на діагностику КПП ${icon('arrow')}</button>`
        : `<div class="btn-row"><a class="btn btn--brand btn--lg" href="${c.svc('remont-kpp')}">Ремонт КПП та АКПП ${icon('arrow')}</a><button class="btn btn--ghost-light btn--lg" type="button" data-open-lead data-service="Ремонт КПП">Записатися</button></div>`}
    </div>
    <div class="zf__spec reveal" style="--d:120ms">
      <div class="spec">
        <p class="spec__h">ZF-ECOMAT</p>
        <ul>${ZF.ecomat.map((m) => `<li>${m}</li>`).join('')}</ul>
      </div>
      <div class="spec">
        <p class="spec__h">ZF-ECOMAT 2</p>
        <ul>${ZF.ecomat2.map((m) => `<li>${m}</li>`).join('')}</ul>
      </div>
      <div class="zf__warranty">
        <span class="zf__num">1</span>
        <span>рік гарантії<br>на капітальний<br>ремонт АКПП</span>
      </div>
    </div>
  </div>
</section>`;

const partsBlock = (c) => `
<section class="parts section" id="zapchastyny" aria-labelledby="parts-title">
  <div class="wrap">
    <div class="sec-head sec-head--split reveal">
      <div>
        <p class="eyebrow">Перевага мережі</p>
        <h2 class="h2" id="parts-title">Запчастини не доведеться шукати</h2>
      </div>
      <p class="sec-head__text">Strans Service — частина національної мережі TIR-запчастин Strans. Понад 50 000 найменувань і доставка запчастин по Україні протягом 24 годин.</p>
    </div>
    <div class="parts__grid">
      <article class="pcard pcard--big reveal">
        <p class="pcard__num">${NETWORK.stores}</p>
        <h3>магазинів TIR-запчастин по Україні</h3>
        <p>Понад 50 000 найменувань для вантажівок, причепів і напівпричепів та доставка по Україні протягом ${NETWORK.delivery}.</p>
        <a class="link-arrow" href="https://strans.ua/">Каталог і магазини Strans ${icon('arrow')}</a>
      </article>
      <article class="pcard reveal" style="--d:80ms">
        <span class="pcard__ic">${icon('truck')}</span>
        <h3>Власні TIR-розборки</h3>
        <p>Регулярно розбираємо вантажівки без пробігу по Україні:</p>
        <p class="pcard__tags">${DISMANTLE_BRANDS.map((b) => `<span>${b}</span>`).join('')}</p>
      </article>
      <article class="pcard reveal" style="--d:160ms">
        <span class="pcard__ic">${icon('shield')}</span>
        <h3>Офіційні дистрибуції</h3>
        <p>Strans — офіційний дилер і дистриб’ютор багатьох виробників, зокрема:</p>
        <p class="pcard__tags">${NETWORK.distributors.map((b) => `<span>${b}</span>`).join('')}</p>
      </article>
    </div>
  </div>
</section>`;

const trailersBlock = (c) => `
<section class="trailers section section--tight" aria-labelledby="tr-title">
  <div class="wrap trailers__in reveal">
    <div>
      <p class="eyebrow">Не лише тягачі</p>
      <h2 class="h3" id="tr-title">Причепи та напівпричепи</h2>
    </div>
    <ul class="trailers__list">
      <li>${icon('check')}Діагностика та капітальний ремонт причепів і напівпричепів</li>
      <li>${icon('check')}Діагностика й повний ремонт ходової частини</li>
      <li>${icon('check')}Гальмівна, пневмо- та електросистеми</li>
    </ul>
    <button class="btn btn--dark" type="button" data-open-lead data-service="Ремонт причепа / напівпричепа">Записати причіп ${icon('arrow')}</button>
  </div>
</section>`;

const relatedBlock = (c, slugs) => `
<section class="section section--paper" aria-labelledby="rel-title">
  <div class="wrap">
    <div class="sec-head reveal"><p class="eyebrow">Разом з цим часто потрібно</p><h2 class="h2" id="rel-title">Інші послуги СТО</h2></div>
    <div class="rel">
      ${slugs.map((s, i) => `<a class="rel__item reveal" style="--d:${i * 70}ms" href="${c.svc(s)}">
        <span class="rel__ic">${icon(SERVICES[s].icon)}</span>
        <span class="rel__name">${esc(SERVICES[s].name)}</span>
        <span class="rel__text">${esc(SERVICES[s].short)}</span>
        <span class="rel__go">${icon('arrow')}</span>
      </a>`).join('')}
    </div>
  </div>
</section>`;

// ---------- pages ----------
function buildHome() {
  const c = ctx(0);
  const hotspots = HOTSPOTS.map((h, i) => `
    <a class="hs hs--${h.pos}" href="${c.svc(h.slug)}" aria-label="${esc(h.label)} — ${esc(SERVICES[h.slug].name)}" style="--x:${(h.x / 10).toFixed(2)}%;--y:${(h.y / 4.8).toFixed(2)}%" data-part="${SERVICES[h.slug].part}">
      <span class="hs__dot"><span>${i + 1}</span></span>
      <span class="hs__label">${esc(h.label)}</span>
    </a>`).join('');

  const groups = GROUPS.map((g, gi) => `
    <div class="sgroup reveal" style="--d:${gi * 70}ms">
      <div class="sgroup__head">
        <span class="sgroup__num">0${gi + 1}</span>
        <h3 class="sgroup__title">${esc(g.title)}</h3>
        <p class="sgroup__text">${esc(g.text)}</p>
      </div>
      <ul class="sgroup__list">
        ${g.items.map((slug) => {
          const s = SERVICES[slug];
          return `<li><a class="srow" href="${c.svc(slug)}">
            <span class="srow__ic">${icon(s.icon)}</span>
            <span class="srow__body"><span class="srow__name">${esc(s.name)}</span><span class="srow__text">${esc(s.short)}</span></span>
            <span class="srow__go" aria-hidden="true">${icon('arrow')}</span>
          </a></li>`;
        }).join('')}
      </ul>
    </div>`).join('');

  const body = `
<section class="hero" aria-labelledby="hero-title">
  <div class="wrap hero__in">
    <div class="hero__top">
      <p class="eyebrow eyebrow--light hero__eyebrow"><span class="dot-live" aria-hidden="true"></span>СТО національної мережі Strans · Львівщина та Київ</p>
      <h1 class="hero__title" id="hero-title">Ремонтуємо вантажівки.<br><span>Запчастини — з&nbsp;власної мережі.</span></h1>
    </div>
    <div class="hero__copy">
      <p class="hero__lead">Двигуни, КПП та ZF, ходова й шиномонтаж, відновлення після ДТП і фарбування у власній малярній камері — для вантажних авто, автобусів, причепів і спецтехніки.</p>
      <div class="hero__actions">
        <button class="btn btn--brand btn--lg" type="button" data-open-lead>Записатися на СТО ${icon('arrow')}</button>
        <a class="hero__call" href="tel:${SITE.hotline.tel}">${icon('phone')}<span><small>Гаряча лінія · ${SITE.hotline.hours}</small>${SITE.hotline.label}</span></a>
      </div>
    </div>
    <div class="hero__visual">
      <div class="schematic" data-schematic>
        ${truck()}
        ${hotspots}
      </div>
      <p class="schematic__cap">${icon('wrench')} Оберіть вузол — покажемо, що ми з ним робимо</p>
      <ol class="schematic__legend">
        ${HOTSPOTS.map((h, i) => `<li><a href="${c.svc(h.slug)}"><span>${i + 1}</span>${esc(h.label)}</a></li>`).join('')}
      </ol>
    </div>
  </div>
</section>

<section class="facts" aria-label="Strans Service у цифрах">
  <div class="wrap facts__in">
    <div class="fact reveal"><span class="fact__n">15+</span><span class="fact__t">років ремонтуємо вантажні авто</span></div>
    <div class="fact reveal" style="--d:60ms"><span class="fact__n">ZF</span><span class="fact__t">авторизований партнер з обслуговування</span></div>
    <div class="fact reveal" style="--d:120ms"><span class="fact__n">${NETWORK.stores}</span><span class="fact__t">магазинів TIR-запчастин Strans</span></div>
    <div class="fact reveal" style="--d:180ms"><span class="fact__n">1&nbsp;рік</span><span class="fact__t">гарантії на капремонт АКПП</span></div>
  </div>
</section>

<section class="section" id="posluhy" aria-labelledby="svc-title">
  <div class="wrap">
    <div class="sec-head sec-head--split reveal">
      <div>
        <p class="eyebrow">Послуги СТО</p>
        <h2 class="h2" id="svc-title">Повний цикл обслуговування вантажівок</h2>
      </div>
      <p class="sec-head__text">Від діагностики до фарбування — усе в мережі Strans Service. Оберіть послугу або залиште заявку — підкажемо, з чого почати.</p>
    </div>
    <div class="sgroups">${groups}</div>
  </div>
</section>

<section class="band" aria-label="Швидка заявка">
  <div class="wrap band__in reveal">
    <div class="band__copy">
      <h2 class="h3">Не впевнені, яка послуга потрібна?</h2>
      <p>Залиште номер — менеджер розпитає про симптоми та запише на діагностику.</p>
    </div>
    ${leadForm({ variant: 'mini', submit: 'Передзвоніть мені', service: 'Консультація' })}
  </div>
</section>

${zfBlock(c)}
${partsBlock(c)}

<section class="section section--tight section--paper" aria-labelledby="brands-title">
  <div class="wrap">
    <div class="sec-head reveal"><p class="eyebrow">Марки</p><h2 class="h3" id="brands-title">Ремонтуємо двигуни вантажівок європейських марок</h2></div>
    ${brandsBand()}
  </div>
</section>

${trailersBlock(c)}

<section class="section section--paper" aria-labelledby="steps-title">
  <div class="wrap">
    <div class="sec-head reveal"><p class="eyebrow">Як це працює</p><h2 class="h2" id="steps-title">Від заявки до ремонту — 4 кроки</h2></div>
    <ol class="steps">
      <li class="step reveal"><span class="step__n">01</span><h3>Заявка або дзвінок</h3><p>Залиште телефон на сайті чи зателефонуйте на гарячу лінію або напряму на СТО.</p></li>
      <li class="step reveal" style="--d:70ms"><span class="step__n">02</span><h3>Уточнюємо задачу</h3><p>Менеджер розпитає про авто й проблему та узгодить час візиту на зручну СТО.</p></li>
      <li class="step reveal" style="--d:140ms"><span class="step__n">03</span><h3>Діагностика</h3><p>Перед ремонтом визначаємо несправність — обсяг робіт залежить від стану авто.</p></li>
      <li class="step reveal" style="--d:210ms"><span class="step__n">04</span><h3>Ремонт і запчастини</h3><p>Виконуємо роботи; потрібні деталі — з мережі Strans та власних TIR-розборок.</p></li>
    </ol>
  </div>
</section>

<section class="section" id="adresy" aria-labelledby="loc-title">
  <div class="wrap">
    <div class="sec-head sec-head--split reveal">
      <div><p class="eyebrow">Адреси</p><h2 class="h2" id="loc-title">Дві СТО Strans Service</h2></div>
      <p class="sec-head__text">Обирайте найзручнішу — у Львівській області або в Києві. Перед візитом радимо зателефонувати, щоб узгодити час.</p>
    </div>
    ${locationCards(c)}
  </div>
</section>

<section class="section section--paper" id="faq" aria-labelledby="faq-title">
  <div class="wrap faq">
    <div class="faq__aside reveal">
      <p class="eyebrow">Питання та відповіді</p>
      <h2 class="h2" id="faq-title">Часті запитання</h2>
      <p>Не знайшли відповіді? Зателефонуйте на гарячу лінію — <a href="tel:${SITE.hotline.tel}">${SITE.hotline.label}</a>.</p>
    </div>
    <div class="faq__list">
      ${FAQ.map(([q, a], i) => `<details class="qa reveal" style="--d:${i * 40}ms"${i === 0 ? ' open' : ''}><summary>${esc(q)}<span class="qa__ic" aria-hidden="true"></span></summary><div class="qa__a"><p>${esc(a)}</p></div></details>`).join('')}
    </div>
  </div>
</section>

${ctaFinal(c)}`;

  return page(c, {
    title: 'СТО для вантажівок Strans Service — ремонт двигунів, КПП, ходової | Львівщина, Київ',
    description: 'СТО національної мережі Strans: ремонт двигунів і КПП (авторизований партнер ZF), діагностика ходової, шиномонтаж, відновлення після ДТП, малярна камера, мийка. Запчастини з мережі 60+ магазинів.',
    path: '/',
    jsonld: [orgLd, ...repairLd, faqLd],
  }, body, { bodyClass: 'is-home' });
}

function extraBlock(c, s) {
  if (s.extra === 'brands') return `
<section class="section section--tight section--paper" aria-labelledby="b-title">
  <div class="wrap">
    <div class="sec-head reveal"><p class="eyebrow">Марки</p><h2 class="h3" id="b-title">Ремонтуємо двигуни вантажівок</h2></div>
    ${brandsBand()}
  </div>
</section>`;
  if (s.extra === 'zf') return zfBlock(c, { onService: true });
  if (s.extra === 'trailers') return trailersBlock(c);
  if (s.extra === 'booth') return `
<section class="quote section section--tight" aria-label="Про малярну камеру">
  <div class="wrap quote__in reveal">
    <p class="quote__mark" aria-hidden="true">“</p>
    <blockquote>
      <p>Рівномірність і довговічність покриття залежать від чистоти в камері, правильної температури та рівня вологості. Тому фарбуємо лише у власній малярній камері.</p>
    </blockquote>
    <ul class="quote__facts">
      <li>${icon('clock')}Швидкі терміни виконання</li>
      <li>${icon('spray')}Широкий вибір професійних ЛФМ</li>
      <li>${icon('wrench')}Сучасне обладнання</li>
    </ul>
  </div>
</section>`;
  return '';
}

function buildService(slug) {
  const c = ctx(2);
  const s = SERVICES[slug];
  const path = `/${slug}`;
  const works = s.works.map(([t, d], i) => `
    <li class="work reveal" style="--d:${i * 50}ms">
      <span class="work__n">${String(i + 1).padStart(2, '0')}</span>
      <div><h3>${esc(t)}</h3><p>${esc(d)}</p></div>
    </li>`).join('');

  const body = `
<section class="phero" aria-labelledby="p-title">
  <div class="wrap">
    ${breadcrumbs(c, [['СТО', c.home], ['Послуги', `${c.home}#posluhy`], [s.name]])}
    <div class="phero__in">
      <div class="phero__copy">
        <p class="eyebrow eyebrow--light"><span class="phero__ic">${icon(s.icon)}</span>Strans Service · СТО</p>
        <h1 class="phero__title" id="p-title">${esc(s.h1)}</h1>
        <p class="phero__lead">${esc(s.lead)}</p>
        <ul class="phero__hl">${s.highlights.map((h) => `<li>${icon('check')}${esc(h)}</li>`).join('')}</ul>
        <div class="phero__contacts">
          <a href="tel:${SITE.hotline.tel}">${icon('phone')}<span><small>Гаряча лінія · ${SITE.hotline.hours}</small>${SITE.hotline.label}</span></a>
          <a href="#adresy">${icon('pin')}<span><small>2 СТО</small>Черляни · Київ</span></a>
        </div>
      </div>
      <aside class="phero__form" aria-label="Заявка на послугу">
        <p class="phero__form-t">Онлайн-запис на СТО</p>
        <p class="phero__form-s">Залиште телефон — передзвонимо, уточнимо задачу та узгодимо час візиту.</p>
        ${leadForm({ variant: 'side', service: s.name, submit: 'Записатися' })}
      </aside>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="w-title">
  <div class="wrap works-wrap">
    <div class="sec-head works-head reveal">
      <p class="eyebrow">${esc(s.name)}</p>
      <h2 class="h2" id="w-title">${esc(s.worksTitle)}</h2>
      ${s.note ? `<p class="note">${icon('chat')}<span>${esc(s.note)}</span></p>` : ''}
      <button class="btn btn--dark" type="button" data-open-lead data-service="${esc(s.name)}">Обговорити мій випадок ${icon('arrow')}</button>
    </div>
    <ol class="works${s.works.length === 1 ? ' works--single' : ''}">${works}</ol>
  </div>
</section>

${extraBlock(c, s)}

<section class="why section section--tight" aria-labelledby="why-title">
  <div class="wrap">
    <h2 class="visually-hidden" id="why-title">Чому Strans Service</h2>
    <div class="why__grid">
      <div class="why__item reveal">${icon('wrench')}<p><strong>15+ років</strong> ремонтуємо вантажні авто</p></div>
      <div class="why__item reveal" style="--d:60ms">${icon('parts')}<p><strong>${NETWORK.stores} магазинів</strong> запчастин Strans і доставка за ${NETWORK.delivery}</p></div>
      <div class="why__item reveal" style="--d:120ms">${icon('truck')}<p><strong>Власні TIR-розборки</strong> вантажівок без пробігу по Україні</p></div>
      <div class="why__item reveal" style="--d:180ms">${icon('pin')}<p><strong>2 СТО</strong> у Львівській обл. та Києві</p></div>
    </div>
  </div>
</section>

${relatedBlock(c, s.related)}

<section class="section" id="adresy" aria-labelledby="loc-title">
  <div class="wrap">
    <div class="sec-head reveal"><p class="eyebrow">Де нас знайти</p><h2 class="h2" id="loc-title">Адреси СТО</h2></div>
    ${locationCards(c, { compact: true })}
  </div>
</section>

${ctaFinal(c, { service: s.name, title: `${s.name}: запишіться — ми передзвонимо` })}`;

  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: s.name,
      description: s.metaDescription,
      serviceType: s.name,
      areaServed: 'UA',
      provider: repairLd.map(({ '@context': _, ...rest }) => rest),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'СТО', item: canonical('/') },
        { '@type': 'ListItem', position: 2, name: s.name, item: canonical(path) },
      ],
    },
  ];
  return page(c, { title: s.metaTitle, description: s.metaDescription, path, jsonld: ld }, body, { current: slug, active: slug === 'remont-kpp' ? '' : 'services' });
}

function buildContacts() {
  const c = ctx(1);
  const body = `
<section class="phero phero--short" aria-labelledby="c-title">
  <div class="wrap">
    ${breadcrumbs(c, [['СТО', c.home], ['Контакти']])}
    <div class="phero__in phero__in--contacts">
      <div class="phero__copy">
        <p class="eyebrow eyebrow--light">Контакти</p>
        <h1 class="phero__title" id="c-title">Зв’яжіться з&nbsp;Strans Service</h1>
        <p class="phero__lead">Телефонуйте на гарячу лінію або напряму на СТО. Або залиште заявку — ми передзвонимо.</p>
      </div>
      <a class="hotline-card" href="tel:${SITE.hotline.tel}">
        <small>Гаряча лінія · ${SITE.hotline.hours}</small>
        <strong>${SITE.hotline.label}</strong>
        <span>${icon('phone')} Зателефонувати</span>
      </a>
    </div>
  </div>
</section>

<section class="section" id="adresy" aria-labelledby="loc-title">
  <div class="wrap">
    <div class="sec-head reveal"><p class="eyebrow">Адреси</p><h2 class="h2" id="loc-title">СТО Strans Service</h2></div>
    ${locationCards(c)}
    <p class="muted-note">Магазини запчастин Strans по всій Україні — на <a href="https://strans.ua/kontakty">strans.ua/kontakty</a>.</p>
  </div>
</section>

${ctaFinal(c)}`;
  return page(c, {
    title: 'Контакти СТО Strans Service — Черляни (Львівщина), Київ',
    description: 'Адреси та телефони СТО Strans Service: с. Черляни, вул. Польова, 17 (Львівська обл.) та Київ, вул. Будіндустрії, 7. Гаряча лінія +38 067 845 15 05.',
    path: '/kontakty',
    jsonld: [orgLd, ...repairLd],
  }, body, { active: 'contacts' });
}

function build404() {
  // GitHub Pages serves 404.html at any missing URL, so use absolute paths
  // from the site root (override with BASE=/ or BASE=/sto/ when building).
  const base = process.env.BASE || '/strans/';
  const c = { ...ctx(0), r: base, home: base, contacts: `${base}kontakty/`, svc: (slug) => `${base}sto/${slug}/`, asset: (p) => `${base}assets/${p}` };
  const body = `
<section class="phero phero--404" aria-labelledby="e-title">
  <div class="wrap">
    <p class="e404">404</p>
    <h1 class="phero__title" id="e-title">Сторінку не знайдено</h1>
    <p class="phero__lead">Можливо, адресу змінено. Перейдіть на головну або оберіть послугу.</p>
    <div class="btn-row"><a class="btn btn--brand btn--lg" href="${c.home}">На головну</a><button class="btn btn--ghost-light btn--lg" type="button" data-open-lead>Записатися на СТО</button></div>
  </div>
</section>`;
  return page(c, { title: 'Сторінку не знайдено — Strans Service', description: 'Сторінку не знайдено.', path: '/404' }, body);
}

// ---------- write ----------
const write = (rel, html) => {
  const file = join(OUT, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html.replace(/\n\s*\n/g, '\n'));
};

write('index.html', buildHome());
for (const slug of SERVICE_ORDER) write(`sto/${slug}/index.html`, buildService(slug));
write('kontakty/index.html', buildContacts());
write('404.html', build404().replace('<head>', '<head>\n<meta name="robots" content="noindex">'));

const urls = ['/', ...SERVICE_ORDER.map((s) => `/${s}`), '/kontakty'];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${canonical(u)}</loc><changefreq>monthly</changefreq><priority>${u === '/' ? '1.0' : '0.8'}</priority></url>`).join('\n')}
</urlset>
`);
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${canonical('/sitemap.xml')}\n`);
writeFileSync(join(OUT, '.nojekyll'), '');
console.log(`Built ${urls.length + 1} pages → docs/`);
