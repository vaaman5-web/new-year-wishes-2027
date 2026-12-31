import { useState } from 'react';
import confetti from 'canvas-confetti';
import { Lock, Sparkles, Star, Heart, CheckCircle2 } from 'lucide-react';
import { soundEngine } from '../utils/sound';

const FLOATING_STARS = [
  { id: 1, x: '22%', y: '34%', label: 'Drawings ✨' },
  { id: 2, x: '74%', y: '28%', label: 'Joy 💛' },
  { id: 3, x: '48%', y: '68%', label: '2027 ⭐' },
];

export default function ChallengeGate({ onUnlocked }) {
  const [step, setStep] = useState(1); // 1: Catch 3 stars | 2: Secret Question | 3: Charge 2027 Seal
  const [caught, setCaught] = useState([]);
  const [wrongMsg, setWrongMsg] = useState('');
  const [sealTaps, setSealTaps] = useState(0);

  const handleCatchStar = (id) => {
    if (caught.includes(id)) return;
    soundEngine.playStepChime(caught.length + 2);
    const next = [...caught, id];
    setCaught(next);
    if (next.length === 3) {
      setTimeout(() => {
        soundEngine.playRevealChord();
        setStep(2);
      }, 550);
    }
  };

  const handleAnswer = (isCorrect, hint) => {
    if (isCorrect) {
      setWrongMsg('');
      soundEngine.playRevealChord();
      confetti({
        particleCount: 28,
        spread: 55,
        origin: { y: 0.6 },
        colors: ['#f6e27a', '#ff8da6', '#ffffff'],
      });
      setTimeout(() => setStep(3), 450);
    } else {
      setWrongMsg(hint);
    }
  };

  const handleTapSeal = () => {
    const next = sealTaps + 1;
    setSealTaps(next);
    soundEngine.playSealStamp();

    if (next >= 3) {
      confetti({
        particleCount: 65,
        spread: 80,
        origin: { y: 0.55 },
        colors: ['#f6e27a', '#ffaa3b', '#ff8da6', '#ffffff'],
      });
      soundEngine.playLanternLaunch();
      setTimeout(() => {
        onUnlocked?.();
      }, 650);
    }
  };

  return (
    <div className="fixed inset-0 z-20 flex flex-col items-center justify-center px-4 pt-16 pb-8">
      <div className="w-full max-w-lg rounded-3xl border border-amber-200/30 bg-[#070914]/88 p-6 text-center shadow-[0_0_70px_rgba(246,201,95,0.2)] backdrop-blur-md sm:p-8">
        {/* Progress Indicator */}
        <div className="mb-4 flex items-center justify-center gap-2">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                n < step
                  ? 'border-emerald-400/50 bg-emerald-400/15 text-emerald-300'
                  : n === step
                    ? 'border-amber-300 bg-amber-300/20 text-amber-200'
                    : 'border-white/10 bg-white/5 text-white/40'
              }`}
            >
              {n < step ? <CheckCircle2 className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
              <span>Challenge {n}</span>
            </div>
          ))}
        </div>

        <p className="text-[11px] tracking-[0.24em] text-amber-300/75 uppercase">
          Unlock Nikhila&apos;s 2027 Letter
        </p>

        {/* CHALLENGE 1: Catch 3 Golden Stars */}
        {step === 1 && (
          <div className="eq-step-enter mt-2">
            <h2 className="font-serif-display gold-text text-2xl font-medium sm:text-3xl">
              Catch the 3 Wishing Stars
            </h2>
            <p className="mt-1.5 text-xs text-white/65">
              Tap all 3 glowing stars below to light up your New Year envelope ({caught.length}/3)
            </p>

            <div className="relative mt-5 h-52 w-full overflow-hidden rounded-2xl border border-amber-200/20 bg-[#050711]/85">
              {FLOATING_STARS.map((st) => {
                const isCaught = caught.includes(st.id);
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => handleCatchStar(st.id)}
                    style={{ left: st.x, top: st.y, transform: 'translate(-50%, -50%)' }}
                    className={`absolute flex flex-col items-center gap-1 transition-all duration-500 ${
                      isCaught
                        ? 'scale-125 opacity-25'
                        : 'animate-bounce cursor-pointer hover:scale-110'
                    }`}
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-amber-200/60 bg-amber-300/20 shadow-[0_0_25px_rgba(251,191,36,0.6)]">
                      <Star className="h-6 w-6 fill-amber-300 text-amber-200" />
                    </div>
                    <span className="text-[10px] font-medium text-amber-200/85">
                      {st.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* CHALLENGE 2: Secret Title Question */}
        {step === 2 && (
          <div className="eq-step-enter mt-2">
            <h2 className="font-serif-display gold-text text-2xl font-medium sm:text-3xl">
              One Quick Question...
            </h2>
            <p className="mt-2 text-sm text-amber-50/85">
              Who is this special 2027 letter written for?
            </p>

            <div className="mt-5 grid gap-2.5">
              <button
                type="button"
                onClick={() =>
                  handleAnswer(false, 'Close! Hint: Think about the cutest title 😉')
                }
                className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white/80 transition hover:border-amber-200/40 hover:bg-white/10"
              >
                Just a random stranger passing by
              </button>

              <button
                type="button"
                onClick={() => handleAnswer(true)}
                className="flex items-center justify-center gap-2 rounded-xl border border-amber-300/50 bg-amber-300/15 px-4 py-3 text-sm font-semibold text-amber-100 shadow-[0_0_20px_rgba(251,191,36,0.2)] transition hover:scale-[1.02] hover:bg-amber-300/25"
              >
                <Heart className="h-4 w-4 fill-rose-400 text-rose-400" />
                Nikhila — Miss Semma Cutie Pieee ✨
              </button>

              <button
                type="button"
                onClick={() =>
                  handleAnswer(false, 'Almost! Pick the one with her special nickname ✨')
                }
                className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white/80 transition hover:border-amber-200/40 hover:bg-white/10"
              >
                Someone who forgot to draw anything
              </button>
            </div>

            {wrongMsg && (
              <p className="mt-3 text-xs font-medium text-rose-300">{wrongMsg}</p>
            )}
          </div>
        )}

        {/* CHALLENGE 3: Break the 2027 Wax Seal (3 Taps) */}
        {step === 3 && (
          <div className="eq-step-enter mt-2">
            <h2 className="font-serif-display gold-text text-2xl font-medium sm:text-3xl">
              Final Step: Break the 2027 Seal
            </h2>
            <p className="mt-1.5 text-xs text-white/65">
              Tap the glowing wax seal 3 times to unlock and open your letter ({sealTaps}/3)
            </p>

            <div className="mt-6 flex flex-col items-center">
              <button
                type="button"
                onClick={handleTapSeal}
                className="group relative flex h-28 w-28 cursor-pointer items-center justify-center rounded-full border-2 border-amber-200/90 bg-gradient-to-br from-amber-300 via-amber-500 to-rose-600 text-lg font-bold tracking-wider text-amber-50 shadow-[0_0_45px_rgba(251,191,36,0.75)] transition-transform active:scale-90 hover:scale-105"
              >
                <span>2027</span>
                <Sparkles className="absolute -top-2 -right-2 h-6 w-6 animate-pulse text-amber-200" />
              </button>

              {/* Progress bar */}
              <div className="mt-5 h-2 w-56 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-300 to-rose-400 transition-all duration-300"
                  style={{ width: `${Math.min((sealTaps / 3) * 100, 100)}%` }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
