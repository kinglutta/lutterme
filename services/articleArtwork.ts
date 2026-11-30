import { Category } from '../types';

/**
 * Lightweight, locally generated artwork for syndicated headlines that arrive
 * without a usable publisher image. Nothing is invented: the artwork is
 * clearly labelled as LUTTERME-generated and uses only the story category.
 */

type Palette = {
  base: string;
  accent: string;
  glow: string;
  label: string;
};

const palettes: Record<Category, Palette> = {
  [Category.News]: {
    base: '#071a17',
    accent: '#e11d2e',
    glow: '#ffd23f',
    label: 'NEWS WIRE',
  },
  [Category.Sports]: {
    base: '#071b2c',
    accent: '#0ea5e9',
    glow: '#22c55e',
    label: 'SPORTS DESK',
  },
  [Category.Business]: {
    base: '#101a0d',
    accent: '#84cc16',
    glow: '#facc15',
    label: 'BUSINESS',
  },
  [Category.Tech]: {
    base: '#0c1026',
    accent: '#8b5cf6',
    glow: '#22d3ee',
    label: 'TECH DESK',
  },
  [Category.Entertainment]: {
    base: '#210b25',
    accent: '#ec4899',
    glow: '#fb923c',
    label: 'CULTURE',
  },
  [Category.Lifestyle]: {
    base: '#0b1f1d',
    accent: '#14b8a6',
    glow: '#f472b6',
    label: 'LIFESTYLE',
  },
  [Category.World]: {
    base: '#06121f',
    accent: '#2563eb',
    glow: '#38bdf8',
    label: 'WORLD WIRE',
  },
};

const hashSeed = (value: string): number => {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
};

export const createAnimatedArtwork = (category: Category, seed = ''): string => {
  const palette = palettes[category] || palettes[Category.News];
  const hash = hashSeed(`${category}:${seed}`);
  const angle = 120 + (hash % 90);
  const orbX = 220 + (hash % 520);
  const orbY = 160 + (Math.floor(hash / 7) % 320);
  const delay = (hash % 8) / 10;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" role="img" aria-label="${palette.label} animated artwork">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1" gradientTransform="rotate(${angle} .5 .5)">
      <stop offset="0" stop-color="${palette.base}"/>
      <stop offset="0.55" stop-color="${palette.accent}" stop-opacity="0.34"/>
      <stop offset="1" stop-color="${palette.base}"/>
    </linearGradient>
    <radialGradient id="orb">
      <stop offset="0" stop-color="${palette.glow}" stop-opacity="0.92"/>
      <stop offset="1" stop-color="${palette.glow}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M48 0H0v48" fill="none" stroke="#ffffff" stroke-opacity="0.08" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="1200" height="675" fill="url(#bg)"/>
  <rect width="1200" height="675" fill="url(#grid)"/>
  <circle class="orb" cx="${orbX}" cy="${orbY}" r="250" fill="url(#orb)" opacity="0.55"/>
  <circle class="orb alt" cx="${1200 - orbX}" cy="${675 - orbY}" r="190" fill="${palette.accent}" opacity="0.16"/>
  <path d="M0 520 C 220 420, 360 620, 600 500 S 980 380, 1200 480" fill="none" stroke="${palette.glow}" stroke-opacity="0.34" stroke-width="2">
    <animate attributeName="stroke-dashoffset" from="0" to="120" dur="${8 + (hash % 5)}s" repeatCount="indefinite"/>
    <animate attributeName="stroke-opacity" values="0.12;0.5;0.12" dur="${6 + (hash % 4)}s" repeatCount="indefinite"/>
  </path>
  <g transform="translate(72 84)">
    <rect width="150" height="34" rx="17" fill="#000000" fill-opacity="0.38"/>
    <circle cx="19" cy="17" r="6" fill="${palette.glow}">
      <animate attributeName="opacity" values="0.35;1;0.35" dur="2.4s" begin="${delay}s" repeatCount="indefinite"/>
    </circle>
    <text x="36" y="22" fill="#ffffff" font-family="Arial, Helvetica, sans-serif" font-size="13" font-weight="700" letter-spacing="2">LUTTERME WIRE</text>
  </g>
  <g transform="translate(72 540)">
    <text x="0" y="0" fill="#ffffff" fill-opacity="0.96" font-family="Arial, Helvetica, sans-serif" font-size="62" font-weight="800" letter-spacing="5">${palette.label}</text>
    <text x="0" y="38" fill="#ffffff" fill-opacity="0.58" font-family="Arial, Helvetica, sans-serif" font-size="18" font-weight="600" letter-spacing="3">SOURCE-CREDITED HEADLINE</text>
  </g>
  <style>
    .orb { animation: drift ${9 + (hash % 5)}s ease-in-out infinite alternate; transform-origin: center; }
    .orb.alt { animation-delay: ${delay}s; animation-direction: alternate-reverse; }
    @keyframes drift { from { transform: translate(-24px, 14px) scale(0.94); } to { transform: translate(28px, -18px) scale(1.06); } }
    @media (prefers-reduced-motion: reduce) { .orb { animation: none; } }
  </style>
</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

export const categoryArtwork: Record<Category, string> = {
  [Category.News]: createAnimatedArtwork(Category.News, 'news'),
  [Category.Sports]: createAnimatedArtwork(Category.Sports, 'sports'),
  [Category.Business]: createAnimatedArtwork(Category.Business, 'business'),
  [Category.Tech]: createAnimatedArtwork(Category.Tech, 'technology'),
  [Category.Entertainment]: createAnimatedArtwork(Category.Entertainment, 'entertainment'),
  [Category.Lifestyle]: createAnimatedArtwork(Category.Lifestyle, 'lifestyle'),
  [Category.World]: createAnimatedArtwork(Category.World, 'world'),
};
