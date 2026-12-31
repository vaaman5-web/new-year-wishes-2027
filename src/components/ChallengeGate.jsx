import { useMemo, useState } from 'react';
import katex from 'katex';
import confetti from 'canvas-confetti';
import { Lock, CheckCircle2, ArrowRight, HelpCircle } from 'lucide-react';
import { soundEngine } from '../utils/sound';

const QUIZ_STEPS = [
  {
    id: 'color',
    category: 'Question 1 of 4',
    question: 'His favorite color?',
    options: ['Magenta', 'Rose Blush', 'Fuchsia', 'Pink'],
    correct: 'Pink',
    wrongHint: 'Not quite — look closely at the options.',
  },
  {
    id: 'food',
    category: 'Question 2 of 4',
    question: 'Her favorite food?',
    options: ['Pizza', 'Sitaphal', 'Ice cream', 'Pasta'],
    correct: 'Ice cream',
    wrongHint: 'Close, try another craving!',
  },
  {
    id: 'bts',
    category: 'Question 3 of 4',
    question: 'In BTS, who is her all-time favorite member?',
    options: ['Jungkook', 'Jimin', 'V', 'Suga'],
    correct: 'V',
    wrongHint: 'Think of Taehyung — try again!',
  },
];

function isValidCrossRatio(xVal, yVal, zVal) {
  const x = Number(xVal);
  const y = Number(yVal);
  const z = Number(zVal);
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) return false;
  if (x === 0 && y === 0 && z === 0) return false;
  // Must satisfy 3x + 2y + z = 0 and 5x + 8y + 2z = 0
  const eq1 = Math.abs(3 * x + 2 * y + z) < 1e-6;
  const eq2 = Math.abs(5 * x + 8 * y + 2 * z) < 1e-6;
  return eq1 && eq2;
}

export default function ChallengeGate({ onUnlocked }) {
  const [stepIndex, setStepIndex] = useState(0); // 0, 1, 2 = quiz; 3 = cross-multiplication math
  const [errorMsg, setErrorMsg] = useState('');
  const [xInput, setXInput] = useState('');
  const [yInput, setYInput] = useState('');
  const [zInput, setZInput] = useState('');
  const [showMethod, setShowMethod] = useState(false);

  const eq1Html = useMemo(
    () => katex.renderToString('3x + 2y + z = 0', { throwOnError: false }),
    []
  );
  const eq2Html = useMemo(
    () => katex.renderToString('5x + 8y + 2z = 0', { throwOnError: false }),
    []
  );
  const detHintHtml = useMemo(
    () =>
      katex.renderToString(
        '\\frac{x}{(2)(2)-(8)(1)} = \\frac{y}{(1)(5)-(2)(3)} = \\frac{z}{(3)(8)-(5)(2)}',
        { throwOnError: false, displayMode: true }
      ),
    []
  );

  const handleSelectOption = (opt) => {
    const current = QUIZ_STEPS[stepIndex];
    if (opt === current.correct) {
      setErrorMsg('');
      soundEngine.playStepChime(stepIndex + 2);
      setStepIndex((i) => i + 1);
    } else {
      setErrorMsg(current.wrongHint);
    }
  };

  const handleMathSubmit = (e) => {
    e.preventDefault();
    if (isValidCrossRatio(xInput, yInput, zInput)) {
      setErrorMsg('');
      soundEngine.playRevealChord();
      confetti({
        particleCount: 55,
        spread: 75,
        origin: { y: 0.55 },
        colors: ['#f6e27a', '#ffaa3b', '#ff8da6', '#ffffff'],
      });
      setTimeout(() => {
        onUnlocked?.();
      }, 450);
    } else {
      setErrorMsg(
        'Check your cross-multiplication! Write Y → Z → X → Y coefficients and cross-multiply.'
      );
    }
  };

  const isMathStep = stepIndex === 3;
  const currentQuiz = !isMathStep ? QUIZ_STEPS[stepIndex] : null;

  return (
    <div className="fixed inset-0 z-20 flex flex-col items-center justify-center px-4 pt-16 pb-8">
      <div className="ios-glass smooth-enter w-full max-w-lg rounded-[28px] p-6 sm:p-8">
        {/* Step Progress Pills */}
        <div className="mb-5 flex items-center justify-center gap-2">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all duration-300 ${
                idx < stepIndex
                  ? 'border-emerald-300/40 bg-emerald-400/15 text-emerald-200'
                  : idx === stepIndex
                    ? 'border-amber-200/50 bg-amber-300/15 text-amber-100'
                    : 'border-white/10 bg-white/5 text-white/40'
              }`}
            >
              {idx < stepIndex ? (
                <CheckCircle2 className="h-3 w-3" />
              ) : (
                <Lock className="h-3 w-3" />
              )}
              <span>{idx + 1}</span>
            </div>
          ))}
        </div>

        {/* Questions 1 - 3 */}
        {!isMathStep && currentQuiz && (
          <div key={currentQuiz.id} className="smooth-enter text-center">
            <p className="text-[11px] font-medium tracking-[0.22em] text-amber-200/70 uppercase">
              {currentQuiz.category}
            </p>
            <h2 className="font-serif-display gold-text mt-1.5 text-2xl font-medium sm:text-3xl">
              {currentQuiz.question}
            </h2>

            <div className="mt-6 grid gap-2.5">
              {currentQuiz.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleSelectOption(opt)}
                  className="ios-glass-option flex w-full items-center justify-between rounded-2xl px-5 py-3.5 text-left text-sm font-medium text-white/90"
                >
                  <span>{opt}</span>
                  <ArrowRight className="h-4 w-4 text-white/40" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Question 4: Y-Z-X-Y Cross-Multiplication Math Challenge */}
        {isMathStep && (
          <form onSubmit={handleMathSubmit} className="smooth-enter text-center">
            <p className="text-[11px] font-medium tracking-[0.22em] text-amber-200/70 uppercase">
              Final Challenge · 4 of 4
            </p>
            <h2 className="font-serif-display gold-text mt-1 text-2xl font-medium sm:text-3xl">
              Solve for x, y, z
            </h2>
            <p className="mt-1.5 text-xs text-white/65">
              Use the <span className="text-amber-200">Y → Z → X → Y</span> cross-multiplication method to find the ratio values.
            </p>

            {/* Equations Box */}
            <div className="katex-challenge mt-4 space-y-1.5 rounded-2xl border border-white/12 bg-black/25 px-4 py-3.5">
              <div dangerouslySetInnerHTML={{ __html: eq1Html }} />
              <div dangerouslySetInnerHTML={{ __html: eq2Html }} />
            </div>

            {/* Optional Y-Z-X-Y Determinant Guide */}
            <div className="mt-3">
              <button
                type="button"
                onClick={() => setShowMethod((s) => !s)}
                className="inline-flex items-center gap-1.5 text-xs text-amber-200/75 transition hover:text-amber-200"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                {showMethod ? 'Hide Y · Z · X · Y Guide' : 'Show Y · Z · X · Y Guide'}
              </button>

              {showMethod && (
                <div className="smooth-enter mt-2.5 rounded-2xl border border-white/10 bg-black/30 p-3 text-xs text-white/80">
                  <div className="mx-auto grid max-w-[220px] grid-cols-4 gap-1 font-mono text-[11px]">
                    <span className="text-amber-300">y</span>
                    <span className="text-amber-300">z</span>
                    <span className="text-amber-300">x</span>
                    <span className="text-amber-300">y</span>
                    <span>2</span>
                    <span>1</span>
                    <span>3</span>
                    <span>2</span>
                    <span>8</span>
                    <span>2</span>
                    <span>5</span>
                    <span>8</span>
                  </div>
                  <div
                    className="katex-challenge mt-2 overflow-x-auto text-[11px]"
                    dangerouslySetInnerHTML={{ __html: detHintHtml }}
                  />
                </div>
              )}
            </div>

            {/* x, y, z Inputs */}
            <div className="mt-4 grid grid-cols-3 gap-2.5">
              <label className="block text-left">
                <span className="mb-1 block text-center text-[11px] font-medium text-amber-200/75">
                  x
                </span>
                <input
                  type="number"
                  required
                  value={xInput}
                  onChange={(e) => setXInput(e.target.value)}
                  placeholder="x"
                  className="w-full rounded-xl border border-white/15 bg-white/8 px-3 py-2.5 text-center text-sm font-medium text-white outline-none transition focus:border-amber-200/60 focus:bg-white/12"
                />
              </label>

              <label className="block text-left">
                <span className="mb-1 block text-center text-[11px] font-medium text-amber-200/75">
                  y
                </span>
                <input
                  type="number"
                  required
                  value={yInput}
                  onChange={(e) => setYInput(e.target.value)}
                  placeholder="y"
                  className="w-full rounded-xl border border-white/15 bg-white/8 px-3 py-2.5 text-center text-sm font-medium text-white outline-none transition focus:border-amber-200/60 focus:bg-white/12"
                />
              </label>

              <label className="block text-left">
                <span className="mb-1 block text-center text-[11px] font-medium text-amber-200/75">
                  z
                </span>
                <input
                  type="number"
                  required
                  value={zInput}
                  onChange={(e) => setZInput(e.target.value)}
                  placeholder="z"
                  className="w-full rounded-xl border border-white/15 bg-white/8 px-3 py-2.5 text-center text-sm font-medium text-white outline-none transition focus:border-amber-200/60 focus:bg-white/12"
                />
              </label>
            </div>

            <button
              type="submit"
              className="ios-glass-cta mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-3 text-sm font-semibold"
            >
              <span>Unlock Letter</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}

        {errorMsg && (
          <p className="mt-4 text-center text-xs font-medium text-rose-300/90">
            {errorMsg}
          </p>
        )}
      </div>
    </div>
  );
}
