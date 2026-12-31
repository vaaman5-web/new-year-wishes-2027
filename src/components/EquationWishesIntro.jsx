import { useEffect, useMemo, useState } from 'react';
import katex from 'katex';
import { RotateCcw, Sparkles, ArrowRight } from 'lucide-react';
import { soundEngine } from '../utils/sound';

const EQUATION_STEPS = [
  {
    latex: 'w - \\ln|ap^2 H + e^{ar}| = \\ln|y| - \\ln|N|',
    caption: 'Begin with a hidden wish...',
  },
  {
    latex: 'w = \\ln\\left|(ap^2 H + e^{ar}) \\cdot \\frac{y}{N}\\right|',
    caption: 'Combine the logarithms...',
  },
  {
    latex: 'e^w = (ap^2 H + e^{ar}) \\cdot \\frac{y}{N}',
    caption: 'Raise both sides to e...',
  },
  {
    latex: 'e^w \\cdot N = (ap^2 H + e^{ar}) \\cdot y',
    caption: 'Multiply across by N...',
  },
  {
    latex: 'e^w N = ap^2 H y + e^{ar} y',
    caption: 'Expand the terms...',
  },
  {
    latex: 'ap^2 H y = e^w N - e^{ar} y',
    caption: 'Rearrange for the reveal...',
  },
  {
    latex: '\\mathbb{H}appy = N e^w - y e^{ar}',
    caption: 'Happy = New Year',
    isFinal: true,
  },
];

export default function EquationWishesIntro({
  onContinue,
  ctaLabel = 'Open Your Letter',
  subtitle = null,
  autoAdvance = true,
}) {
  const [step, setStep] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [playKey, setPlayKey] = useState(0);

  useEffect(() => {
    setStep(0);
    const timers = [];
    for (let i = 1; i < EQUATION_STEPS.length; i++) {
      const t = setTimeout(() => {
        setStep(i);
        if (i === EQUATION_STEPS.length - 1) {
          soundEngine.playRevealChord();
        } else {
          soundEngine.playStepChime(i);
        }
      }, i * 1500);
      timers.push(t);
    }
    if (autoAdvance) {
      const doneTimer = setTimeout(() => {
        onContinue?.();
      }, EQUATION_STEPS.length * 1500 + 1800);
      timers.push(doneTimer);
    }
    return () => timers.forEach(clearTimeout);
  }, [playKey, autoAdvance, onContinue]);

  const current = EQUATION_STEPS[step];

  const html = useMemo(() => {
    return katex.renderToString(current.latex, {
      throwOnError: false,
      displayMode: true,
    });
  }, [current.latex]);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 10, ry: nx * 12 });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <div
      className="relative z-10 flex h-full w-full flex-col items-center justify-center px-4 py-8 select-none"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Top "Wishing You..." golden serif header (Video 1) */}
      <div className="mb-8 text-center">
        <h1 className="font-serif-display gold-text text-4xl font-medium tracking-[0.28em] sm:text-6xl">
          Wishing &nbsp;You...
        </h1>
        {subtitle && (
          <p className="mt-2 text-xs tracking-[0.22em] text-amber-200/70 uppercase">
            {subtitle}
          </p>
        )}
      </div>

      {/* 3D Tilting Equation Glass Frame (Video 1) */}
      <div
        className="w-full max-w-2xl transition-transform duration-300 ease-out"
        style={{
          transform: `perspective(1100px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
        <div className="relative overflow-hidden rounded-2xl border border-amber-200/25 bg-[#070913]/75 px-5 py-10 shadow-[0_0_60px_rgba(246,201,95,0.12)] backdrop-blur-md sm:px-10 sm:py-12">
          {/* Subtle corner sparkles */}
          <div className="pointer-events-none absolute top-3 left-4 text-xs text-amber-300/40">✦</div>
          <div className="pointer-events-none absolute top-3 right-4 text-xs text-amber-300/40">✦</div>
          <div className="pointer-events-none absolute bottom-3 left-4 text-xs text-amber-300/40">✦</div>
          <div className="pointer-events-none absolute bottom-3 right-4 text-xs text-amber-300/40">✦</div>

          {/* Animated KaTeX Equation */}
          <div
            key={`${playKey}-${step}`}
            className={`eq-step-enter flex min-h-[78px] items-center justify-center ${
              current.isFinal ? 'katex-gold-final' : 'katex-gold'
            }`}
            dangerouslySetInnerHTML={{ __html: html }}
          />

          {/* Step caption & dots */}
          <div className="mt-6 flex flex-col items-center gap-3">
            <p
              className={`text-xs tracking-[0.18em] uppercase transition-colors duration-500 ${
                current.isFinal ? 'font-semibold text-amber-300' : 'text-amber-100/50'
              }`}
            >
              {current.caption}
            </p>

            <div className="flex items-center gap-2">
              {EQUATION_STEPS.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setStep(idx)}
                  aria-label={`Equation step ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === step
                      ? 'w-6 bg-amber-300 shadow-[0_0_10px_rgba(252,211,77,0.8)]'
                      : idx < step
                        ? 'w-1.5 bg-amber-300/50'
                        : 'w-1.5 bg-white/15 hover:bg-white/30'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Animated Golden "2027" Stroke Calligraphy (Video 1) */}
      <div className="mt-7 flex h-20 items-center justify-center">
        {current.isFinal ? (
          <svg
            key={`year-${playKey}`}
            viewBox="0 0 320 90"
            className="h-20 w-64 overflow-visible drop-shadow-[0_0_18px_rgba(246,201,95,0.45)]"
          >
            <text
              x="50%"
              y="66"
              textAnchor="middle"
              className="year-stroke font-serif-display"
              fill="#f6e27a"
              stroke="#f6e27a"
              strokeWidth="1.4"
              fontSize="72"
              letterSpacing="10"
            >
              2027
            </text>
          </svg>
        ) : (
          <div className="flex items-center gap-2 text-xs tracking-[0.25em] text-amber-200/40 uppercase">
            <Sparkles className="h-3.5 w-3.5 animate-pulse text-amber-300/60" />
            <span>Solving your 2027 wish...</span>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => setPlayKey((k) => k + 1)}
          className="inline-flex items-center gap-2 rounded-full border border-amber-200/20 bg-white/5 px-4 py-2 text-xs font-medium tracking-wider text-amber-100/80 transition hover:border-amber-200/40 hover:bg-white/10"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Replay Equation
        </button>

        <button
          type="button"
          onClick={onContinue}
          className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 px-6 py-2.5 text-sm font-semibold text-[#141006] shadow-[0_0_30px_rgba(246,201,95,0.4)] transition hover:scale-[1.03] hover:shadow-[0_0_40px_rgba(246,201,95,0.65)]"
        >
          <span>{ctaLabel}</span>
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>
    </div>
  );
}
