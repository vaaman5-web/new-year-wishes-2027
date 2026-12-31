import { useCallback, useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  PenLine,
  Volume2,
  VolumeX,
  Flame,
  Calculator,
  Share2,
  Check,
} from 'lucide-react';
import ThreeScene from './components/ThreeScene';
import EquationWishesIntro from './components/EquationWishesIntro';
import OpeningLetterScene from './components/OpeningLetterScene';
import WishStudioModal from './components/WishStudioModal';
import SealingAnimation from './components/SealingAnimation';
import WishViewerModal from './components/WishViewerModal';
import { SEED_WISHES, decodeWishFromUrl } from './utils/wishCodec';
import { soundEngine } from './utils/sound';

const STORAGE_KEY = 'wishes_2027_lanterns_v1';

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
  const [sharedWish] = useState(() => decodeWishFromUrl());
  const [phase, setPhase] = useState('intro'); // 'intro' | 'letter' | 'sky'
  const [wishes, setWishes] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      const combined = [...SEED_WISHES, ...(Array.isArray(parsed) ? parsed : [])];
      if (sharedWish && !combined.some((w) => w.message === sharedWish.message)) {
        return [sharedWish, ...combined];
      }
      return combined;
    } catch {
      return sharedWish ? [sharedWish, ...SEED_WISHES] : SEED_WISHES;
    }
  });

  const [isComposing, setIsComposing] = useState(false);
  const [sealingWish, setSealingWish] = useState(null);
  const [selectedWish, setSelectedWish] = useState(null);
  const [hoveredWish, setHoveredWish] = useState(null);
  const [latestLanternTrigger, setLatestLanternTrigger] = useState(null);
  const [midnightBurstCount, setMidnightBurstCount] = useState(0);
  const [muted, setMuted] = useState(false);
  const [siteCopied, setSiteCopied] = useState(false);

  const countdownLabel = useCountdownTo2027();

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
    if (!next) {
      soundEngine.startAmbient();
    }
  };

  const handleEnterLetterScene = useCallback(() => {
    setPhase('letter');
    soundEngine.startAmbient();
  }, []);

  const handleSealWish = (newWish) => {
    setIsComposing(false);
    setSealingWish(newWish);

    setWishes((prev) => [newWish, ...prev]);
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const existing = saved ? JSON.parse(saved) : [];
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify([newWish, ...(Array.isArray(existing) ? existing : [])].slice(0, 25))
      );
    } catch {
      // ignore storage quota errors
    }
  };

  const handleLaunchTriggered = useCallback((wish) => {
    setLatestLanternTrigger(wish);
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

  const handleCopySiteLink = async () => {
    try {
      const base = `${window.location.origin}${window.location.pathname}`;
      await navigator.clipboard.writeText(base);
      setSiteCopied(true);
      setTimeout(() => setSiteCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const threeMode =
    phase === 'intro'
      ? 'intro'
      : sealingWish
        ? 'sealing'
        : isComposing
          ? 'compose'
          : selectedWish
            ? 'view'
            : 'sky';

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#050711] text-white">
      {/* Persistent 3D WebGL World */}
      <ThreeScene
        mode={threeMode}
        wishes={wishes}
        latestLanternTrigger={latestLanternTrigger}
        midnightBurstCount={midnightBurstCount}
        onSelectWish={(w) => setSelectedWish(w)}
        onHoverWish={(w) => setHoveredWish(w)}
      />

      {/* Top Navigation Bar */}
      <header className="pointer-events-none fixed top-0 right-0 left-0 z-20 flex items-center justify-between px-4 py-4 sm:px-8">
        <div className="pointer-events-auto flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-amber-300/30 bg-[#0b0e1c]/80 text-amber-300 backdrop-blur-md">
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
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/20 bg-[#0b0e1c]/75 px-3.5 py-2 text-xs font-medium text-amber-100/85 backdrop-blur-md transition hover:border-amber-200/45 hover:bg-[#131830]"
            >
              <Calculator className="h-3.5 w-3.5 text-amber-300" />
              <span className="hidden sm:inline">Wishes Equation</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCopySiteLink}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0b0e1c]/75 px-3.5 py-2 text-xs font-medium text-white/85 backdrop-blur-md transition hover:bg-white/10"
          >
            {siteCopied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="hidden sm:inline">Link Copied</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Share</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#0b0e1c]/75 text-white/80 backdrop-blur-md transition hover:bg-white/10"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* PHASE 1: Video 1 Golden Equation Wishes Intro */}
      {phase === 'intro' && (
        <EquationWishesIntro
          onContinue={handleEnterLetterScene}
          ctaLabel="Open Your Letter"
          subtitle={
            sharedWish
              ? `A sealed 2027 letter ${sharedWish.from ? `from ${sharedWish.from}` : 'awaits you'}`
              : 'A 2027 New Year wish awaits you'
          }
        />
      )}

      {/* PHASE 2: Opening Letter Scene (Envelope -> Tap Seal -> Read Letter) */}
      {phase === 'letter' && !isComposing && !sealingWish && (
        <OpeningLetterScene
          wish={sharedWish || wishes[0]}
          onReleaseLantern={() => {
            const activeWish = sharedWish || wishes[0];
            setLatestLanternTrigger({ ...activeWish, id: `hero-${Date.now()}` });
            soundEngine.playLanternLaunch();
            confetti({
              particleCount: 50,
              spread: 70,
              origin: { y: 0.6 },
              colors: ['#f6e27a', '#ffaa3b', '#ff8da6', '#ffffff'],
            });
            setPhase('sky');
          }}
          onWriteReply={() => setIsComposing(true)}
          onExploreSky={() => setPhase('sky')}
        />
      )}

      {/* PHASE 2: Video 2 + Video 1 Fusion Lantern Sky UI */}
      {phase === 'sky' && !isComposing && !sealingWish && (
        <div className="pointer-events-none fixed inset-0 z-10 flex flex-col items-center justify-between pt-20 pb-8">
          {/* Wishes Hero Banner (Video 1 golden style over Video 2 lake) */}
          <div className="mt-2 px-4 text-center sm:mt-4">
            <p className="text-[11px] tracking-[0.26em] text-amber-200/75 uppercase">
              {wishes.length} Wishes Floating Tonight
            </p>
            <h2 className="font-serif-display gold-text mt-1 text-3xl font-medium tracking-[0.12em] sm:text-5xl">
              Happy New Year, 2027.
            </h2>
            <p className="mx-auto mt-2 max-w-md text-xs text-amber-50/70 sm:text-sm">
              Click any glowing lantern in the 3D sky to read a wish, or write your own and watch it rise over the lake.
            </p>
          </div>

          {/* Hover Tooltip for 3D Lantern */}
          {hoveredWish && !selectedWish && (
            <div className="pointer-events-none rounded-full border border-amber-200/35 bg-[#090c18]/85 px-4 py-1.5 text-xs text-amber-100 shadow-lg backdrop-blur-md">
              <span className="font-handwriting text-base text-amber-300">
                {hoveredWish.to}
              </span>{' '}
              <span className="text-white/60">— Click lantern to read</span>
            </div>
          )}

          {/* Bottom Action Dock */}
          <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-3 px-4">
            <button
              type="button"
              onClick={() => setIsComposing(true)}
              className="group inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-rose-300 via-amber-200 to-amber-300 px-6 py-3 text-sm font-bold text-[#191108] shadow-[0_0_35px_rgba(251,191,36,0.45)] transition hover:scale-[1.03] hover:shadow-[0_0_45px_rgba(251,191,36,0.7)]"
            >
              <PenLine className="h-4 w-4" />
              Write a 2027 Wish
            </button>

            <button
              type="button"
              onClick={handleMidnightRelease}
              className="inline-flex items-center gap-2 rounded-full border border-amber-200/30 bg-[#0b0e1c]/80 px-5 py-3 text-sm font-medium text-amber-100 backdrop-blur-md transition hover:border-amber-200/60 hover:bg-[#141a33]"
            >
              <Flame className="h-4 w-4 text-amber-300" />
              Midnight Release
            </button>
          </div>
        </div>
      )}

      {/* Wish Composer Modal */}
      {isComposing && (
        <WishStudioModal
          onClose={() => setIsComposing(false)}
          onSeal={handleSealWish}
        />
      )}

      {/* 3D Envelope-to-Lantern Sealing Sequence */}
      {sealingWish && (
        <SealingAnimation
          wish={sealingWish}
          onLaunchTriggered={handleLaunchTriggered}
          onComplete={() => setSealingWish(null)}
        />
      )}

      {/* Wish Reader Modal */}
      {selectedWish && (
        <WishViewerModal
          wish={selectedWish}
          onClose={() => setSelectedWish(null)}
          onWriteOwn={() => {
            setSelectedWish(null);
            setIsComposing(true);
          }}
        />
      )}
    </div>
  );
}
