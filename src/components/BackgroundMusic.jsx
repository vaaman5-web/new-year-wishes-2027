import { useEffect, useRef } from 'react';

const VIDEO_ID = 'GZjt_sA2eso';

export default function BackgroundMusic({ started, muted }) {
  const playerRef = useRef(null);
  const readyRef = useRef(false);
  const startedRef = useRef(started);
  const mutedRef = useRef(muted);

  useEffect(() => {
    startedRef.current = started;
    if (readyRef.current && playerRef.current && started) {
      try {
        if (mutedRef.current) {
          playerRef.current.mute();
        } else {
          playerRef.current.unMute();
          playerRef.current.setVolume(65);
        }
        playerRef.current.playVideo();
      } catch {
        // ignore
      }
    }
  }, [started]);

  useEffect(() => {
    mutedRef.current = muted;
    if (readyRef.current && playerRef.current) {
      try {
        if (muted) {
          playerRef.current.mute();
        } else {
          playerRef.current.unMute();
          playerRef.current.setVolume(65);
          if (startedRef.current) {
            playerRef.current.playVideo();
          }
        }
      } catch {
        // ignore
      }
    }
  }, [muted]);

  useEffect(() => {
    const initPlayer = () => {
      if (playerRef.current || !window.YT?.Player) return;
      playerRef.current = new window.YT.Player('yt-bg-music', {
        videoId: VIDEO_ID,
        playerVars: {
          autoplay: 0,
          controls: 0,
          loop: 1,
          playlist: VIDEO_ID,
          modestbranding: 1,
          rel: 0,
          playsinline: 1,
        },
        events: {
          onReady: (e) => {
            readyRef.current = true;
            if (mutedRef.current) {
              e.target.mute();
            } else {
              e.target.unMute();
              e.target.setVolume(65);
            }
            if (startedRef.current) {
              e.target.playVideo();
            }
          },
        },
      });
    };

    if (window.YT && window.YT.Player) {
      initPlayer();
    } else {
      const prevCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prevCallback?.();
        initPlayer();
      };
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        document.body.appendChild(tag);
      }
    }

    return () => {
      if (playerRef.current?.destroy) {
        try {
          playerRef.current.destroy();
        } catch {
          // ignore
        }
        playerRef.current = null;
        readyRef.current = false;
      }
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed -bottom-10 -left-10 h-1 w-1 overflow-hidden opacity-0"
      aria-hidden="true"
    >
      <div id="yt-bg-music" />
    </div>
  );
}
