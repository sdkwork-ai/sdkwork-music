import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { MusicTrack } from '../types/music';
import { musicService } from '../services/musicService';
import { getDeviceId, trackAudioUrl } from '../utils/music';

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
  togglePlay: () => void;
  next: () => void;
  previous: () => void;
  seekTo: (time: number) => void;
  setVolume: (volume: number) => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
}

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

function pickNextIndex(currentIndex: number, length: number, shuffle: boolean, repeatMode: RepeatMode): number {
  if (length === 0) return -1;
  if (length === 1) return repeatMode === 'off' ? -1 : 0;
  if (shuffle) {
    let next = Math.floor(Math.random() * length);
    while (next === currentIndex) next = Math.floor(Math.random() * length);
    return next;
  }
  if (currentIndex + 1 < length) return currentIndex + 1;
  return repeatMode === 'all' ? 0 : -1;
}

export function PlayerProvider({ children }: { children: ReactNode }) {
  const [currentTrack, setCurrentTrack] = useState<MusicTrack | null>(null);
  const [queue, setQueue] = useState<MusicTrack[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.8);
  const [shuffle, setShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('off');

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const sessionIdRef = useRef<string | null>(null);
  const deviceIdRef = useRef<string>('pc-web-demo-device');
  const stateRef = useRef({ currentTrack, queue, shuffle, repeatMode, progress, duration });
  stateRef.current = { currentTrack, queue, shuffle, repeatMode, progress, duration };

  const recordTrackChange = useCallback((track: MusicTrack, nextQueue: MusicTrack[], playing: boolean) => {
    deviceIdRef.current = getDeviceId();
    void musicService
      .createPlayEvent({ trackId: track.id, durationSeconds: track.durationSeconds, playedSeconds: 0, source: 'pc_web' })
      .catch(() => undefined);
    const body = {
      deviceId: deviceIdRef.current,
      currentTrackId: track.id,
      queue: nextQueue.map((t) => t.id),
      positionMs: 0,
      playbackState: playing ? ('playing' as const) : ('paused' as const),
    };
    if (sessionIdRef.current) {
      void musicService.updatePlaybackSession(sessionIdRef.current, body).catch(() => undefined);
    } else {
      void musicService
        .createPlaybackSession(body)
        .then((session) => {
          sessionIdRef.current = session.id;
        })
        .catch(() => undefined);
    }
  }, []);

  const startTrack = useCallback(
    (track: MusicTrack, nextQueue: MusicTrack[]) => {
      setCurrentTrack(track);
      setQueue(nextQueue.length > 0 ? nextQueue : [track]);
      setProgress(0);
      setDuration(track.durationSeconds || 0);
      setIsPlaying(true);
      recordTrackChange(track, nextQueue.length > 0 ? nextQueue : [track], true);
    },
    [recordTrackChange],
  );

  const playTrack = useCallback(
    (track: MusicTrack, nextQueue?: MusicTrack[]) => {
      startTrack(track, nextQueue ?? (queue.length > 0 ? queue : [track]));
    },
    [queue, startTrack],
  );

  const advance = useCallback(
    (direction: 1 | -1) => {
      const { currentTrack: current, queue: q, shuffle: isShuffle, repeatMode: repeat } = stateRef.current;
      if (!current || q.length === 0) return;
      const index = q.findIndex((t) => t.id === current.id);
      let nextIndex = -1;
      if (direction === 1) {
        nextIndex = pickNextIndex(index, q.length, isShuffle, repeat);
      } else if (index > 0) {
        nextIndex = index - 1;
      } else if (repeat === 'all') {
        nextIndex = q.length - 1;
      }
      if (nextIndex < 0) {
        setIsPlaying(false);
        setProgress(0);
        if (audioRef.current) audioRef.current.pause();
        return;
      }
      startTrack(q[nextIndex], q);
    },
    [startTrack],
  );

  const next = useCallback(() => advance(1), [advance]);
  const previous = useCallback(() => {
    if (stateRef.current.progress > 3) {
      seekToRef.current(0);
      return;
    }
    advance(-1);
  }, [advance]);

  const seekTo = useCallback((time: number) => {
    const clamped = Math.max(0, Math.min(time, stateRef.current.duration || time));
    setProgress(clamped);
    if (audioRef.current && trackAudioUrl(stateRef.current.currentTrack)) {
      audioRef.current.currentTime = clamped;
    }
  }, []);
  const seekToRef = useRef(seekTo);
  seekToRef.current = seekTo;

  const togglePlay = useCallback(() => {
    setIsPlaying((prev) => !prev);
  }, []);

  const setVolume = useCallback((value: number) => {
    const clamped = Math.max(0, Math.min(1, value));
    setVolumeState(clamped);
    if (audioRef.current) audioRef.current.volume = clamped;
  }, []);

  const toggleShuffle = useCallback(() => setShuffle((v) => !v), []);
  const cycleRepeat = useCallback(() => {
    setRepeatMode((mode) => (mode === 'off' ? 'all' : mode === 'all' ? 'one' : 'off'));
  }, []);

  // Real audio element sync when a track with a playable URL is selected.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    const url = trackAudioUrl(currentTrack);
    if (!url) {
      audio.removeAttribute('src');
      audio.load();
      return;
    }
    if (audio.getAttribute('src') !== url) {
      audio.src = url;
      audio.load();
    }
    audio.volume = volume;
    if (isPlaying) {
      void audio.play().catch(() => undefined);
    } else {
      audio.pause();
    }
    // volume/isPlaying handled by dedicated effects below; this effect tracks selection.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTrack]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack || !trackAudioUrl(currentTrack)) return;
    if (isPlaying) {
      void audio.play().catch(() => undefined);
    } else {
      audio.pause();
    }
  }, [isPlaying, currentTrack]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  // Simulated progress for demo tracks without an audio URL.
  useEffect(() => {
    if (!isPlaying || !currentTrack || trackAudioUrl(currentTrack)) return;
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        const limit = stateRef.current.duration || currentTrack.durationSeconds || 0;
        if (limit > 0 && prev + 1 >= limit) {
          window.clearInterval(timer);
          const { queue: q, shuffle: isShuffle, repeatMode: repeat } = stateRef.current;
          if (repeat === 'one') {
            return 0;
          }
          const index = q.findIndex((t) => t.id === currentTrack.id);
          const nextIndex = pickNextIndex(index, q.length, isShuffle, repeat);
          if (nextIndex >= 0 && q[nextIndex]) {
            window.setTimeout(() => startTrack(q[nextIndex], q), 0);
            return 0;
          }
          setIsPlaying(false);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying, currentTrack, startTrack]);

  const handleTimeUpdate = useCallback(() => {
    if (audioRef.current) setProgress(audioRef.current.currentTime);
  }, []);

  const handleLoadedMetadata = useCallback(() => {
    if (audioRef.current && Number.isFinite(audioRef.current.duration)) {
      setDuration(Math.floor(audioRef.current.duration));
    }
  }, []);

  const handleEnded = useCallback(() => {
    const { queue: q, repeatMode: repeat, currentTrack: current, shuffle: isShuffle } = stateRef.current;
    if (repeat === 'one' && current) {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        void audioRef.current.play().catch(() => undefined);
      }
      setProgress(0);
      return;
    }
    if (!current) return;
    const index = q.findIndex((t) => t.id === current.id);
    const nextIndex = pickNextIndex(index, q.length, isShuffle, repeat);
    if (nextIndex >= 0 && q[nextIndex]) {
      startTrack(q[nextIndex], q);
    } else {
      setIsPlaying(false);
      setProgress(0);
    }
  }, [startTrack]);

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
        togglePlay,
        next,
        previous,
        seekTo,
        setVolume,
        toggleShuffle,
        cycleRepeat,
      }}
    >
      {children}
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleEnded}
        preload="metadata"
      />
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const context = useContext(PlayerContext);
  if (context === undefined) {
    throw new Error('usePlayer must be used within a PlayerProvider');
  }
  return context;
}
