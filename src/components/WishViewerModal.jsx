import { useState } from 'react';
import { X, Copy, Check, Sparkles, PenLine } from 'lucide-react';
import { ENVELOPE_THEMES, STICKER_CATALOG, encodeWishToUrl } from '../utils/wishCodec';

export default function WishViewerModal({ wish, onClose, onWriteOwn }) {
  const [copied, setCopied] = useState(false);

  if (!wish) return null;

  const env = ENVELOPE_THEMES.find((e) => e.id === wish.envelope) || ENVELOPE_THEMES[0];
  const isMidnight = wish.paper === 'midnight';

  const handleCopyLink = async () => {
    try {
      const link = encodeWishToUrl(wish);
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/65 p-4 backdrop-blur-md">
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-amber-200/30 bg-[#070914]/95 p-6 shadow-[0_0_70px_rgba(246,201,95,0.2)] sm:p-8">
        {/* Close */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 rounded-full border border-white/10 bg-white/5 p-2 text-white/70 transition hover:bg-white/15 hover:text-white"
          aria-label="Close wish"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Video 1 Golden Starry "Wishing You..." Header */}
        <div className="mb-5 text-center">
          <div className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.22em] text-amber-300/75 uppercase">
            <Sparkles className="h-3 w-3" />
            <span>2027 Sky Lantern Wish</span>
          </div>
          <h3 className="font-serif-display gold-text mt-1 text-3xl font-medium tracking-[0.18em]">
            Wishing &nbsp;You...
          </h3>
        </div>

        {/* Letter Card */}
        <div
          className={`relative min-h-[240px] rounded-2xl border p-6 shadow-xl ${
            isMidnight
              ? 'paper-midnight border-amber-300/30 text-amber-50'
              : 'paper-cream border-stone-300/80 text-stone-800'
          }`}
        >
          {/* Stickers */}
          {(wish.stickers || []).map((st, idx) => {
            const meta = STICKER_CATALOG.find((s) => s.id === st.id);
            if (!meta) return null;
            return (
              <div
                key={`${st.id}-${idx}`}
                style={{
                  left: `${st.x}%`,
                  top: `${st.y}%`,
                  transform: 'translate(-50%, -50%) rotate(-4deg)',
                }}
                className="pointer-events-none absolute z-10"
              >
                {meta.type === 'emoji' && (
                  <span className="text-2xl drop-shadow">{meta.icon}</span>
                )}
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
              </div>
            );
          })}

          <div className="relative z-10 flex h-full flex-col justify-between gap-4">
            <div>
              <p
                className={`font-handwriting text-2xl font-bold ${
                  isMidnight ? 'text-amber-200' : 'text-stone-800'
                }`}
              >
                {wish.to}
              </p>
              <p
                className={`mt-3 font-handwriting text-2xl leading-snug whitespace-pre-wrap ${
                  isMidnight ? 'text-amber-50' : 'text-stone-800'
                }`}
              >
                {wish.message}
              </p>
            </div>

            <div className="flex items-center justify-between border-t border-current/10 pt-3">
              <p
                className={`font-handwriting text-xl ${
                  isMidnight ? 'text-amber-200/85' : 'text-stone-600'
                }`}
              >
                — {wish.from}
              </p>
              <span
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-2.5 py-0.5 text-[10px] font-medium text-white shadow-sm"
                style={{ backgroundColor: env.outer }}
              >
                {env.name}
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-2 rounded-full border border-amber-200/25 bg-white/5 px-4 py-2 text-xs font-medium text-amber-100 transition hover:bg-white/10"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                Copied Share Link!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Wish Link
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onWriteOwn}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-300 to-yellow-200 px-5 py-2 text-xs font-semibold text-[#141006] shadow-[0_0_20px_rgba(246,201,95,0.4)] transition hover:scale-[1.03]"
          >
            <PenLine className="h-3.5 w-3.5" />
            Write Your Own Wish
          </button>
        </div>
      </div>
    </div>
  );
}
