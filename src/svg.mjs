// Inline SVG assets: logo wordmark, icon sprite, truck schematic.

// NOTE: wordmark is a typographic stand-in. Replace with the official Strans
// logo file (assets/img/logo.svg) once it is exported from the brand source.
export const logo = (variant = 'light') => `
<svg class="logo logo--${variant}" viewBox="0 0 172 40" role="img" aria-label="Strans Service" xmlns="http://www.w3.org/2000/svg">
  <rect x="0" y="4" width="32" height="32" rx="3" fill="var(--brand)"/>
  <path d="M22.5 13.2c-1.4-1.3-3.4-2-5.6-2-3.6 0-6 1.9-6 4.7 0 2.9 2.3 3.9 5.4 4.6 2.2.5 3 .9 3 1.8 0 1-.9 1.6-2.6 1.6-1.8 0-3.5-.7-4.9-2l-2 2.6c1.7 1.6 4.2 2.5 6.8 2.5 3.9 0 6.3-1.9 6.3-4.9 0-2.8-2-3.9-5.4-4.7-2.2-.5-3-.9-3-1.7s.8-1.4 2.2-1.4c1.4 0 2.9.6 4 1.6l1.8-2.7z" fill="#fff"/>
  <text x="42" y="25" class="logo__word">STRANS</text>
  <text x="43" y="37" class="logo__sub">SERVICE · СТО</text>
</svg>`;

const ICONS = {
  engine: '<path d="M4 10h3l2-2h5l1 2h3v2h2v5h-2v2h-4l-2 2H8l-2-2H4z"/><path d="M9 8V5h5"/><path d="M1 12v4M4 14H1"/>',
  gearbox: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/><circle cx="12" cy="12" r="7"/>',
  axle: '<circle cx="5" cy="12" r="3"/><circle cx="19" cy="12" r="3"/><path d="M8 12h8"/><path d="M5 5v2M19 5v2M5 17v2M19 17v2"/>',
  tire: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v5M12 16v5M3 12h5M16 12h5"/>',
  body: '<path d="M3 17V8l4-4h8v13"/><path d="M15 9h4l2 3v5h-6"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/><path d="m8 8 3 3M11 8l-3 3"/>',
  spray: '<path d="M7 9h6v12H7z"/><path d="M9 9V6h2v3"/><path d="M15 4h.01M18 3h.01M18 6h.01M21 4h.01M21 8h.01M15 7h.01"/>',
  wash: '<path d="M3 15h18v4H3z"/><path d="M6 15V9l3-3h6l3 3v6"/><path d="M8 3v1M12 2v2M16 3v1"/><circle cx="7" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
  snow: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="m9 4 3 2 3-2M9 20l3-2 3 2M4 10.5l3.5-.5-1-3.5M20 13.5l-3.5.5 1 3.5M4 13.5l3.5.5-1 3.5M20 10.5l-3.5-.5 1-3.5"/>',
  phone: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  pin: '<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check: '<path d="m5 12 4.5 4.5L19 7"/>',
  shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  parts: '<path d="M3 7l9-4 9 4-9 4z"/><path d="M3 7v10l9 4 9-4V7"/><path d="M12 11v10"/>',
  truck: '<path d="M2 6h11v10H2z"/><path d="M13 9h4l4 4v3h-8"/><circle cx="6" cy="17.5" r="2"/><circle cx="17" cy="17.5" r="2"/>',
  route: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7"/>',
  menu: '<path d="M3 7h18M3 12h18M3 17h18"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3 17.8 6.2 21l6.3-6.3a4 4 0 0 0 5.2-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8M8 13h5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
};

export const icon = (name, cls = '') =>
  `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`;

// Hotspots on the truck schematic → service pages.
// x/y are in the SVG viewBox (1000 × 480).
export const HOTSPOTS = [
  { slug: 'paint-booth', label: 'Фарбування', x: 282, y: 62, pos: 'l' },
  { slug: 'zapravka-avtokondytsioneriv', label: 'Кондиціонер', x: 262, y: 164, pos: 'l' },
  { slug: 'remont-dvyhuna', label: 'Двигун', x: 232, y: 270, pos: 'l' },
  { slug: 'remont-kpp', label: 'КПП / АКПП', x: 336, y: 286, pos: 'r' },
  { slug: 'vidnovlennia-pislia-dtp', label: 'Після ДТП', x: 140, y: 334, pos: 'l' },
  { slug: 'diahnostyka-khodovoi-ta-heometriia-kolis', label: 'Ходова і геометрія', x: 250, y: 374, pos: 'b' },
  { slug: 'shynomontazh', label: 'Шиномонтаж', x: 712, y: 374, pos: 'b' },
  { slug: 'avtomyika', label: 'Мийка', x: 790, y: 168, pos: 'r' },
];

const wheel = (cx, id) => `
  <g id="${id}" class="t-part">
    <circle cx="${cx}" cy="374" r="46" class="t-tyre"/>
    <circle cx="${cx}" cy="374" r="27" class="t-line"/>
    <circle cx="${cx}" cy="374" r="8" class="t-line"/>
    ${[0, 60, 120, 180, 240, 300].map((a) => {
      const r = (a * Math.PI) / 180;
      return `<circle cx="${(cx + 17 * Math.cos(r)).toFixed(1)}" cy="${(374 + 17 * Math.sin(r)).toFixed(1)}" r="2" class="t-fill"/>`;
    }).join('')}
  </g>`;

export const truck = () => `
<svg class="truck" viewBox="0 0 1000 480" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
  <defs>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M40 0H0V40" fill="none" class="t-grid"/>
    </pattern>
    <linearGradient id="fadeR" x1="0" x2="1">
      <stop offset=".72" stop-color="#fff" stop-opacity="1"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <mask id="fadeMask"><rect width="1000" height="480" fill="url(#fadeR)"/></mask>
    <radialGradient id="gridFade" cx="45%" cy="55%" r="60%">
      <stop offset=".35" stop-color="#fff" stop-opacity="1"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
    <mask id="gridMask"><rect width="1000" height="480" fill="url(#gridFade)"/></mask>
  </defs>
  <rect width="1000" height="480" fill="url(#grid)" mask="url(#gridMask)"/>
  <g mask="url(#fadeMask)">
    <!-- trailer -->
    <g id="p-trailer" class="t-part">
      <rect x="470" y="40" width="620" height="252" rx="4" class="t-body"/>
      ${Array.from({ length: 10 }, (_, i) => `<path d="M${530 + i * 56} 52V280" class="t-thin"/>`).join('')}
      <path d="M470 292H1090" class="t-line"/>
      <rect x="470" y="292" width="620" height="10" class="t-line"/>
      <path d="M880 302V378M870 384h22" class="t-line"/>
    </g>
    <!-- fifth wheel & chassis -->
    <rect x="590" y="304" width="120" height="12" rx="3" class="t-line"/>
    <rect x="150" y="318" width="720" height="18" rx="2" class="t-body"/>
    <!-- driveline (hidden) -->
    <path d="M362 292 L596 360" class="t-hidden"/>
    <!-- fuel tank -->
    <rect x="392" y="340" width="130" height="48" rx="12" class="t-body"/>
    <path d="M420 340v48M494 340v48" class="t-thin"/>
    <!-- exhaust -->
    <rect x="368" y="58" width="12" height="252" rx="6" class="t-line"/>
    <!-- cab -->
    <g id="p-cab" class="t-part">
      <path d="M170 98 C200 60 262 40 352 36 L362 36 L362 92" class="t-body"/>
      <path d="M132 318 L120 152 Q118 104 160 98 L350 92 Q362 92 362 104 L362 318 Z" class="t-body"/>
      <rect x="190" y="118" width="142" height="182" rx="6" class="t-line"/>
      <path d="M300 214h20" class="t-line"/>
      <path d="M124 222h26M125 242h26M126 262h26M127 282h26" class="t-thin"/>
      <path d="M122 140 L98 132" class="t-line"/>
      <rect x="84" y="116" width="14" height="56" rx="3" class="t-line"/>
    </g>
    <g id="p-window" class="t-part">
      <path d="M204 130H318V198H214Q204 198 204 188Z" class="t-glass"/>
    </g>
    <g id="p-engine" class="t-part">
      <rect x="168" y="238" width="132" height="74" rx="8" class="t-hidden"/>
      <path d="M186 238v-10h40v10M246 238v-14h30v14" class="t-hidden"/>
    </g>
    <g id="p-gearbox" class="t-part">
      <path d="M300 254 L362 266 L362 300 L300 308 Z" class="t-hidden"/>
    </g>
    <g id="p-bumper" class="t-part">
      <rect x="110" y="318" width="74" height="34" rx="4" class="t-body"/>
      <rect x="122" y="296" width="30" height="12" rx="2" class="t-line"/>
    </g>
    <!-- wheel arches -->
    <path d="M188 340 A62 62 0 0 1 312 340" class="t-line"/>
    <path d="M538 340 A62 62 0 0 1 662 340 M650 340 A62 62 0 0 1 774 340" class="t-line"/>
    ${wheel(250, 'p-front-wheel')}
    <g>${wheel(600, 'p-rear-wheel-a')}</g>
    <g id="p-rear-wheel" class="t-part">${wheel(712, 'p-rear-wheel-b')}</g>
  </g>
  <!-- ground & measure ticks -->
  <path d="M20 421H980" class="t-line"/>
  ${Array.from({ length: 25 }, (_, i) => `<path d="M${40 + i * 40} 421v${i % 5 === 0 ? 12 : 6}" class="t-thin"/>`).join('')}
</svg>`;
