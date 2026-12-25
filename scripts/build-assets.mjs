// Builds every static SVG in assets/ from scripts/theme.mjs.
// Usage: node scripts/build-assets.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { T, FONT, MONO } from './theme.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(here, '..', 'assets');
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'stack'), { recursive: true });
const write = (name, svg) => fs.writeFileSync(path.join(OUT, name), svg);

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inner = file => fs.readFileSync(file, 'utf8')
  .replace(/<!--[\s\S]*?-->/g, '').replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')
  .replace(/<title>[\s\S]*?<\/title>/, '').trim();
// Simple Icons: filled 24×24 glyph. Lucide: stroked 24×24 glyph.
const brand = (n, x, y, size, color = T.accent) =>
  `<g transform="translate(${x},${y}) scale(${size / 24})" fill="${color}">${inner(path.join(here, 'icons/brand', n + '.svg'))}</g>`;
const ui = (n, x, y, size, color = T.accent, sw = 2) =>
  `<g transform="translate(${x},${y}) scale(${size / 24})" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${inner(path.join(here, 'icons/ui', n + '.svg'))}</g>`;

let seed = 11;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// Shared frame: rounded panel with a faint green hairline, same on every big asset.
const frameDefs = (W, H) => `<clipPath id="frame"><rect width="${W}" height="${H}" rx="20"/></clipPath>`;
const frameBorder = (W, H) => `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="20" fill="none" stroke="${T.border}" stroke-opacity=".28"/>`;

// Contribution-style square grid, a few cells breathing.
function cells(W, H, { step = 18, size = 13, density = .32, animated = 50 } = {}) {
  let s = '';
  const cols = Math.ceil(W / step), rows = Math.ceil(H / step);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const v = rnd();
    const lvl = v > density ? 0 : 1 + Math.floor(rnd() * 4);
    const fill = T.levels[lvl];
    const anim = lvl > 0 && rnd() < animated / (cols * rows * density)
      ? `<animate attributeName="fill" values="${fill};${T.levels[4]};${fill}" dur="${(2 + rnd() * 4).toFixed(1)}s" begin="${(rnd() * 5).toFixed(1)}s" repeatCount="indefinite"/>` : '';
    s += `<rect x="${c * step}" y="${r * step}" width="${size}" height="${size}" rx="3" fill="${fill}">${anim}</rect>`;
  }
  return s;
}

// ───────────────────────── HEADER ─────────────────────────
{
  const W = 1200, H = 380, CX = 960, CY = 190;
  const orbit = (names, r, dur, dir) => {
    const items = names.map((n, i) => {
      const a = (i / names.length) * Math.PI * 2 - Math.PI / 2;
      const x = (CX + r * Math.cos(a)).toFixed(1), y = (CY + r * Math.sin(a)).toFixed(1);
      return `<g transform="translate(${x},${y})"><g>
        <animateTransform attributeName="transform" type="rotate" from="0" to="${-dir * 360}" dur="${dur}s" repeatCount="indefinite"/>
        <circle r="24" fill="${T.bg}" stroke="${T.accent}" stroke-opacity=".45" stroke-width="1.5"/>
        ${brand(n, -12, -12, 24)}
      </g></g>`;
    }).join('\n');
    return `<circle cx="${CX}" cy="${CY}" r="${r}" fill="none" stroke="${T.accent}" stroke-opacity=".22" stroke-dasharray="2 8"/>
    <g><animateTransform attributeName="transform" type="rotate" from="0 ${CX} ${CY}" to="${dir * 360} ${CX} ${CY}" dur="${dur}s" repeatCount="indefinite"/>${items}</g>`;
  };
  const pill = (x, w, icon, txt) => `<g transform="translate(${x},304)">
    <rect width="${w}" height="34" rx="17" fill="${T.panel2}" stroke="${T.accent}" stroke-opacity=".35"/>
    ${ui(icon, 14, 9, 16)}
    <text x="38" y="22" font-size="14" font-weight="600" fill="${T.text}">${txt}</text></g>`;

  write('header.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
  ${frameDefs(W, H)}
  <filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="60"/></filter>
  <filter id="soft"><feGaussianBlur stdDeviation="10"/></filter>
  <linearGradient id="gridFade" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity=".5"/></linearGradient>
  <mask id="gridMask"><rect width="${W}" height="${H}" fill="url(#gridFade)"/></mask>
  <linearGradient id="name" x1="0" x2="1" spreadMethod="repeat">
    <stop offset="0" stop-color="${T.text}"/><stop offset=".45" stop-color="${T.text}"/><stop offset=".6" stop-color="${T.accentSoft}"/><stop offset=".75" stop-color="${T.text}"/><stop offset="1" stop-color="${T.text}"/>
    <animateTransform attributeName="gradientTransform" type="translate" values="-1 0;1 0" dur="5s" repeatCount="indefinite"/>
  </linearGradient>
  <radialGradient id="core"><stop offset="0" stop-color="${T.accentSoft}"/><stop offset="1" stop-color="${T.accentDeep}"/></radialGradient>
  <linearGradient id="edge" x1="0" x2="1"><stop offset="0" stop-color="${T.accent}" stop-opacity="0"/><stop offset=".5" stop-color="${T.accent}"/><stop offset="1" stop-color="${T.accent}" stop-opacity="0"/></linearGradient>
</defs>
<g clip-path="url(#frame)" font-family="${FONT}">
  <rect width="${W}" height="${H}" fill="${T.bg}"/>
  <g mask="url(#gridMask)">${cells(W, H)}</g>
  <g filter="url(#blur)">
    <circle cx="${CX}" cy="${CY}" r="150" fill="${T.accentDeep}" opacity=".45"><animate attributeName="r" values="130;170;130" dur="8s" repeatCount="indefinite"/></circle>
    <circle cx="120" cy="40" r="140" fill="${T.levels[2]}" opacity=".35"><animate attributeName="cx" values="80;260;80" dur="16s" repeatCount="indefinite"/></circle>
  </g>
  <rect width="680" height="${H}" fill="${T.bg}" opacity=".55" filter="url(#blur)"/>

  <g transform="translate(70,72)">
    <rect width="214" height="32" rx="16" fill="${T.panel2}" stroke="${T.accent}" stroke-opacity=".45"/>
    <circle cx="20" cy="16" r="4.5" fill="${T.accent}"><animate attributeName="opacity" values="1;.3;1" dur="1.6s" repeatCount="indefinite"/></circle>
    <circle cx="20" cy="16" r="4.5" fill="none" stroke="${T.accent}"><animate attributeName="r" values="4.5;11" dur="1.6s" repeatCount="indefinite"/><animate attributeName="opacity" values=".8;0" dur="1.6s" repeatCount="indefinite"/></circle>
    <text x="36" y="21" font-family="${MONO}" font-size="13" fill="${T.accentSoft}">open to collaborate</text>
  </g>
  <text x="72" y="152" font-size="22" fill="${T.muted}">Hi there, I'm</text>
  <text x="68" y="216" font-size="56" font-weight="800" letter-spacing="-1.2" fill="url(#name)">Mochamad Harris Reza</text>
  <text x="72" y="266" font-family="${MONO}" font-size="21" fill="${T.text}"><tspan fill="${T.accent}">~/</tspan> Full Stack Software Engineer</text>
  <rect x="440" y="248" width="10" height="23" fill="${T.accent}"><animate attributeName="opacity" values="1;0;1" dur="1s" repeatCount="indefinite" calcMode="discrete"/></rect>

  ${pill(70, 206, 'map-pin', 'Surabaya, Indonesia')}
  ${pill(288, 132, 'zap', '5+ years')}
  ${pill(432, 160, 'rocket', '20+ projects')}

  ${orbit(['flutter', 'postgresql', 'nodedotjs', 'typescript', 'docker', 'tailwindcss', 'php', 'dart'], 150, 50, -1)}
  ${orbit(['react', 'nextdotjs', 'laravel', 'go'], 88, 30, 1)}
  <circle cx="${CX}" cy="${CY}" r="42" fill="${T.accent}" opacity=".35" filter="url(#soft)"><animate attributeName="r" values="38;52;38" dur="3s" repeatCount="indefinite"/></circle>
  <circle cx="${CX}" cy="${CY}" r="38" fill="url(#core)"/>
  <text x="${CX}" y="${CY + 10}" text-anchor="middle" font-family="${MONO}" font-size="27" font-weight="700" fill="${T.bg}">&lt;/&gt;</text>
  <rect x="0" y="${H - 2}" width="${W}" height="2" fill="url(#edge)"/>
</g>
${frameBorder(W, H)}
</svg>
`);
}

// ───────────────────────── SOCIAL PILLS ─────────────────────────
for (const [file, icon, isUi, label] of [
  ['web', 'globe', true, 'harris.web.id'],
  ['linkedin', 'linkedin', false, 'LinkedIn'],
  ['instagram', 'instagram', false, 'Instagram'],
]) {
  const w = 56 + label.length * 8.6;
  write(`social-${file}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="40" viewBox="0 0 ${w} 40">
<rect x=".5" y=".5" width="${w - 1}" height="39" rx="20" fill="${T.panel}" stroke="${T.accent}" stroke-opacity=".4"/>
${isUi ? ui(icon, 16, 11, 18) : brand(icon, 16, 11, 18)}
<text x="44" y="25" font-family="${FONT}" font-size="14" font-weight="600" fill="${T.text}">${esc(label)}</text>
</svg>
`);
}

// ───────────────────────── SECTION TITLES ─────────────────────────
// No panel behind the text, just gold type. Two variants (dark / light page) so the
// title stays readable in both GitHub themes; the README picks one with <picture>.
const TITLE_INK = {
  dark: { text: '#f2cc60', num: '#a8801f', line: '#e3b341', sq: T.levels },
  light: { text: '#7a5700', num: '#a8801f', line: '#8a6510', sq: [T.lightLevels[0], '#e8c45c', '#c9971c', '#a8801f', '#8a6510'] },
};
for (const [file, num, title] of [
  ['stack', '01', 'Tech Stack'], ['projects', '02', 'Featured Projects'],
  ['stats', '03', 'GitHub Stats'], ['arcade', '04', 'Contribution Arcade'],
]) {
  for (const [mode, ink] of Object.entries(TITLE_INK)) {
    const W = 1200, H = 56, lineX = 92 + title.length * 14.5 + 20;
    write(`title-${file}-${mode}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs><linearGradient id="l" x1="0" x2="1"><stop offset="0" stop-color="${ink.line}" stop-opacity=".7"/><stop offset="1" stop-color="${ink.line}" stop-opacity="0"/></linearGradient></defs>
${[1, 2, 3, 4].map((l, i) => `<rect x="${4 + i * 11}" y="24" width="8" height="8" rx="2" fill="${ink.sq[l]}"/>`).join('')}
<text x="56" y="35" font-family="${MONO}" font-size="14" fill="${ink.num}" letter-spacing="1">${num}</text>
<text x="92" y="37" font-family="${FONT}" font-size="26" font-weight="800" fill="${ink.text}">${title}</text>
<rect x="${lineX}" y="28" width="${W - lineX - 4}" height="1.5" fill="url(#l)"/>
<rect y="25.5" width="6" height="6" rx="1.5" fill="${ink.line}"><animate attributeName="x" values="${lineX};${W - 6}" dur="5s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="5s" repeatCount="indefinite"/></rect>
</svg>
`);
  }
}

// ───────────────────────── PROJECT CARDS ─────────────────────────
const tagRow = (tags, x0, y) => {
  let x = x0;
  return tags.map(t => {
    const w = t.length * 7.4 + 22;
    const s = `<g transform="translate(${x},${y})"><rect width="${w}" height="24" rx="6" fill="${T.levels[1]}" fill-opacity=".6" stroke="${T.accent}" stroke-opacity=".3"/><text x="${w / 2}" y="16.5" text-anchor="middle" font-family="${MONO}" font-size="11.5" fill="${T.accentSoft}">${esc(t)}</text></g>`;
    x += w + 8;
    return s;
  }).join('');
};
const live = (x, y) => `<g transform="translate(${x},${y})">
  <circle r="4" fill="${T.accent}"><animate attributeName="opacity" values="1;.3;1" dur="1.4s" repeatCount="indefinite"/></circle>
  <circle r="4" fill="none" stroke="${T.accent}"><animate attributeName="r" values="4;11" dur="1.4s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;0" dur="1.4s" repeatCount="indefinite"/></circle>
  <text x="12" y="4" font-family="${MONO}" font-size="11" font-weight="700" letter-spacing="1.5" fill="${T.accent}">LIVE</text></g>`;

// The project's real site logo (scripts/icons/projects), nested as its own <svg>.
// Gradient ids get the file name as a prefix so several logos can share one card.
const logo = (n, x, y, size) => fs.readFileSync(path.join(here, 'icons/projects', n + '.svg'), 'utf8')
  .trim().replace(/<svg\b/, `<svg x="${x}" y="${y}" width="${size}" height="${size}"`).replace(/\s(width|height)="32"(?=[^<]*viewBox|\s*>)/g, '')
  .replace(/\bid="/g, `id="${n}-`).replace(/url\(#/g, `url(#${n}-`);

// OSTAVU logos are round, so their hairline ring is too. `square` keeps the rounded box.
function card({ file, title, host, desc, tags, W = 590, extra = '', square = false }) {
  const H = 230;
  write(`card-${file}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${FONT}">
<defs>
  ${frameDefs(W, H)}
</defs>
<g clip-path="url(#frame)">
  <rect width="${W}" height="${H}" fill="${T.panel}"/>
  ${square ? `<rect x="28" y="28" width="64" height="64" rx="18" fill="none" stroke="${T.accent}" stroke-opacity=".35"/>` : `<circle cx="60" cy="60" r="32" fill="none" stroke="${T.accent}" stroke-opacity=".35"/>`}
  ${logo(file, 32, 32, 56)}
  <text x="104" y="56" font-size="24" font-weight="800" fill="${T.text}">${esc(title)}</text>
  <text x="104" y="78" font-family="${MONO}" font-size="12.5" fill="${T.muted}">${esc(host)}</text>
  ${live(W - 74, 50)}
  <text x="32" y="128" font-size="14.5" fill="${T.text}" fill-opacity=".85">${esc(desc[0])}</text>
  <text x="32" y="150" font-size="14.5" fill="${T.text}" fill-opacity=".85">${esc(desc[1])}</text>
  ${tagRow(tags, 32, 178)}
  ${ui('arrow-up-right', W - 56, 178, 24)}
  ${extra}
</g>
${frameBorder(W, H)}
</svg>
`);
}

// Wide portfolio card gets a mini browser mock on the right.
const browser = (() => {
  const x = 680, y = 30, w = 390, h = 170;
  const bars = [[24, 40, 220], [24, 64, 300], [24, 88, 260]];
  const sq = Array.from({ length: 4 * 18 }, (_, i) => {
    const c = i % 18, r = Math.floor(i / 18);
    const lvl = rnd() < .4 ? 1 + Math.floor(rnd() * 4) : 0;
    return `<rect x="${24 + c * 19}" y="${110 + r * 13}" width="15" height="10" rx="2" fill="${T.levels[lvl]}"/>`;
  }).join('');
  return `<g transform="translate(${x},${y})">
    <rect width="${w}" height="${h}" rx="12" fill="${T.bg}" stroke="${T.accent}" stroke-opacity=".3"/>
    <path d="M0 28.5H${w}" stroke="${T.accent}" stroke-opacity=".2"/>
    ${[2, 3, 4].map((l, i) => `<rect x="${14 + i * 14}" y="10" width="8" height="8" rx="2" fill="${T.levels[l]}"/>`).join('')}
    <rect x="70" y="7" width="${w - 90}" height="14" rx="7" fill="${T.panel2}"/>
    <text x="84" y="18" font-family="${MONO}" font-size="10" fill="${T.muted}">https://harris.web.id</text>
    ${bars.map(([bx, by, bw], i) => `<rect x="${bx}" y="${by}" width="${bw}" height="10" rx="5" fill="${i ? T.levels[1] : T.accentDeep}"><animate attributeName="width" values="${bw};${bw * .7};${bw}" dur="${3 + i}s" repeatCount="indefinite"/></rect>`).join('')}
    ${sq}
  </g>`;
})();

// Wide OSTAVU card: the seven products around the parent mark, with one gold dot going round.
const PRODUCTS = ['ostamedika', 'ostalab', 'ostakarya', 'ostaniaga', 'ostalaman', 'ostarestu', 'ostawidya'];
const orbitPath = (cx, cy, rx, ry) => `M${cx} ${cy - ry}A${rx} ${ry} 0 0 1 ${cx} ${cy + ry}A${rx} ${ry} 0 0 1 ${cx} ${cy - ry}Z`;
const orbitProducts = (() => {
  const cx = 875, cy = 115, rx = 170, ry = 70, size = 44, dur = 21;
  const items = PRODUCTS.map((n, i) => {
    const a = (i / PRODUCTS.length) * Math.PI * 2 - Math.PI / 2;
    const x = (cx + rx * Math.cos(a)).toFixed(1), y = (cy + ry * Math.sin(a)).toFixed(1);
    // Each logo swells a little as the dot passes behind it.
    return `<g transform="translate(${x},${y})"><g>
      <animateTransform attributeName="transform" type="scale" values="1.12;1;1;1.12" keyTimes="0;.06;.94;1" dur="${dur}s" begin="${(i * dur / PRODUCTS.length - dur).toFixed(2)}s" repeatCount="indefinite"/>
      <circle r="${size / 2 + 5}" fill="${T.panel}"/>${logo(n, -size / 2, -size / 2, size)}</g></g>`;
  }).join('\n');
  const ring = orbitPath(cx, cy, rx, ry);
  return `<path d="${ring}" fill="none" stroke="${T.accent}" stroke-opacity=".3" stroke-dasharray="2 7"/>
    <circle r="4.5" fill="${T.accentSoft}"><animateMotion path="${ring}" dur="${dur}s" repeatCount="indefinite" calcMode="linear"/></circle>
    ${items}
    ${logo('ostavu', cx - 30, cy - 30, 60)}`;
})();

// Wide Ostamedika card: one patient (the gold dot) going through the four desks on a heartbeat line.
const GLYPH4 = {
  register: '<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4V2.8h6V4M9 10.5h6M9 15h4"/>',
  clinic: '<path d="M12 20.5C6 16.4 3 13 3 9.2A4.7 4.7 0 0 1 12 7a4.7 4.7 0 0 1 9 2.2c0 3.8-3 7.2-9 11.3Z"/><path d="M12 10v5M9.5 12.5h5"/>',
  pharmacy: '<rect x="2.6" y="8" width="18.8" height="8" rx="4" transform="rotate(-45 12 12)"/><path d="m9.2 9.2 5.6 5.6"/>',
  billing: '<path d="M5 2.8v18.4l2.4-1.7 2.3 1.7 2.3-1.7 2.3 1.7 2.3-1.7 2.4 1.7V2.8l-2.4 1.7-2.3-1.7L12 4.5 9.7 2.8 7.4 4.5Z"/><path d="M9 9.5h6M9 13.5h4"/>',
};
const journey = (() => {
  const y = 106, stops = [712, 826, 940, 1054], dur = 9;
  const beat = x => `H${x + 41}l5 -5 6 22 9 -40 8 32 5 -9H${x + 114}`;
  const line = `M${stops[0]} ${y}${stops.slice(0, 3).map(beat).join('')}`;
  const reach = [0, .28, .56, .84];
  return `<path d="${line}" fill="none" stroke="${T.accent}" stroke-opacity=".4" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
    <circle r="5" fill="${T.accentSoft}"><animateMotion path="${line}" dur="${dur}s" keyPoints="0;0;1;1" keyTimes="0;.02;.86;1" calcMode="linear" repeatCount="indefinite"/></circle>
    ${stops.map((x, i) => `<g transform="translate(${x},${y})">
      <circle r="25" fill="${T.bg}" stroke="${T.accent}" stroke-opacity=".45" stroke-width="1.5"/>
      <circle r="25" fill="${T.accent}" opacity="0"><animate attributeName="opacity" values="0;0;.26;.26;0" keyTimes="0;${Math.max(.001, reach[i])};${(reach[i] + .03).toFixed(2)};.96;1" dur="${dur}s" repeatCount="indefinite"/></circle>
      <g transform="translate(-13,-13) scale(${26 / 24})" fill="none" stroke="${T.accentSoft}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${Object.values(GLYPH4)[i]}</g>
      <text y="52" text-anchor="middle" font-family="${MONO}" font-size="12.5" fill="${T.muted}">${Object.keys(GLYPH4)[i]}</text></g>`).join('\n')}`;
})();

card({ file: 'portfolio', title: 'harris.web.id', host: '↗ harris.web.id', W: 1200, square: true,
  desc: ['Personal portfolio, blog, guestbook & mini-games —', 'with its own Harris AI chatbot.'], tags: ['Next.js', 'Prisma', 'PostgreSQL'], extra: browser });
card({ file: 'ostavu', title: 'OSTAVU', host: '↗ ostavu.vercel.app', W: 1200,
  desc: ['My startup: seven products for hospitals, labs, HR,', 'retail, websites, weddings & online classes.'], tags: ['Next.js', 'Flutter', 'PostgreSQL'], extra: orbitProducts });
card({ file: 'ostamedika', title: 'Ostamedika', host: '↗ harris-simrs.vercel.app', W: 1200,
  desc: ['Hospital system: registration, medical records,', 'pharmacy, wards & billing, plus a patient app.'], tags: ['Next.js', 'PostgreSQL', 'Flutter'], extra: journey });
card({ file: 'ostalab', title: 'Ostalab', host: '↗ harris-simlab.vercel.app',
  desc: ['Lab system: barcoded samples, critical-value alerts,', 'two-step validation, online results & queue display.'], tags: ['Next.js', 'PostgreSQL', 'Barcode'] });
card({ file: 'ostakarya', title: 'Ostakarya', host: '↗ harris-hris.vercel.app',
  desc: ['HRIS: face attendance with liveness & geofence,', 'leave & overtime approvals, BPJS / PPh 21 payroll.'], tags: ['Next.js', 'Supabase', 'RLS'] });
card({ file: 'ostaniaga', title: 'Ostaniaga', host: '↗ harris-pos.vercel.app',
  desc: ['Online/offline POS & back office for multi-branch', 'stores: barcode, QRIS, Bluetooth printing.'], tags: ['Flutter', 'Next.js', 'QRIS'] });
card({ file: 'ostalaman', title: 'Ostalaman', host: '↗ harris-cms.vercel.app',
  desc: ['Company-website CMS: 24 section types, 8 business', 'templates, drag-and-drop menus & AI translation.'], tags: ['Next.js', 'Prisma', 'AI'] });
card({ file: 'ostarestu', title: 'Ostarestu', host: '↗ harris-wedding-os.vercel.app',
  desc: ['Wedding planner: budget, guests, WhatsApp invites,', 'live RSVP, seating & QR check-in + AI assistant.'], tags: ['Next.js', 'Realtime', 'AI'] });
card({ file: 'ostawidya', title: 'Ostawidya', host: '↗ harris-learnplay.vercel.app',
  desc: ['Gamified LMS: courses, XP & streaks, CBT / CPNS', 'tryouts, QR live quiz & verifiable certificates.'], tags: ['Next.js', 'Gamification', 'AI Tutor'] });

// ───────────────────────── TECH STACK TILES ─────────────────────────
// Logos keep their original brand colors (devicon, as on harris.web.id).
// The few whose originals are too dark for the panel use a Simple Icons glyph instead.
const devicon = (n, x, y, size) => fs.readFileSync(path.join(here, 'icons/devicon', n + '.svg'), 'utf8')
  .replace(/<\?xml[^>]*>/, '').replace(/<!--[\s\S]*?-->/g, '').trim()
  .replace(/<svg\b[^>]*?(viewBox="[^"]*")[^>]*>/, `<svg x="${x}" y="${y}" width="${size}" height="${size}" $1>`);
// Logo only: no panel, no label. Logos that are black or white in their original
// form would vanish on one of GitHub's themes, so those get a -dark / -light pair
// that the README picks with <picture>.
const BOX = 60, LOGO = 44, OFF = (BOX - LOGO) / 2;
const logoSvg = inner => `<svg xmlns="http://www.w3.org/2000/svg" width="${BOX}" height="${BOX}" viewBox="0 0 ${BOX} ${BOX}">${inner}</svg>\n`;
const STACK = [
  'html5', 'css3', 'javascript', 'typescript', 'react', 'nextjs', 'vuejs', 'tailwindcss', 'sass',
  'nodejs', 'php', 'laravel', 'codeigniter', 'go', 'python', 'prisma', 'wordpress', 'flutter',
  'dart', 'postgresql', 'mysql', 'mongodb', 'firebase', 'docker', 'amazonwebservices', 'vercel', 'git',
];
// Simple Icons glyph + color where devicon's original is unusable on a bare page:
// wordmark-only / too dark (WordPress, AWS), or pure black/white (Next.js, Prisma, Vercel),
// which would vanish on one of GitHub's themes — those use a neutral gray visible on both.
const GLYPH = {
  wordpress: ['wordpress', '#3b9fd8'], amazonwebservices: ['amazonwebservices', '#ff9900'],
  nextjs: ['nextdotjs', '#6e7681'], prisma: ['prisma', '#6e7681'], vercel: ['vercel', '#6e7681'],
};
for (const n of STACK) {
  const g = GLYPH[n];
  write(`stack/${n}.svg`, logoSvg(g ? brand(g[0], OFF, OFF, LOGO, g[1]) : devicon(n, OFF, OFF, LOGO)));
}

// ───────────────────────── FOOTER ─────────────────────────
{
  const W = 1200, H = 150;
  write('footer.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>${frameDefs(W, H)}
  <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".9"/></linearGradient>
  <mask id="m"><rect width="${W}" height="${H}" fill="url(#fade)"/></mask>
</defs>
<g clip-path="url(#frame)">
  <rect width="${W}" height="${H}" fill="${T.bg}"/>
  <g mask="url(#m)">${cells(W, H, { density: .45, animated: 80 })}</g>
  <rect y="${H - 54}" width="${W}" height="54" fill="${T.bg}" opacity=".7"/>
  <text x="${W / 2}" y="${H - 22}" text-anchor="middle" font-family="${MONO}" font-size="15" fill="${T.text}">thanks for stopping by <tspan fill="${T.accent}">·</tspan> harris.web.id <tspan fill="${T.accent}">·</tspan> built in Surabaya</text>
</g>
${frameBorder(W, H)}
</svg>
`);
}

console.log('assets built →', OUT);
