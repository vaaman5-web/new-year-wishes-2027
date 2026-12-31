export const ENVELOPE_THEMES = [
  {
    id: 'blush-pine',
    name: 'Blush & Pine',
    outer: '#e8a8b8',
    flap: '#df95a8',
    liner: '#193b2d',
    accent: '#f7d9e3',
  },
  {
    id: 'midnight-gold',
    name: 'Midnight Gold',
    outer: '#11162a',
    flap: '#181f3a',
    liner: '#2a2210',
    accent: '#f6e27a',
  },
  {
    id: 'emerald-velvet',
    name: 'Emerald Velvet',
    outer: '#154436',
    flap: '#1b5543',
    liner: '#0d2920',
    accent: '#b9f3d8',
  },
  {
    id: 'lavender-mist',
    name: 'Lavender Mist',
    outer: '#9d8ec7',
    flap: '#8979b8',
    liner: '#261f40',
    accent: '#ece7ff',
  },
];

export const LANTERN_COLORS = [
  { id: 'amber', name: 'Warm Amber', hex: '#ffaa3b', glow: '#ff7b1c' },
  { id: 'gold', name: 'Champagne Gold', hex: '#f6e27a', glow: '#e0a938' },
  { id: 'rose', name: 'Rose Lantern', hex: '#ff8da6', glow: '#ff4f79' },
  { id: 'starlight', name: 'Starlight Blue', hex: '#88d4ff', glow: '#3b9eff' },
];

export const PAPER_STYLES = [
  { id: 'cream', name: 'Warm Parchment' },
  { id: 'midnight', name: 'Starry Obsidian' },
];

export const STICKER_CATALOG = [
  { id: 'heart', label: 'Heart', icon: '❤️', type: 'emoji' },
  { id: 'star', label: 'Gold Star', icon: '⭐', type: 'emoji' },
  { id: 'flower', label: 'Sunburst', icon: '🌻', type: 'emoji' },
  { id: 'rainbow', label: 'Rainbow', icon: '🌈', type: 'emoji' },
  { id: 'sparkles', label: 'Sparkles', icon: '✨', type: 'emoji' },
  { id: 'fav', label: 'favourite person', icon: 'favourite person', type: 'tag' },
  { id: 'stamp2027', label: '2027 SEAL', icon: '2027 ✦', type: 'stamp' },
  { id: 'proud', label: 'proud of you', icon: 'proud of you', type: 'tag' },
];

export const WISH_PROMPTS = [
  "You got up on days you didn't want to. I'm so proud of you.",
  'May 2027 bring quiet mornings, brave leaps, and everything you wished for at midnight.',
  'Thank you for being my constant light through every season of this year.',
  'Here is to leaving behind what weighed us down and rising higher in 2027.',
];

export const NIKHILA_LETTER = {
  id: 'nikhila-2027',
  to: 'Hey Nikhila,',
  message:
    "Thank you for doing all my drawings. Thanks for everything which I can't tell you the thanks for, and for the next year I think we will be like the same as this year, and hope everything goes well for you and brings you all the joy and happiness. Thanks once again for everything, Miss Semma Cutie Pieee!",
  from: 'Always cheering for you',
  envelope: 'blush-pine',
  lanternColor: 'amber',
  paper: 'cream',
  stickers: [
    { id: 'heart', x: 14, y: 66 },
    { id: 'flower', x: 28, y: 68 },
    { id: 'fav', x: 76, y: 16 },
    { id: 'stamp2027', x: 82, y: 74 },
  ],
};

export const SEED_WISHES = [NIKHILA_LETTER];
  {
    id: 'seed-2',
    to: 'To my 2027 self,',
    message:
      'Keep your curiosity fierce, your heart soft, and never forget how far you have already come.',
    from: 'Me, at midnight',
    envelope: 'midnight-gold',
    lanternColor: 'gold',
    paper: 'midnight',
    stickers: [
      { id: 'sparkles', x: 78, y: 20 },
      { id: 'stamp2027', x: 74, y: 82 },
    ],
    createdAt: '2026-12-31T23:57:00Z',
  },
  {
    id: 'seed-3',
    to: 'Dear Friend,',
    message:
      'Even across miles, you made this year brighter just by being in it. Wishing you an unforgettable 2027!',
    from: 'Always in your corner',
    envelope: 'emerald-velvet',
    lanternColor: 'rose',
    paper: 'cream',
    stickers: [
      { id: 'star', x: 18, y: 80 },
      { id: 'proud', x: 72, y: 82 },
    ],
    createdAt: '2026-12-31T23:58:00Z',
  },
  {
    id: 'seed-4',
    to: 'To everyone still healing,',
    message:
      'Let the old year drift away like smoke. Tonight, every lantern carries a fresh beginning.',
    from: 'The Midnight Sky',
    envelope: 'lavender-mist',
    lanternColor: 'starlight',
    paper: 'midnight',
    stickers: [
      { id: 'rainbow', x: 20, y: 80 },
      { id: 'sparkles', x: 78, y: 78 },
    ],
    createdAt: '2026-12-31T23:59:00Z',
  },
];

export function encodeWishToUrl(wish) {
  const payload = {
    to: wish.to,
    message: wish.message,
    from: wish.from,
    envelope: wish.envelope,
    lanternColor: wish.lanternColor,
    paper: wish.paper || 'cream',
    stickers: wish.stickers || [],
  };
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const b64 = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const url = new URL(window.location.href);
  url.searchParams.set('wish', b64);
  return url.toString();
}

export function decodeWishFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('wish');
    if (!raw) return null;
    const b64 = raw.replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64.length % 4 ? '='.repeat(4 - (b64.length % 4)) : '';
    const binary = atob(b64 + pad);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json);
    if (!parsed || typeof parsed.message !== 'string') return null;
    return {
      id: 'shared-wish',
      to: parsed.to || 'Dear you,',
      message: parsed.message,
      from: parsed.from || 'A friend',
      envelope: parsed.envelope || 'blush-pine',
      lanternColor: parsed.lanternColor || 'amber',
      paper: parsed.paper || 'cream',
      stickers: Array.isArray(parsed.stickers) ? parsed.stickers : [],
      isShared: true,
    };
  } catch {
    return null;
  }
}
