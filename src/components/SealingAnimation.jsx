import { useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import { Check, Copy, Sparkles, ArrowUpRight } from 'lucide-react';
import { ENVELOPE_THEMES, LANTERN_COLORS, encodeWishToUrl } from '../utils/wishCodec';
import { soundEngine } from '../utils/sound';

export default function SealingAnimation({ wish, onComplete, onLaunchTriggered }) {
  const [stage, setStage] = useState('sliding'); // 'sliding' | 'closing' | 'lantern' | 'done'
  const [copied, setCopied] = useState(false);

  const env = ENVELOPE_THEMES.find((e) => e.id === wish.envelope) || ENVELOPE_THEMES[0];
  const lanternPalette =
    LANTERN_COLORS.find((l) => l.id === wish.lanternColor) || LANTERN_COLORS[0];

  const shareUrl = useMemo(() => encodeWishToUrl(wish), [wish]);

  useEffect(() => {
    const t1 = setTimeout(() => {
      setStage('closing');
      soundEngine.playSealStamp();
    }, 950);

    const t2 = setTimeout(() => {
      setStage('lantern');
      soundEngine.playLanternLaunch();
      onLaunchTriggered?.(wish);
      confetti({
        particleCount: 45,
        spread: 65,
        origin: { y: 0.58 },
        colors: ['#f6e27a', '#ffaa3b', '#ff8da6', '#ffffff'],
      });
    }, 2250);

    const t3 = setTimeout(() => {
      setStage('done');
    }, 3900);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [wish, onLaunchTriggered]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-black/55 p-4 backdrop-blur-sm">
      {/* Stage Caption (Video 2 narrative) */}
      <div className="mb-8 text-center">
        <p className="font-serif-display gold-text text-2xl font-medium tracking-[0.14em] sm:text-4xl">
          {stage === 'sliding' && 'Folding your wish...'}
          {stage === 'closing' && 'Sealing it for 2027...'}
          {stage === 'lantern' && 'Now it is a lantern...'}
          {stage === 'done' && 'Your lantern is rising!'}
        </p>
      </div>

      {/* 3D Envelope -> Lantern Morph Stage */}
      <div className="perspective-1000 relative flex h-64 w-80 items-center justify-center">
        {/* Envelope Container */}
        <div
          className={`preserve-3d relative h-44 w-68 transition-all duration-1000 ease-in-out ${
            stage === 'lantern' || stage === 'done'
              ? '-translate-y-16 scale-50 opacity-0'
              : 'translate-y-0 scale-100 opacity-100'
          }`}
        >
          {/* Envelope Back + Liner */}
          <div
            className="absolute inset-0 overflow-hidden rounded-xl border border-white/20 shadow-2xl"
            style={{ backgroundColor: env.outer }}
          >
            <div
              className="m-2 h-24 rounded-lg opacity-90"
              style={{
                backgroundColor: env.liner,
                backgroundImage:
                  'radial-gradient(rgba(255,255,255,0.28) 1px, transparent 1px)',
                backgroundSize: '12px 12px',
              }}
            />
          </div>

          {/* Letter sliding inside */}
          <div
            className={`paper-cream absolute right-4 left-4 rounded-lg border border-stone-300 p-3 shadow-md transition-all duration-900 ease-in-out ${
              stage === 'sliding'
                ? '-top-14 h-36 opacity-100'
                : 'top-4 h-32 opacity-90'
            }`}
          >
            <p className="font-handwriting truncate text-base font-bold text-stone-800">
              {wish.to}
            </p>
            <p className="font-handwriting line-clamp-2 text-sm text-stone-700">
              {wish.message}
            </p>
          </div>

          {/* Envelope Front Pocket */}
          <div
            className="absolute right-0 bottom-0 left-0 z-10 h-28 rounded-b-xl border-t border-white/20 shadow-inner"
            style={{
              backgroundColor: env.outer,
              clipPath: 'polygon(0 0, 50% 38%, 100% 0, 100% 100%, 0 100%)',
            }}
          />

          {/* 3D Folding Top Flap */}
          <div
            className="preserve-3d absolute top-0 right-0 left-0 z-20 h-24 origin-top transition-transform duration-700 ease-in-out"
            style={{
              transform:
                stage === 'closing' ? 'rotateX(180deg)' : 'rotateX(0deg)',
            }}
          >
            <div
              className="h-full w-full rounded-t-xl border-b border-white/25 shadow-lg"
              style={{
                backgroundColor: env.flap,
                clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
              }}
            />
          </div>

          {/* Golden Wax Seal */}
          <div
            className={`absolute top-1/2 left-1/2 z-30 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-amber-200/80 bg-gradient-to-br from-amber-300 via-amber-500 to-rose-600 text-[10px] font-bold tracking-wider text-amber-50 shadow-[0_0_24px_rgba(251,191,36,0.8)] transition-all duration-500 ${
              stage === 'closing' ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
            }`}
          >
            2027
          </div>
        </div>

        {/* Glowing Lantern Appearance */}
        <div
          className={`absolute flex flex-col items-center transition-all duration-1000 ease-out ${
            stage === 'lantern'
              ? '-translate-y-6 scale-110 opacity-100'
              : stage === 'done'
                ? '-translate-y-32 scale-75 opacity-0'
                : 'translate-y-10 scale-50 opacity-0'
          }`}
        >
          <div
            className="relative flex h-36 w-24 items-end justify-center rounded-t-3xl rounded-b-xl border border-amber-100/40"
            style={{
              background: `linear-gradient(180deg, ${lanternPalette.hex} 0%, ${lanternPalette.glow} 100%)`,
              boxShadow: `0 0 60px ${lanternPalette.glow}, 0 0 110px ${lanternPalette.hex}`,
            }}
          >
            <div className="mb-2 h-6 w-6 rounded-full bg-amber-50 blur-[2px]" />
          </div>
          <div className="h-2 w-14 rounded-full bg-stone-900/80" />
        </div>
      </div>

      {/* Shareable Link Card when done */}
      {stage === 'done' && (
        <div className="eq-step-enter mt-2 w-full max-w-md rounded-3xl border border-amber-200/25 bg-[#090c18]/95 p-6 text-center shadow-[0_0_60px_rgba(246,201,95,0.2)]">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-amber-300/15 text-amber-300">
            <Sparkles className="h-5 w-5" />
          </div>
          <h3 className="font-serif-display text-2xl font-semibold text-amber-50">
            Lantern Released into 2027
          </h3>
          <p className="mt-1.5 text-xs text-white/65">
            Share this link so someone special sees the golden{' '}
            <span className="text-amber-300">Happy = New Year</span> reveal and your sealed wish:
          </p>

          <div className="mt-4 flex items-center gap-2 rounded-xl border border-white/10 bg-black/40 p-2">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="w-full bg-transparent px-2 text-xs text-amber-100/80 outline-none"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-amber-300 px-3 py-1.5 text-xs font-semibold text-[#141006] transition hover:bg-amber-200"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </>
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={onComplete}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 px-5 py-3 text-sm font-semibold text-[#141006] shadow-[0_0_25px_rgba(246,201,95,0.4)] transition hover:scale-[1.02]"
          >
            Watch It Rise in the 3D Sky
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
