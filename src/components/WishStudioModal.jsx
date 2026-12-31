import { useState } from 'react';
import { X, Sparkles, Stamp, Palette, Send, Wand2 } from 'lucide-react';
import {
  ENVELOPE_THEMES,
  LANTERN_COLORS,
  PAPER_STYLES,
  STICKER_CATALOG,
  WISH_PROMPTS,
} from '../utils/wishCodec';

function StickerBadge({ sticker, onRemove }) {
  const meta = STICKER_CATALOG.find((s) => s.id === sticker.id);
  if (!meta) return null;

  return (
    <button
      type="button"
      onClick={onRemove}
      title="Click to remove sticker"
      style={{
        left: `${sticker.x}%`,
        top: `${sticker.y}%`,
        transform: 'translate(-50%, -50%) rotate(-4deg)',
      }}
      className="absolute z-20 cursor-pointer transition-transform hover:scale-110"
    >
      {meta.type === 'emoji' && <span className="text-2xl drop-shadow">{meta.icon}</span>}
      {meta.type === 'tag' && (
        <span className="inline-block rounded-md border border-amber-700/30 bg-amber-100/95 px-2.5 py-0.5 font-handwriting text-sm font-semibold text-amber-950 shadow-sm">
          {meta.icon}
        </span>
      )}
      {meta.type === 'stamp' && (
        <span className="inline-block rounded-full border-2 border-dashed border-amber-500/80 bg-amber-400/20 px-2.5 py-0.5 text-[10px] font-bold tracking-widest text-amber-600 uppercase shadow-sm">
          {meta.icon}
        </span>
      )}
    </button>
  );
}

export default function WishStudioModal({ onClose, onSeal }) {
  const [to, setTo] = useState('Dear you,');
  const [message, setMessage] = useState(
    "You got up on days you didn't want to. I'm so proud of you."
  );
  const [from, setFrom] = useState('With love');
  const [paper, setPaper] = useState('cream');
  const [envelope, setEnvelope] = useState('blush-pine');
  const [lanternColor, setLanternColor] = useState('amber');
  const [stickers, setStickers] = useState([
    { id: 'heart', x: 16, y: 83 },
    { id: 'flower', x: 32, y: 84 },
    { id: 'fav', x: 76, y: 84 },
  ]);
  const [activeTab, setActiveTab] = useState('stickers'); // 'stickers' | 'envelope' | 'lantern'

  const currentEnv = ENVELOPE_THEMES.find((e) => e.id === envelope) || ENVELOPE_THEMES[0];
  const isMidnightPaper = paper === 'midnight';

  const handleAddSticker = (stickerId) => {
    if (stickers.length >= 8) return;
    // Place nicely around lower/outer edges so text stays readable
    const slots = [
      { x: 18, y: 82 },
      { x: 80, y: 18 },
      { x: 34, y: 84 },
      { x: 76, y: 83 },
      { x: 54, y: 85 },
      { x: 16, y: 20 },
      { x: 82, y: 55 },
      { x: 64, y: 16 },
    ];
    const slot = slots[stickers.length % slots.length];
    setStickers((prev) => [
      ...prev,
      {
        id: stickerId,
        x: slot.x + (Math.random() * 6 - 3),
        y: slot.y + (Math.random() * 4 - 2),
      },
    ]);
  };

  const handleInspireMe = () => {
    const next = WISH_PROMPTS[Math.floor(Math.random() * WISH_PROMPTS.length)];
    setMessage(next);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    onSeal({
      id: `wish-${Date.now()}`,
      to: to.trim() || 'Dear you,',
      message: message.trim(),
      from: from.trim() || 'A friend',
      paper,
      envelope,
      lanternColor,
      stickers,
      createdAt: new Date().toISOString(),
    });
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-6">
      <div className="relative flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-amber-200/20 bg-[#0b0e1a]/95 shadow-[0_25px_90px_rgba(0,0,0,0.75)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5 sm:px-7">
          <div>
            <p className="text-[11px] font-medium tracking-[0.22em] text-amber-300/80 uppercase">
              Say it before 2027
            </p>
            <h2 className="font-serif-display text-xl font-semibold text-amber-50 sm:text-2xl">
              Write &amp; Seal Your New Year Wish
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-white/10 bg-white/5 p-2 text-white/70 transition hover:bg-white/15 hover:text-white"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Main Content */}
        <form
          onSubmit={handleSubmit}
          className="custom-scroll grid flex-1 gap-6 overflow-y-auto p-5 sm:grid-cols-[1.15fr_0.85fr] sm:p-7"
        >
          {/* Left: Envelope + Letter Card Preview */}
          <div className="relative flex flex-col items-center justify-center">
            {/* Decorative envelope peeking behind letter (Video 2 reference) */}
            <div className="relative w-full max-w-md pt-3">
              <div
                className="absolute -bottom-3 -left-3 h-48 w-56 -rotate-6 rounded-2xl border border-white/15 shadow-xl transition-colors duration-300 sm:-left-5"
                style={{ backgroundColor: currentEnv.outer }}
              >
                <div
                  className="m-2.5 h-20 rounded-xl opacity-90"
                  style={{
                    backgroundColor: currentEnv.liner,
                    backgroundImage:
                      'radial-gradient(rgba(255,255,255,0.25) 1px, transparent 1px)',
                    backgroundSize: '12px 12px',
                  }}
                />
              </div>

              {/* Letter Card */}
              <div
                className={`relative z-10 min-h-[340px] w-full rounded-2xl border p-6 shadow-2xl transition-colors duration-300 sm:p-7 ${
                  isMidnightPaper
                    ? 'paper-midnight border-amber-300/30 text-amber-50'
                    : 'paper-cream border-stone-300/80 text-stone-800'
                }`}
              >
                {/* Stickers on letter */}
                {stickers.map((st, idx) => (
                  <StickerBadge
                    key={`${st.id}-${idx}`}
                    sticker={st}
                    onRemove={() =>
                      setStickers((prev) => prev.filter((_, i) => i !== idx))
                    }
                  />
                ))}

                <div className="relative z-10 flex h-full flex-col">
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      value={to}
                      onChange={(e) => setTo(e.target.value)}
                      maxLength={45}
                      placeholder="Dear you,"
                      className={`w-full bg-transparent font-handwriting text-2xl font-bold outline-none ${
                        isMidnightPaper
                          ? 'text-amber-200 placeholder:text-amber-200/40'
                          : 'text-stone-800 placeholder:text-stone-400'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={handleInspireMe}
                      title="Inspire me with a prompt"
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                        isMidnightPaper
                          ? 'bg-amber-300/15 text-amber-200 hover:bg-amber-300/25'
                          : 'bg-stone-800/10 text-stone-700 hover:bg-stone-800/20'
                      }`}
                    >
                      <Wand2 className="h-3 w-3" />
                      Inspire
                    </button>
                  </div>

                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={5}
                    maxLength={280}
                    required
                    placeholder="Write what you never said, or a wish for 2027..."
                    className={`mt-3 w-full flex-1 resize-none bg-transparent font-handwriting text-2xl leading-snug outline-none ${
                      isMidnightPaper
                        ? 'text-amber-50 placeholder:text-amber-100/30'
                        : 'text-stone-800 placeholder:text-stone-400'
                    }`}
                  />

                  <div className="mt-4 flex items-center justify-between border-t border-current/10 pt-3">
                    <input
                      type="text"
                      value={from}
                      onChange={(e) => setFrom(e.target.value)}
                      maxLength={40}
                      placeholder="From..."
                      className={`w-2/3 bg-transparent font-handwriting text-xl outline-none ${
                        isMidnightPaper
                          ? 'text-amber-200/90 placeholder:text-amber-200/30'
                          : 'text-stone-600 placeholder:text-stone-400'
                      }`}
                    />
                    <span className="text-[11px] opacity-50">{message.length}/280</span>
                  </div>
                </div>
              </div>
            </div>
            <p className="mt-4 text-[11px] text-white/45">
              Tip: Click any sticker on the card to remove it.
            </p>
          </div>

          {/* Right: "Make it Pretty" Customization Controls */}
          <div className="flex flex-col justify-between gap-4">
            <div className="space-y-4">
              {/* Paper Style Toggle */}
              <div>
                <label className="mb-2 block text-xs font-medium tracking-wider text-amber-200/80 uppercase">
                  Letter Paper
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {PAPER_STYLES.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPaper(p.id)}
                      className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                        paper === p.id
                          ? 'border-amber-300 bg-amber-300/15 text-amber-200'
                          : 'border-white/10 bg-white/5 text-white/70 hover:bg-white/10'
                      }`}
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tabs: Stickers / Envelope / Lantern */}
              <div className="flex rounded-xl border border-white/10 bg-white/5 p-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('stickers')}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition ${
                    activeTab === 'stickers'
                      ? 'bg-amber-300/20 text-amber-200'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  <Stamp className="h-3.5 w-3.5" />
                  Stickers
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('envelope')}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition ${
                    activeTab === 'envelope'
                      ? 'bg-amber-300/20 text-amber-200'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  <Palette className="h-3.5 w-3.5" />
                  Envelope
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('lantern')}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition ${
                    activeTab === 'lantern'
                      ? 'bg-amber-300/20 text-amber-200'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Lantern
                </button>
              </div>

              {/* Tab Panels */}
              {activeTab === 'stickers' && (
                <div className="grid grid-cols-2 gap-2">
                  {STICKER_CATALOG.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => handleAddSticker(st.id)}
                      className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-left text-xs text-white/85 transition hover:border-amber-300/40 hover:bg-white/10"
                    >
                      <span className="text-base">
                        {st.type === 'emoji' ? st.icon : '🏷️'}
                      </span>
                      <span className="truncate">{st.label}</span>
                    </button>
                  ))}
                </div>
              )}

              {activeTab === 'envelope' && (
                <div className="grid grid-cols-2 gap-2.5">
                  {ENVELOPE_THEMES.map((env) => (
                    <button
                      key={env.id}
                      type="button"
                      onClick={() => setEnvelope(env.id)}
                      className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition ${
                        envelope === env.id
                          ? 'border-amber-300 bg-amber-300/15'
                          : 'border-white/10 bg-white/5 hover:bg-white/10'
                      }`}
                    >
                      <span
                        className="h-6 w-6 shrink-0 rounded-full border border-white/25"
                        style={{ backgroundColor: env.outer }}
                      />
                      <span className="text-xs font-medium text-white/90">{env.name}</span>
                    </button>
                  ))}
                </div>
              )}

              {activeTab === 'lantern' && (
                <div className="grid grid-cols-2 gap-2.5">
                  {LANTERN_COLORS.map((lc) => (
                    <button
                      key={lc.id}
                      type="button"
                      onClick={() => setLanternColor(lc.id)}
                      className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition ${
                        lanternColor === lc.id
                          ? 'border-amber-300 bg-amber-300/15'
                          : 'border-white/10 bg-white/5 hover:bg-white/10'
                      }`}
                    >
                      <span
                        className="h-6 w-6 shrink-0 rounded-full shadow-md"
                        style={{
                          backgroundColor: lc.hex,
                          boxShadow: `0 0 14px ${lc.glow}`,
                        }}
                      />
                      <span className="text-xs font-medium text-white/90">{lc.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Seal It CTA (Video 2) */}
            <div className="pt-2">
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-rose-400 via-amber-300 to-amber-400 px-6 py-3.5 text-sm font-bold tracking-wide text-[#1a0d08] shadow-[0_0_30px_rgba(251,146,60,0.45)] transition hover:scale-[1.02] hover:shadow-[0_0_40px_rgba(251,191,36,0.65)]"
              >
                <Send className="h-4 w-4" />
                Seal it &amp; Launch Lantern
              </button>
              <p className="mt-2 text-center text-[11px] text-white/45">
                Your letter will fold, seal with wax, and rise as a 3D lantern.
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
