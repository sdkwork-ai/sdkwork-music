import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { MusicPlaybackSessionCommand, MusicTrack } from '../types/music';
import { trackAudioUrl } from '../types/music';
import { musicService } from '../services/musicService';

export type RepeatMode = 'off' | 'all' | 'one';

interface PlayerContextType {
  currentTrack: MusicTrack | null;
  queue: MusicTrack[];
  isPlaying: boolean;
  progress: number;
  duration: number;
  volume: number;
  shuffle: boolean;
  repeatMode: RepeatMode;
  playTrack: (track: MusicTrack, queue?: MusicTrack[]) => void;
  playQueue: (tracks: MusicTrack[], index?: number) => void;
  togglePlay: () => void;
  next: () => void;
  prev: () => void;
  seekTo: (seconds: number) => void;
  setVolume: (value: number) => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
}

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

const DEVICE_ID_KEY = 'sdkwork-music-device-id';

function getDeviceId(): string {
  try {
    let id = localStorage.getItem(DEVICE_ID_KEY);
    if (!id) {
      id =
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `device-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      localStorage.setItem(DEVICE_ID_KEY, id);
    }
    return id;
  } catch {
    return 'device-web';
  }
}

export function PlayerProvider({ children }: { children: ReactNode }) {
  const [queue, setQueue] = useState<MusicTrack[]>([]);
  const [index, setIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolumeState] = useState(0.8);
  const [shuffle, setShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('off');

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const sessionIdRef = useRef<string | null>(null);
  const stateRef = useRef({ queue, index, shuffle, repeatMode });
  stateRef.current = { queue, index, shuffle, repeatMode };

  const currentTrack = index >= 0 ? (queue[index] ?? null) : null;
  const duration = currentTrack?.durationSeconds ?? 0;

  const syncSession = useCallback(
    (track: MusicTrack | null, q: MusicTrack[], state: MusicPlaybackSessionCommand['playbackState'], posMs: number) => {
      const body: MusicPlaybackSessionCommand = {
        deviceId: getDeviceId(),
        currentTrackId: track?.id,
        queue: q.map((t) => t.id),
        positionMs: Math.round(posMs),
        playbackState: state,
      };
      void (async () => {
        try {
          if (!sessionIdRef.current) {
            const created = await musicService.createPlaybackSession(body);
            sessionIdRef.current = created.id;
          } else {
            await musicService.updatePlaybackSession(sessionIdRef.current, body);
          }
        } catch {
          // Playback must never break because session sync failed.
        }
      })();
    },
    [],
  );

  const startAt = useCallback(
    (q: MusicTrack[], i: number, autoplay = true) => {
      const t = q[i];
      if (!t) return;
      setQueue(q);
      setIndex(i);
      setProgress(0);
      setIsPlaying(autoplay);
      syncSession(t, q, autoplay ? 'playing' : 'paused', 0);
      void musicService
        .createPlayEvent({
          trackId: t.id,
          durationSeconds: t.durationSeconds,
          playedSeconds: 0,
          source: 'h5_player',
          occurredAt: new Date().toISOString(),
        })
        .catch(() => undefined);
    },
    [syncSession],
  );

  const playTrack = useCallback(
    (t: MusicTrack, q?: MusicTrack[]) => {
      startAt(q && q.length > 0 ? q : [t], q ? Math.max(0, q.findIndex((x) => x.id === t.id)) : 0);
    },
    [startAt],
  );

  const playQueue = useCallback(
    (tracks: MusicTrack[], i = 0) => {
      if (tracks.length > 0) startAt(tracks, Math.min(i, tracks.length - 1));
    },
    [startAt],
  );

  const nextTrack = useCallback(
    (auto = false) => {
      const { queue: q, index: i, shuffle: sh, repeatMode: rm } = stateRef.current;
      if (q.length === 0) return;
      if (auto && rm === 'one') {
        setProgress(0);
        return;
      }
      let ni: number;
      if (sh && q.length > 1) {
        do {
          ni = Math.floor(Math.random() * q.length);
        } while (ni === i);
      } else if (i + 1 < q.length) {
        ni = i + 1;
      } else if (rm === 'all') {
        ni = 0;
      } else {
        setIsPlaying(false);
        setProgress(0);
        return;
      }
      startAt(q, ni);
    },
    [startAt],
  );

  // Keep latest next() for the audio element's onEnded handler.
  const nextRef = useRef(nextTrack);
  nextRef.current = nextTrack;

  const prev = useCallback(() => {
    const { queue: q, index: i } = stateRef.current;
    if (progress > 3) {
      seekTo(0);
      return;
    }
    if (i > 0) startAt(q, i - 1);
    else seekTo(0);
  }, [progress, startAt]);

  const togglePlay = useCallback(() => {
    setIsPlaying((prevPlaying) => {
      const nextPlaying = !prevPlaying;
      if (currentTrack) {
        syncSession(currentTrack, queue, nextPlaying ? 'playing' : 'paused', progress * 1000);
      }
      return nextPlaying;
    });
  }, [currentTrack, queue, progress, syncSession]);

  const seekTo = useCallback(
    (seconds: number) => {
      const clamped = Math.max(0, Math.min(seconds, duration || seconds));
      setProgress(clamped);
      const audio = audioRef.current;
      if (audio && trackAudioUrl(currentTrack)) {
        audio.currentTime = clamped;
      }
    },
    [currentTrack, duration],
  );

  const setVolume = useCallback((value: number) => {
    const clamped = Math.max(0, Math.min(1, value));
    setVolumeState(clamped);
    if (audioRef.current) audioRef.current.volume = clamped;
  }, []);

  const toggleShuffle = useCallback(() => setShuffle((s) => !s), []);
  const cycleRepeat = useCallback(() => {
    setRepeatMode((m) => (m === 'off' ? 'all' : m === 'all' ? 'one' : 'off'));
  }, []);

  // Real audio element when the track carries a playable URL; otherwise the
  // progress timer below simulates playback so controls stay exercisable.
  useEffect(() => {
    const url = trackAudioUrl(currentTrack);
    const audio = audioRef.current;
    if (!audio) return;
    if (url) {
      if (audio.src !== url) audio.src = url;
      audio.volume = volume;
      if (isPlaying) {
        void audio.play().catch(() => undefined);
      } else {
        audio.pause();
      }
    } else if (!audio.paused) {
      audio.pause();
    }
    // volume intentionally excluded: setVolume drives it directly.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTrack, isPlaying]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onEnded = () => nextRef.current(true);
    const onTime = () => {
      if (trackAudioUrl(stateRef.current.queue[stateRef.current.index] ?? null)) {
        setProgress(audio.currentTime);
      }
    };
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('timeupdate', onTime);
    return () => {
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('timeupdate', onTime);
    };
  }, []);

  // Simulated-progress timer for tracks without a playable URL.
  const hasUrl = Boolean(trackAudioUrl(currentTrack));
  useEffect(() => {
    if (!isPlaying || !currentTrack || hasUrl) return;
    const timer = setInterval(() => {
      setProgress((p) => {
        if (duration > 0 && p + 1 >= duration) {
          nextRef.current(true);
          return 0;
        }
        return p + 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isPlaying, currentTrack, duration, hasUrl]);

  return (
    <PlayerContext.Provider
      value={{
        currentTrack,
        queue,
        isPlaying,
        progress,
        duration,
        volume,
        shuffle,
        repeatMode,
        playTrack,
        playQueue,
        togglePlay,
        next: () => nextTrack(false),
        prev,
        seekTo,
        setVolume,
        toggleShuffle,
        cycleRepeat,
      }}
    >
      {children}
      <audio ref={audioRef} preload="metadata" style={{ display: 'none' }} aria-hidden="true" />
    </PlayerContext.Provider>
  );
}

export function usePlayer(): PlayerContextType {
  const context = useContext(PlayerContext);
  if (context === undefined) {
    throw new Error('usePlayer must be used within a PlayerProvider');
  }
  return context;
}
