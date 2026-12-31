import { useState } from 'react';
import confetti from 'canvas-confetti';
import { Sparkles, Flame, PenLine, Copy, Check } from 'lucide-react';
import { ENVELOPE_THEMES, STICKER_CATALOG, encodeWishToUrl } from '../utils/wishCodec';
import { soundEngine } from '../utils/sound';

export default function OpeningLetterScene({
  wish,
  onReleaseLantern,
  onWriteReply,
  onExploreSky,
}) {
  const [stage, setStage] = useState('sealed'); // 'sealed' | 'opening' | 'reading'
  const [copied, setCopied] = useState(false);

  const env = ENVELOPE_THEMES.find((e) => e.id === wish.envelope) || ENVELOPE_THEMES[0];
  const isMidnight = wish.paper === 'midnight';

  const handleOpenEnvelope = () => {
    if (stage !== 'sealed') return;
    soundEngine.playSealStamp();
    setStage('opening');

    setTimeout(() => {
      soundEngine.playRevealChord();
      setStage('reading');
      confetti({
        particleCount: 35,
        spread: 60,
        origin: { y: 0.55 },
        colors: ['#f6e27a', '#ffaa3b', '#ff8da6', '#ffffff'],
      });
    }, 1050);
  };

  const handleCopyLink = async () => {
    try {
      const link = encodeWishToUrl(wish);
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed inset-0 z-20 flex flex-col items-center justify-center px-4 pt-16 pb-8">
      {/* Stage 1 & 2: 3D Sealed Envelope -> Opening Flap */}
      {stage !== 'reading' && (
        <div className="flex flex-col items-center text-center">
          <p className="mb-2 text-[11px] font-medium tracking-[0.26em] text-amber-200/80 uppercase">
            A 2027 New Year Letter
          </p>
          <h2 className="font-serif-display gold-text mb-8 text-3xl font-medium tracking-[0.12em] sm:text-5xl">
            {wish.to ? `For ${wish.to.replace(/^Dear\s+/i, '').replace(/,$/, '')}` : 'For You'}
          </h2>

          {/* Interactive 3D Envelope */}
          <button
            type="button"
            onClick={handleOpenEnvelope}
            className="perspective-1000 group relative flex h-56 w-80 cursor-pointer items-center justify-center focus:outline-none sm:h-64 sm:w-96"
            aria-label="Open your New Year letter"
          >
            <div
              className={`preserve-3d relative h-48 w-72 transition-all duration-700 sm:h-52 sm:w-80 ${
                stage === 'sealed' ? 'group-hover:-translate-y-2 group-hover:scale-[1.03]' : ''
              }`}
            >
              {/* Envelope Back + Liner */}
              <div
                className="absolute inset-0 overflow-hidden rounded-2xl border border-amber-200/30 shadow-[0_25px_70px_rgba(0,0,0,0.65)]"
                style={{ backgroundColor: env.outer }}
              >
                <div
                  className="m-2.5 h-28 rounded-xl opacity-90"
                  style={{
                    backgroundColor: env.liner,
                    backgroundImage:
                      'radial-gradient(rgba(255,255,255,0.28) 1px, transparent 1px)',
                    backgroundSize: '12px 12px',
                  }}
                />
              </div>

              {/* Letter rising out during 'opening' */}
              <div
                className={`absolute right-4 left-4 z-10 rounded-xl border p-4 shadow-lg transition-all duration-900 ease-out ${
                  isMidnight
                    ? 'paper-midnight border-amber-300/30 text-amber-50'
                    : 'paper-cream border-stone-300 text-stone-800'
                } ${
                  stage === 'opening'
                    ? '-top-24 h-44 opacity-100'
                    : 'top-6 h-36 opacity-85'
                }`}
              >
                <p className="font-handwriting text-lg font-bold">{wish.to}</p>
                <p className="font-handwriting mt-1 line-clamp-3 text-base opacity-85">
                  {wish.message}
                </p>
              </div>

              {/* Envelope Front Pocket */}
              <div
                className="absolute right-0 bottom-0 left-0 z-20 h-32 rounded-b-2xl border-t border-white/20 shadow-inner"
                style={{
                  backgroundColor: env.outer,
                  clipPath: 'polygon(0 0, 50% 40%, 100% 0, 100% 100%, 0 100%)',
                }}
              />

              {/* 3D Top Flap */}
              <div
                className="preserve-3d absolute top-0 right-0 left-0 z-30 h-28 origin-top transition-transform duration-700 ease-in-out"
                style={{
                  transform: stage === 'opening' ? 'rotateX(180deg)' : 'rotateX(0deg)',
                }}
              >
                <div
                  className="h-full w-full rounded-t-2xl border-b border-white/25 shadow-lg"
                  style={{
                    backgroundColor: env.flap,
                    clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                  }}
                />
              </div>

              {/* Glowing Golden Wax Seal */}
              <div
                className={`absolute top-[46%] left-1/2 z-40 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-amber-200/90 bg-gradient-to-br from-amber-300 via-amber-500 to-rose-600 text-xs font-bold tracking-wider text-amber-50 shadow-[0_0_30px_rgba(251,191,36,0.85)] transition-all duration-500 ${
                  stage === 'opening' ? 'scale-150 opacity-0' : 'animate-pulse scale-100 opacity-100'
                }`}
              >
                2027
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={handleOpenEnvelope}
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-amber-200/35 bg-[#0b0e1c]/80 px-6 py-2.5 text-xs font-semibold tracking-[0.18em] text-amber-200 uppercase backdrop-blur-md transition hover:border-amber-200/70 hover:bg-[#141933]"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            Tap Seal to Open Letter
          </button>
        </div>
      )}

      {/* Stage 3: Opened Letter Reading View */}
      {stage === 'reading' && (
        <div className="eq-step-enter w-full max-w-xl rounded-3xl border border-amber-200/30 bg-[#070914]/90 p-5 shadow-[0_0_80px_rgba(246,201,95,0.22)] backdrop-blur-md sm:p-8">
          <div className="mb-4 text-center">
            <p className="text-[10px] tracking-[0.24em] text-amber-300/75 uppercase">
              Happy = New Year 2027
            </p>
            <h3 className="font-serif-display gold-text mt-0.5 text-2xl font-medium tracking-[0.16em] sm:text-3xl">
              Wishing &nbsp;You...
            </h3>
          </div>

          {/* Full Handwritten Letter Card */}
          <div
            className={`relative min-h-[250px] rounded-2xl border p-6 shadow-2xl sm:p-7 ${
              isMidnight
                ? 'paper-midnight border-amber-300/30 text-amber-50'
                : 'paper-cream border-stone-300/80 text-stone-800'
            }`}
          >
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

            <div className="relative z-10 flex h-full flex-col justify-between gap-5">
              <div>
                <p
                  className={`font-handwriting text-2xl font-bold sm:text-3xl ${
                    isMidnight ? 'text-amber-200' : 'text-stone-800'
                  }`}
                >
                  {wish.to}
                </p>
                <p
                  className={`mt-3 font-handwriting text-2xl leading-snug whitespace-pre-wrap sm:text-[26px] ${
                    isMidnight ? 'text-amber-50' : 'text-stone-800'
                  }`}
                >
                  {wish.message}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-current/10 pt-3">
                <p
                  className={`font-handwriting text-xl sm:text-2xl ${
                    isMidnight ? 'text-amber-200/85' : 'text-stone-600'
                  }`}
                >
                  — {wish.from}
                </p>
                <span
                  className="inline-flex items-center rounded-full border border-white/20 px-2.5 py-0.5 text-[10px] font-medium text-white shadow-sm"
                  style={{ backgroundColor: env.outer }}
                >
                  {env.name}
                </span>
              </div>
            </div>
          </div>

          {/* Actions after reading */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onReleaseLantern}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 px-5 py-2.5 text-xs font-bold text-[#141006] shadow-[0_0_25px_rgba(246,201,95,0.45)] transition hover:scale-[1.03]"
            >
              <Flame className="h-3.5 w-3.5" />
              Release Lantern into 2027 Sky
            </button>

            <button
              type="button"
              onClick={onWriteReply}
              className="inline-flex items-center gap-2 rounded-full border border-amber-200/30 bg-white/5 px-4 py-2.5 text-xs font-medium text-amber-100 transition hover:bg-white/10"
            >
              <PenLine className="h-3.5 w-3.5" />
              Write Your Own Letter
            </button>

            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-medium text-white/80 transition hover:bg-white/10"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Share
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onExploreSky}
              className="text-xs text-amber-200/65 underline-offset-4 hover:text-amber-200 hover:underline"
            >
              Explore All Lanterns
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
