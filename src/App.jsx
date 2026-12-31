import { useCallback, useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  Volume2,
  VolumeX,
  Flame,
  Calculator,
  MailOpen,
} from 'lucide-react';
import ThreeScene from './components/ThreeScene';
import EquationWishesIntro from './components/EquationWishesIntro';
import ChallengeGate from './components/ChallengeGate';
import OpeningLetterScene from './components/OpeningLetterScene';
import BackgroundMusic from './components/BackgroundMusic';
import { NIKHILA_LETTER } from './utils/wishCodec';
import { soundEngine } from './utils/sound';

function useCountdownTo2027() {
  const [label, setLabel] = useState('');

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const target = new Date('2027-01-01T00:00:00');
      const diff = target.getTime() - now.getTime();
      if (diff <= 0) {
        setLabel('Happy New Year 2027 ✦ Midnight Sky');
        return;
      }
      const hrs = Math.floor(diff / (1000 * 60 * 60));
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);
      setLabel(
        `${String(hrs).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s until 2027`
      );
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  return label;
}

export default function App() {
  const [phase, setPhase] = useState('intro'); // 'intro' | 'challenge' | 'letter' | 'sky'
  const [latestLanternTrigger, setLatestLanternTrigger] = useState(null);
  const [midnightBurstCount, setMidnightBurstCount] = useState(0);
  const [muted, setMuted] = useState(false);
  const [musicStarted, setMusicStarted] = useState(false);

  const countdownLabel = useCountdownTo2027();

  // Start her song on the first tap/click anywhere on the page
  useEffect(() => {
    const startOnGesture = () => {
      setMusicStarted(true);
    };
    window.addEventListener('pointerdown', startOnGesture, { once: true });
    return () => window.removeEventListener('pointerdown', startOnGesture);
  }, []);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setMusicStarted(true);
    soundEngine.setMuted(next);
  };

  const handleEnterChallenge = useCallback(() => {
    setMusicStarted(true);
    setPhase('challenge');
  }, []);

  const handleMidnightRelease = () => {
    setMidnightBurstCount((c) => c + 1);
    soundEngine.playLanternLaunch();
    confetti({
      particleCount: 80,
      spread: 90,
      origin: { y: 0.65 },
      colors: ['#f6e27a', '#ffaa3b', '#ff8da6', '#ffffff'],
    });
  };

  const threeMode = phase === 'intro' ? 'intro' : 'sky';

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#050711] text-white">
      {/* Background Song (YouTube IFrame API) */}
      <BackgroundMusic started={musicStarted} muted={muted} />

      {/* Persistent 3D WebGL World */}
      <ThreeScene
        mode={threeMode}
        wishes={[NIKHILA_LETTER]}
        latestLanternTrigger={latestLanternTrigger}
        midnightBurstCount={midnightBurstCount}
      />

      {/* Top Navigation Bar */}
      <header className="pointer-events-none fixed top-0 right-0 left-0 z-20 flex items-center justify-between px-4 py-4 sm:px-8">
        <div className="pointer-events-auto flex items-center gap-2.5">
          <div className="ios-glass-pill flex h-9 w-9 items-center justify-center rounded-full text-amber-300">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <span className="font-serif-display gold-text text-lg font-semibold tracking-wider sm:text-xl">
              Wishing You 2027
            </span>
            <p className="hidden text-[10px] tracking-[0.18em] text-amber-100/55 uppercase sm:block">
              {countdownLabel}
            </p>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          {phase !== 'intro' && (
            <button
              type="button"
              onClick={() => setPhase('intro')}
              className="ios-glass-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-amber-100/90"
            >
              <Calculator className="h-3.5 w-3.5 text-amber-300" />
              <span className="hidden sm:inline">Replay Equation</span>
            </button>
          )}

          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="ios-glass-pill flex h-9 w-9 items-center justify-center rounded-full text-white/85"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* PHASE 1: Golden Equation Intro */}
      {phase === 'intro' && (
        <EquationWishesIntro
          onContinue={handleEnterChallenge}
          ctaLabel="Unlock Your Letter"
          subtitle="A special 2027 surprise for Nikhila"
        />
      )}

      {/* PHASE 2: Challenges to Open the Letter */}
      {phase === 'challenge' && (
        <ChallengeGate onUnlocked={() => setPhase('letter')} />
      )}

      {/* PHASE 3: Opening Letter Scene (Fixed Letter to Nikhila) */}
      {phase === 'letter' && (
        <OpeningLetterScene
          wish={NIKHILA_LETTER}
          onReleaseLantern={() => {
            setLatestLanternTrigger({ ...NIKHILA_LETTER, id: `hero-${Date.now()}` });
            soundEngine.playLanternLaunch();
            confetti({
              particleCount: 55,
              spread: 75,
              origin: { y: 0.6 },
              colors: ['#f6e27a', '#ffaa3b', '#ff8da6', '#ffffff'],
            });
            setPhase('sky');
          }}
        />
      )}

      {/* PHASE 4: 3D Lantern Sky Celebration */}
      {phase === 'sky' && (
        <div className="pointer-events-none fixed inset-0 z-10 flex flex-col items-center justify-between pt-20 pb-8">
          <div className="mt-2 px-4 text-center sm:mt-4">
            <p className="text-[11px] tracking-[0.26em] text-amber-200/75 uppercase">
              For Nikhila ✦ 2027
            </p>
            <h2 className="font-serif-display gold-text mt-1 text-3xl font-medium tracking-[0.12em] sm:text-5xl">
              Happy New Year, 2027.
            </h2>
          </div>

          <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-3 px-4">
            <button
              type="button"
              onClick={() => setPhase('letter')}
              className="ios-glass-cta inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold"
            >
              <MailOpen className="h-4 w-4" />
              Read Letter Again
            </button>

            <button
              type="button"
              onClick={handleMidnightRelease}
              className="ios-glass-pill inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium text-amber-100"
            >
              <Flame className="h-4 w-4 text-amber-300" />
              Midnight Release
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
