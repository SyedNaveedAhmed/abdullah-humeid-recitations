import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { DEFAULT_PLAYLISTS } from '../data/defaultPlaylists';
import { applyPageSeo } from '../data/seo';
import { FEATURED_SURAHS, SURAHS, getSurahByNumber } from '../data/surahs';
import type {
  ListeningProgress,
  NavPage,
  PlaybackSource,
  PlayerMode,
  Playlist,
  RepeatMode,
  Surah,
  ThemeMode,
} from '../types';
import {
  registerMediaSessionHandlers,
  updateMediaSessionMetadata,
  updateMediaSessionPlaybackState,
  updateMediaSessionPositionState,
} from '../utils/mediaSession';
import {
  extractYouTubeVideoId,
  loadYouTubeIframeAPI,
  type YTPlayerInstance,
} from '../utils/youtube';

const STORAGE_KEYS = {
  theme: 'ah_theme_v1',
  favourites: 'ah_favourites_v1',
  playlists: 'ah_playlists_v1',
  progress: 'ah_progress_v1',
  lastSurah: 'ah_last_surah_v1',
  volume: 'ah_volume_v1',
  repeat: 'ah_repeat_v1',
  shuffle: 'ah_shuffle_v1',
  speed: 'ah_speed_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

interface ToastMessage {
  id: number;
  text: string;
}

interface LocalAudioEntry {
  url: string;
  fileName: string;
}

interface AppContextValue {
  // Navigation & theme
  activePage: NavPage;
  navigate: (page: NavPage) => void;
  theme: ThemeMode;
  toggleTheme: () => void;

  // Player state
  currentSurah: Surah | null;
  currentSurahNumber: number | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  playbackRate: number;
  repeatMode: RepeatMode;
  shuffle: boolean;
  playerMode: PlayerMode;
  isPlayerVisible: boolean;
  isMobilePlayerExpanded: boolean;
  playbackSource: PlaybackSource;
  isBuffering: boolean;
  isPreviewMode: boolean;
  isYouTubeMode: boolean;
  isDirectAudioMode: boolean;
  activeYouTubeId: string | null;
  queue: number[];
  localAudioMap: Record<number, LocalAudioEntry>;

  // Player actions
  playSurah: (surahNumber: number, options?: { resume?: boolean; startTime?: number; queue?: number[]; openVideo?: boolean }) => void;
  togglePlay: () => void;
  pause: () => void;
  seek: (seconds: number) => void;
  playNext: () => void;
  playPrev: () => void;
  setVolume: (value: number) => void;
  toggleMute: () => void;
  setPlaybackRate: (rate: number) => void;
  cycleRepeat: () => void;
  toggleShuffle: () => void;
  setPlayerMode: (mode: PlayerMode) => void;
  closePlayer: () => void;
  setMobilePlayerExpanded: (expanded: boolean) => void;
  playPlaylist: (playlist: Playlist, startIndex?: number) => void;
  attachLocalAudio: (surahNumber: number, file: File) => void;
  removeFromQueue: (surahNumber: number) => void;
  addToQueue: (surahNumber: number) => void;

  // Library interactions
  favourites: number[];
  toggleFavourite: (surahNumber: number) => void;
  isFavourite: (surahNumber: number) => boolean;

  playlists: Playlist[];
  createPlaylist: (name: string, description?: string) => Playlist;
  deletePlaylist: (playlistId: string) => void;
  renamePlaylist: (playlistId: string, name: string, description?: string) => void;
  addSurahToPlaylist: (playlistId: string, surahNumber: number) => void;
  removeSurahFromPlaylist: (playlistId: string, surahNumber: number) => void;

  // Continue listening
  progressMap: Record<number, ListeningProgress>;
  lastListening: ListeningProgress | null;
  recentlyPlayed: ListeningProgress[];
  clearListeningHistory: () => void;

  // Overlays & modals
  quickPickerOpen: boolean;
  setQuickPickerOpen: (open: boolean) => void;
  playlistModalSurah: number | null;
  setPlaylistModalSurah: (surahNumber: number | null) => void;
  queueOpen: boolean;
  setQueueOpen: (open: boolean) => void;
  librarySearchQuery: string;
  setLibrarySearchQuery: (query: string) => void;

  // Toasts
  toast: ToastMessage | null;
  showToast: (text: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const DEFAULT_QUEUE = FEATURED_SURAHS.map((s) => s.number);

const PAGE_TO_PATH: Record<NavPage, string> = {
  home: '/',
  surahs: '/surahs',
  juz: '/juz',
  favourites: '/favourites',
  about: '/about',
};

function getPageFromPathname(pathname: string): NavPage {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/surahs') return 'surahs';
  if (clean === '/juz') return 'juz';
  if (clean === '/favourites') return 'favourites';
  if (clean === '/about') return 'about';
  return 'home';
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activePage, setActivePage] = useState<NavPage>(() =>
    typeof window !== 'undefined' ? getPageFromPathname(window.location.pathname) : 'home'
  );
  const [theme, setTheme] = useState<ThemeMode>(() =>
    readStorage<ThemeMode>(STORAGE_KEYS.theme, 'dark')
  );

  const [favourites, setFavourites] = useState<number[]>(() =>
    readStorage<number[]>(STORAGE_KEYS.favourites, [12, 36, 18, 19])
  );
  const [playlists, setPlaylists] = useState<Playlist[]>(() =>
    readStorage<Playlist[]>(STORAGE_KEYS.playlists, DEFAULT_PLAYLISTS)
  );
  const [progressMap, setProgressMap] = useState<Record<number, ListeningProgress>>(() =>
    readStorage<Record<number, ListeningProgress>>(STORAGE_KEYS.progress, {})
  );

  const initialLastSurah = useMemo(
    () => readStorage<number | null>(STORAGE_KEYS.lastSurah, null),
    []
  );

  const [currentSurahNumber, setCurrentSurahNumber] = useState<number | null>(initialLastSurah);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(() => {
    if (initialLastSurah === null) return 0;
    const saved = readStorage<Record<number, ListeningProgress>>(STORAGE_KEYS.progress, {});
    return saved[initialLastSurah]?.position ?? 0;
  });
  const [duration, setDuration] = useState(() => {
    const surah = getSurahByNumber(initialLastSurah);
    return surah?.durationSeconds ?? 0;
  });

  const [volume, setVolumeState] = useState<number>(() =>
    readStorage<number>(STORAGE_KEYS.volume, 0.85)
  );
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRateState] = useState<number>(() =>
    readStorage<number>(STORAGE_KEYS.speed, 1)
  );
  const [repeatMode, setRepeatMode] = useState<RepeatMode>(() =>
    readStorage<RepeatMode>(STORAGE_KEYS.repeat, 'off')
  );
  const [shuffle, setShuffle] = useState<boolean>(() =>
    readStorage<boolean>(STORAGE_KEYS.shuffle, false)
  );
  const [playerMode, setPlayerModeState] = useState<PlayerMode>('audio');
  const [isPlayerVisible, setIsPlayerVisible] = useState<boolean>(() => initialLastSurah !== null);
  const [isMobilePlayerExpanded, setIsMobilePlayerExpanded] = useState(false);
  const [queue, setQueue] = useState<number[]>(DEFAULT_QUEUE);
  const [localAudioMap, setLocalAudioMap] = useState<Record<number, LocalAudioEntry>>({});
  const [failedAudioSurahs, setFailedAudioSurahs] = useState<Record<number, boolean>>({});
  const [isBuffering, setIsBuffering] = useState(false);

  // UI Overlays
  const [quickPickerOpen, setQuickPickerOpen] = useState(false);
  const [playlistModalSurah, setPlaylistModalSurah] = useState<number | null>(null);
  const [queueOpen, setQueueOpen] = useState(false);
  const [librarySearchQuery, setLibrarySearchQuery] = useState('');

  // Toast
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ytContainerRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YTPlayerInstance | null>(null);
  const ytReadyRef = useRef<boolean>(false);
  const ytLoadedVideoIdRef = useRef<string | null>(null);
  const ytInitializingRef = useRef<boolean>(false);
  const lastSavedSecRef = useRef<number>(-1);
  const currentTimeRef = useRef<number>(currentTime);
  const durationRef = useRef<number>(duration);
  const currentSurahRef = useRef<Surah | null>(null);
  const isPlayingRef = useRef<boolean>(isPlaying);
  const volumeRef = useRef<number>(volume);
  const isMutedRef = useRef<boolean>(isMuted);
  const playbackRateRef = useRef<number>(playbackRate);
  const isYouTubeModeRef = useRef<boolean>(false);
  const playbackSourceRef = useRef<PlaybackSource>('preview');
  const lastMediaSessionPosUpdateRef = useRef<number>(0);
  const programmaticAudioPauseRef = useRef<boolean>(false);
  const pendingAudioSeekRef = useRef<number | null>(null);
  const handleEndedRef = useRef<() => void>(() => {});
  const mediaHandlersRef = useRef<{
    play: () => void;
    pause: () => void;
    prev: () => void;
    next: () => void;
    seekTo: (s: number) => void;
    seekBy: (d: number) => void;
    stop: () => void;
  }>({
    play: () => {},
    pause: () => {},
    prev: () => {},
    next: () => {},
    seekTo: () => {},
    seekBy: () => {},
    stop: () => {},
  });

  const currentSurah = useMemo(
    () => (currentSurahNumber !== null ? getSurahByNumber(currentSurahNumber) ?? null : null),
    [currentSurahNumber]
  );

  useEffect(() => {
    currentTimeRef.current = currentTime;
  }, [currentTime]);

  useEffect(() => {
    durationRef.current = duration;
  }, [duration]);

  useEffect(() => {
    currentSurahRef.current = currentSurah;
  }, [currentSurah]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  const localAudioUrl = currentSurah ? localAudioMap[currentSurah.number]?.url ?? null : null;
  const authorizedAudioUrl =
    currentSurah && currentSurah.audioUrl && !failedAudioSurahs[currentSurah.number]
      ? currentSurah.audioUrl
      : null;
  const surahYouTubeId = currentSurah ? extractYouTubeVideoId(currentSurah.videoUrl) : null;

  /**
   * Single-active-engine coordinator:
   * - Video mode prefers YouTube video when available, else falls back to audio/preview.
   * - Audio mode prefers local uploaded audio -> authorized direct audio -> YouTube -> preview.
   * Strictly ensures only one playback engine is active at any time.
   */
  const playbackSource: PlaybackSource = useMemo(() => {
    if (!currentSurah) return 'preview';
    if (playerMode === 'video') {
      if (surahYouTubeId) return 'youtube';
      if (localAudioUrl) return 'local';
      if (authorizedAudioUrl) return 'audio';
      return 'preview';
    }
    if (localAudioUrl) return 'local';
    if (authorizedAudioUrl) return 'audio';
    if (surahYouTubeId) return 'youtube';
    return 'preview';
  }, [currentSurah, playerMode, localAudioUrl, authorizedAudioUrl, surahYouTubeId]);

  const activeAudioUrl =
    playbackSource === 'local'
      ? localAudioUrl
      : playbackSource === 'audio'
        ? authorizedAudioUrl
        : null;

  const activeYouTubeId = playbackSource === 'youtube' ? surahYouTubeId : null;

  const isDirectAudioMode = playbackSource === 'local' || playbackSource === 'audio';
  const isYouTubeMode = playbackSource === 'youtube';
  const isPreviewMode = playbackSource === 'preview';

  useEffect(() => {
    volumeRef.current = volume;
  }, [volume]);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    playbackRateRef.current = playbackRate;
  }, [playbackRate]);

  useEffect(() => {
    isYouTubeModeRef.current = isYouTubeMode;
  }, [isYouTubeMode]);

  useEffect(() => {
    playbackSourceRef.current = playbackSource;
  }, [playbackSource]);

  // Preload YouTube IFrame API script so the first play responds instantly
  useEffect(() => {
    loadYouTubeIframeAPI().catch(() => {
      // Ignore network failure if offline; player handles gracefully
    });
  }, []);

  const showToast = useCallback((text: string) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), text });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2800);
  }, []);

  // Theme application & persistence
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    writeStorage(STORAGE_KEYS.theme, theme);
  }, [theme]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.favourites, favourites);
  }, [favourites]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.playlists, playlists);
  }, [playlists]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.volume, volume);
  }, [volume]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.repeat, repeatMode);
  }, [repeatMode]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.shuffle, shuffle);
  }, [shuffle]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.speed, playbackRate);
  }, [playbackRate]);

  useEffect(() => {
    if (currentSurahNumber !== null) {
      writeStorage(STORAGE_KEYS.lastSurah, currentSurahNumber);
    }
  }, [currentSurahNumber]);

  const saveProgress = useCallback((surahNumber: number, position: number, dur: number) => {
    if (dur <= 0) return;
    const clampedPos = Math.max(0, Math.min(position, dur));
    setProgressMap((prev) => {
      const next: Record<number, ListeningProgress> = {
        ...prev,
        [surahNumber]: {
          surahNumber,
          position: clampedPos,
          duration: dur,
          updatedAt: Date.now(),
        },
      };
      writeStorage(STORAGE_KEYS.progress, next);
      return next;
    });
  }, []);

  // Sync audio element properties
  useEffect(() => {
    const el = audioRef.current;
    if (el) {
      el.volume = isMuted ? 0 : volume;
    }
    const yt = ytPlayerRef.current;
    if (yt && ytReadyRef.current) {
      try {
        yt.setVolume(Math.round(volume * 100));
        if (isMuted || volume === 0) yt.mute();
        else yt.unMute();
      } catch {
        // Ignore transient YT API state errors
      }
    }
  }, [volume, isMuted]);

  useEffect(() => {
    const el = audioRef.current;
    if (el) {
      el.playbackRate = playbackRate;
    }
    const yt = ytPlayerRef.current;
    if (yt && ytReadyRef.current) {
      try {
        yt.setPlaybackRate(playbackRate);
      } catch {
        // Ignore unsupported playback rate error
      }
    }
  }, [playbackRate]);

  // Helper to read exact live timestamp from whichever engine is active
  const readLivePosition = useCallback((): number => {
    const src = playbackSourceRef.current;
    if (src === 'local' || src === 'audio') {
      const el = audioRef.current;
      if (el && Number.isFinite(el.currentTime)) return el.currentTime;
    } else if (src === 'youtube') {
      const yt = ytPlayerRef.current;
      if (yt && ytReadyRef.current) {
        try {
          const t = yt.getCurrentTime();
          if (Number.isFinite(t) && t >= 0) return t;
        } catch {
          // Fall back to ref
        }
      }
    }
    return currentTimeRef.current;
  }, []);

  const flushCurrentProgress = useCallback(() => {
    const surah = currentSurahRef.current;
    const dur = durationRef.current;
    if (!surah || dur <= 0) return;
    const pos = readLivePosition();
    currentTimeRef.current = pos;
    saveProgress(surah.number, pos, dur);
  }, [readLivePosition, saveProgress]);

  // Load real HTML5 audio src whenever track/source changes (and explicitly pause when inactive)
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    if (activeAudioUrl) {
      const needsLoad = el.getAttribute('src') !== activeAudioUrl;
      const targetPos = Math.max(0, currentTimeRef.current);
      if (needsLoad) {
        pendingAudioSeekRef.current = targetPos;
        el.src = activeAudioUrl;
        el.load();
      } else if (Math.abs(el.currentTime - targetPos) > 1.5) {
        try {
          el.currentTime = targetPos;
        } catch {
          pendingAudioSeekRef.current = targetPos;
        }
      }
      el.playbackRate = playbackRateRef.current;
      el.volume = isMutedRef.current ? 0 : volumeRef.current;
      if (isPlayingRef.current) {
        setIsBuffering(true);
        el.play()
          .then(() => {
            setIsBuffering(false);
          })
          .catch(() => {
            setIsBuffering(false);
            setIsPlaying(false);
          });
      }
    } else {
      programmaticAudioPauseRef.current = true;
      el.pause();
      if (el.getAttribute('src')) {
        el.removeAttribute('src');
        el.load();
      }
      window.setTimeout(() => {
        setIsBuffering(false);
        programmaticAudioPauseRef.current = false;
      }, 0);
    }
  }, [activeAudioUrl]);

  // Play / Pause sync for HTML5 audio
  useEffect(() => {
    const el = audioRef.current;
    if (!el || !activeAudioUrl) return;
    if (isPlaying) {
      el.play().catch(() => {
        setIsBuffering(false);
        setIsPlaying(false);
      });
    } else {
      programmaticAudioPauseRef.current = true;
      el.pause();
      window.setTimeout(() => {
        programmaticAudioPauseRef.current = false;
      }, 0);
    }
  }, [isPlaying, activeAudioUrl]);

  // Manage YouTube IFrame Player lifecycle & track loading
  useEffect(() => {
    if (!activeYouTubeId) {
      if (ytPlayerRef.current && ytReadyRef.current) {
        try {
          ytPlayerRef.current.pauseVideo();
        } catch {
          // Ignore
        }
      }
      return;
    }

    const startSeconds = Math.max(0, Math.floor(currentTimeRef.current));

    const applySettingsAndLoad = (player: YTPlayerInstance) => {
      try {
        player.setVolume(Math.round(volumeRef.current * 100));
        if (isMutedRef.current || volumeRef.current === 0) player.mute();
        else player.unMute();
        player.setPlaybackRate(playbackRateRef.current);

        if (ytLoadedVideoIdRef.current !== activeYouTubeId) {
          ytLoadedVideoIdRef.current = activeYouTubeId;
          if (isPlayingRef.current) {
            setIsBuffering(true);
            player.loadVideoById({ videoId: activeYouTubeId, startSeconds });
          } else {
            player.cueVideoById({ videoId: activeYouTubeId, startSeconds });
          }
        } else {
          // Returning to the same YouTube video (e.g., Audio -> Video switch): sync position cleanly
          try {
            const ytPos = player.getCurrentTime();
            if (!Number.isFinite(ytPos) || Math.abs(ytPos - startSeconds) > 1.5) {
              player.seekTo(startSeconds, true);
            }
          } catch {
            player.seekTo(startSeconds, true);
          }
          if (isPlayingRef.current) {
            player.playVideo();
          }
        }
      } catch {
        // Ignore transient YT API error
      }
    };

    if (ytPlayerRef.current && ytReadyRef.current) {
      applySettingsAndLoad(ytPlayerRef.current);
      return;
    }

    if (ytInitializingRef.current) return;
    ytInitializingRef.current = true;

    let cancelled = false;
    loadYouTubeIframeAPI()
      .then((YT) => {
        if (cancelled || !ytContainerRef.current) {
          ytInitializingRef.current = false;
          return;
        }
        ytLoadedVideoIdRef.current = activeYouTubeId;
        ytPlayerRef.current = new YT.Player(ytContainerRef.current, {
          width: '100%',
          height: '100%',
          videoId: activeYouTubeId,
          playerVars: {
            autoplay: isPlayingRef.current ? 1 : 0,
            start: startSeconds,
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
            enablejsapi: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              ytReadyRef.current = true;
              ytInitializingRef.current = false;
              const p = event.target;
              try {
                p.setVolume(Math.round(volumeRef.current * 100));
                if (isMutedRef.current || volumeRef.current === 0) p.mute();
                else p.unMute();
                p.setPlaybackRate(playbackRateRef.current);
                const dur = p.getDuration();
                if (Number.isFinite(dur) && dur > 0) {
                  setDuration(dur);
                }
                if (isPlayingRef.current) {
                  p.playVideo();
                }
              } catch {
                // Ignore
              }
            },
            onStateChange: (event) => {
              if (playbackSourceRef.current !== 'youtube') return;
              const state = event.data;
              if (state === YT.PlayerState.ENDED) {
                setIsBuffering(false);
                handleEndedRef.current();
              } else if (state === YT.PlayerState.BUFFERING) {
                setIsBuffering(true);
              } else if (state === YT.PlayerState.PLAYING) {
                setIsBuffering(false);
                setIsPlaying(true);
                try {
                  const dur = event.target.getDuration();
                  if (Number.isFinite(dur) && dur > 0) {
                    setDuration(dur);
                  }
                } catch {
                  // Ignore
                }
              } else if (state === YT.PlayerState.PAUSED) {
                setIsBuffering(false);
                flushCurrentProgress();
                setIsPlaying(false);
              }
            },
            onError: () => {
              if (playbackSourceRef.current !== 'youtube') return;
              setIsBuffering(false);
              showToast('YouTube video could not be played in embed mode — try Next/Prev or attach a local audio file.');
              setIsPlaying(false);
            },
          },
        });
      })
      .catch(() => {
        ytInitializingRef.current = false;
        showToast('Could not load YouTube player API. Check your internet connection.');
      });

    return () => {
      cancelled = true;
    };
  }, [activeYouTubeId, showToast, flushCurrentProgress]);

  // Play / Pause sync for YouTube player
  useEffect(() => {
    const yt = ytPlayerRef.current;
    if (!yt || !ytReadyRef.current || !activeYouTubeId) return;
    try {
      if (isPlaying) {
        if (isMutedRef.current || volumeRef.current === 0) yt.mute();
        else yt.unMute();
        yt.playVideo();
      } else {
        yt.pauseVideo();
      }
    } catch {
      // Ignore transient YT state error
    }
  }, [isPlaying, activeYouTubeId]);

  // Poll YouTube playback time while active & playing
  useEffect(() => {
    if (!isYouTubeMode || !isPlaying || !currentSurah) return;

    const timer = window.setInterval(() => {
      const yt = ytPlayerRef.current;
      if (!yt || !ytReadyRef.current) return;
      try {
        const time = yt.getCurrentTime();
        const dur = yt.getDuration();
        if (Number.isFinite(dur) && dur > 0 && Math.abs(dur - durationRef.current) > 1) {
          setDuration(dur);
        }
        if (Number.isFinite(time) && time >= 0) {
          setCurrentTime(time);
          const wholeSec = Math.floor(time);
          if (wholeSec % 3 === 0 && wholeSec !== lastSavedSecRef.current && dur > 0) {
            lastSavedSecRef.current = wholeSec;
            saveProgress(currentSurah.number, time, dur);
          }
        }
      } catch {
        // Ignore transient YT state error
      }
    }, 300);

    return () => window.clearInterval(timer);
  }, [isYouTubeMode, isPlaying, currentSurah, saveProgress]);

  // Smooth preview playback engine (used when no audio file is attached yet)
  useEffect(() => {
    if (!isPlaying || !isPreviewMode || !currentSurah) return;

    const intervalMs = 250;
    const timer = window.setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + (intervalMs / 1000) * playbackRate;
        const dur = durationRef.current || currentSurah.durationSeconds;
        if (next >= dur) {
          window.setTimeout(() => handleEndedRef.current(), 0);
          return dur;
        }
        const wholeSec = Math.floor(next);
        if (wholeSec % 3 === 0 && wholeSec !== lastSavedSecRef.current) {
          lastSavedSecRef.current = wholeSec;
          saveProgress(currentSurah.number, next, dur);
        }
        return next;
      });
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [isPlaying, isPreviewMode, currentSurah, playbackRate, saveProgress]);

  // Save progress reliably on mobile & desktop lifecycle events (pause, hide, pagehide, unload)
  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushCurrentProgress();
      }
    };
    const onPageHide = () => {
      flushCurrentProgress();
    };
    const onBeforeUnload = () => {
      flushCurrentProgress();
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener('beforeunload', onBeforeUnload);
    };
  }, [flushCurrentProgress]);

  // Sync Media Session metadata (lock-screen title, artist, album, artwork)
  useEffect(() => {
    updateMediaSessionMetadata(currentSurah);
  }, [currentSurah]);

  // Sync Media Session playbackState
  useEffect(() => {
    if (!currentSurah || !isPlayerVisible) {
      updateMediaSessionPlaybackState('none');
      return;
    }
    updateMediaSessionPlaybackState(isPlaying ? 'playing' : 'paused');
  }, [currentSurah, isPlayerVisible, isPlaying]);

  // Sync Media Session positionState (throttled ~1x/sec during playback)
  useEffect(() => {
    if (!currentSurah || !isPlayerVisible || duration <= 0) return;
    const now = Date.now();
    if (!isPlaying || now - lastMediaSessionPosUpdateRef.current >= 950) {
      lastMediaSessionPosUpdateRef.current = now;
      updateMediaSessionPositionState(currentTime, duration, playbackRate);
    }
  }, [currentSurah, isPlayerVisible, isPlaying, currentTime, duration, playbackRate]);

  // Register Media Session lock-screen / notification / headset action handlers once
  useEffect(() => {
    registerMediaSessionHandlers({
      onPlay: () => mediaHandlersRef.current.play(),
      onPause: () => mediaHandlersRef.current.pause(),
      onPreviousTrack: () => mediaHandlersRef.current.prev(),
      onNextTrack: () => mediaHandlersRef.current.next(),
      onSeekTo: (s) => mediaHandlersRef.current.seekTo(s),
      onSeekBy: (d) => mediaHandlersRef.current.seekBy(d),
      onStop: () => mediaHandlersRef.current.stop(),
    });
    return () => {
      registerMediaSessionHandlers(null);
    };
  }, []);

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      Object.values(localAudioMap).forEach((entry) => URL.revokeObjectURL(entry.url));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep activePage in sync with browser Back / Forward buttons
  useEffect(() => {
    const onPopState = () => {
      setActivePage(getPageFromPathname(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Sync document <title>, description, canonical, robots, and OG tags per route
  useEffect(() => {
    applyPageSeo(activePage);
  }, [activePage]);

  const navigate = useCallback((page: NavPage) => {
    setActivePage(page);
    const nextPath = PAGE_TO_PATH[page];
    if (window.location.pathname !== nextPath) {
      window.history.pushState({ page }, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const playSurah = useCallback(
    (
      surahNumber: number,
      options?: { resume?: boolean; startTime?: number; queue?: number[]; openVideo?: boolean }
    ) => {
      const target = getSurahByNumber(surahNumber);
      if (!target) return;

      if (options?.queue && options.queue.length > 0) {
        setQueue(options.queue);
      } else {
        setQueue((prev) => (prev.includes(surahNumber) ? prev : [...prev, surahNumber]));
      }

      if (currentSurahNumber === surahNumber && !options?.openVideo && options?.startTime === undefined) {
        if (options?.resume) {
          setIsPlaying(true);
        } else {
          setIsPlaying((prev) => !prev);
        }
        setIsPlayerVisible(true);
        return;
      }

      // Persist outgoing track progress
      if (currentSurahRef.current && durationRef.current > 0) {
        saveProgress(currentSurahRef.current.number, currentTimeRef.current, durationRef.current);
      }

      const saved = progressMap[surahNumber];
      const shouldResume =
        options?.startTime !== undefined
          ? false
          : options?.resume !== false && saved && saved.position > 5 && saved.position < saved.duration - 8;

      const startPos =
        options?.startTime !== undefined
          ? options.startTime
          : shouldResume
            ? saved.position
            : 0;

      lastSavedSecRef.current = -1;
      setCurrentSurahNumber(surahNumber);
      setDuration(target.durationSeconds);
      setCurrentTime(startPos);
      setIsPlayerVisible(true);
      setIsPlaying(true);
      if (options?.openVideo) {
        const targetPos = currentSurahNumber === surahNumber ? readLivePosition() : startPos;
        currentTimeRef.current = targetPos;
        setCurrentTime(targetPos);
        setPlayerModeState('video');
      }
      saveProgress(surahNumber, startPos, target.durationSeconds);
    },
    [currentSurahNumber, progressMap, saveProgress, readLivePosition]
  );

  const togglePlay = useCallback(() => {
    if (currentSurahNumber === null) {
      playSurah(12); // Default to Surah Yusuf
      return;
    }
    setIsPlaying((prev) => !prev);
  }, [currentSurahNumber, playSurah]);

  const pause = useCallback(() => {
    setIsPlaying(false);
    if (currentSurahRef.current) {
      saveProgress(currentSurahRef.current.number, currentTimeRef.current, durationRef.current);
    }
  }, [saveProgress]);

  const seek = useCallback(
    (seconds: number) => {
      const dur = durationRef.current;
      const clamped = Math.max(0, Math.min(seconds, dur));
      setCurrentTime(clamped);
      if (audioRef.current && activeAudioUrl) {
        audioRef.current.currentTime = clamped;
      }
      if (ytPlayerRef.current && ytReadyRef.current && isYouTubeModeRef.current) {
        try {
          ytPlayerRef.current.seekTo(clamped, true);
        } catch {
          // Ignore
        }
      }
      if (currentSurahRef.current) {
        saveProgress(currentSurahRef.current.number, clamped, dur);
        updateMediaSessionPositionState(clamped, dur, playbackRateRef.current);
        lastMediaSessionPosUpdateRef.current = Date.now();
      }
    },
    [activeAudioUrl, saveProgress]
  );

  const playNext = useCallback(() => {
    const activeQueue = queue.length > 0 ? queue : SURAHS.map((s) => s.number);
    if (currentSurahNumber === null) {
      playSurah(activeQueue[0], { startTime: 0 });
      return;
    }

    if (shuffle && activeQueue.length > 1) {
      const candidates = activeQueue.filter((n) => n !== currentSurahNumber);
      const nextNum = candidates[Math.floor(Math.random() * candidates.length)];
      playSurah(nextNum, { startTime: 0 });
      return;
    }

    const idx = activeQueue.indexOf(currentSurahNumber);
    if (idx === -1) {
      const nextSurah = currentSurahNumber >= 114 ? 1 : currentSurahNumber + 1;
      playSurah(nextSurah, { startTime: 0 });
      return;
    }
    const nextIdx = (idx + 1) % activeQueue.length;
    playSurah(activeQueue[nextIdx], { startTime: 0 });
  }, [queue, currentSurahNumber, shuffle, playSurah]);

  const playPrev = useCallback(() => {
    if (currentTimeRef.current > 6) {
      seek(0);
      return;
    }
    const activeQueue = queue.length > 0 ? queue : SURAHS.map((s) => s.number);
    if (currentSurahNumber === null) {
      playSurah(activeQueue[0], { startTime: 0 });
      return;
    }
    const idx = activeQueue.indexOf(currentSurahNumber);
    if (idx === -1) {
      const prevSurah = currentSurahNumber <= 1 ? 114 : currentSurahNumber - 1;
      playSurah(prevSurah, { startTime: 0 });
      return;
    }
    const prevIdx = (idx - 1 + activeQueue.length) % activeQueue.length;
    playSurah(activeQueue[prevIdx], { startTime: 0 });
  }, [queue, currentSurahNumber, seek, playSurah]);

  // Handle track completion
  useEffect(() => {
    handleEndedRef.current = () => {
      if (!currentSurahRef.current) return;
      saveProgress(currentSurahRef.current.number, 0, durationRef.current);

      if (repeatMode === 'one') {
        seek(0);
        setIsPlaying(true);
        return;
      }

      const activeQueue = queue.length > 0 ? queue : SURAHS.map((s) => s.number);
      const idx = activeQueue.indexOf(currentSurahRef.current.number);
      const isLast = idx === activeQueue.length - 1;

      if (isLast && repeatMode === 'off' && !shuffle) {
        setIsPlaying(false);
        setCurrentTime(0);
        return;
      }
      playNext();
    };
  }, [saveProgress, repeatMode, seek, queue, shuffle, playNext]);

  const setVolume = useCallback((value: number) => {
    const clamped = Math.max(0, Math.min(1, value));
    setVolumeState(clamped);
    if (clamped > 0) setIsMuted(false);
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const setPlaybackRate = useCallback((rate: number) => {
    setPlaybackRateState(rate);
  }, []);

  const cycleRepeat = useCallback(() => {
    setRepeatMode((prev) => (prev === 'off' ? 'all' : prev === 'all' ? 'one' : 'off'));
  }, []);

  const toggleShuffle = useCallback(() => {
    setShuffle((prev) => !prev);
  }, []);

  const setPlayerMode = useCallback(
    (nextMode: PlayerMode) => {
      if (nextMode === playerMode) return;
      // Snapshot exact live playback timestamp before switching Audio <-> Video engine
      const livePos = readLivePosition();
      currentTimeRef.current = livePos;
      setCurrentTime(livePos);
      if (currentSurahRef.current && durationRef.current > 0) {
        saveProgress(currentSurahRef.current.number, livePos, durationRef.current);
      }
      setPlayerModeState(nextMode);
    },
    [playerMode, readLivePosition, saveProgress]
  );

  const closePlayer = useCallback(() => {
    flushCurrentProgress();
    setIsPlaying(false);
    setIsBuffering(false);
    setPlayerModeState('audio');
    setIsMobilePlayerExpanded(false);
    setIsPlayerVisible(false);
    updateMediaSessionPlaybackState('none');
  }, [flushCurrentProgress]);

  const playPlaylist = useCallback(
    (playlist: Playlist, startIndex = 0) => {
      if (playlist.surahNumbers.length === 0) {
        showToast('This playlist has no Surahs yet');
        return;
      }
      const startNum = playlist.surahNumbers[startIndex] ?? playlist.surahNumbers[0];
      playSurah(startNum, {
        startTime: 0,
        queue: [...playlist.surahNumbers],
      });
      showToast(`Playing "${playlist.name}"`);
    },
    [playSurah, showToast]
  );

  const attachLocalAudio = useCallback(
    (surahNumber: number, file: File) => {
      const url = URL.createObjectURL(file);
      setLocalAudioMap((prev) => {
        if (prev[surahNumber]) {
          URL.revokeObjectURL(prev[surahNumber].url);
        }
        return {
          ...prev,
          [surahNumber]: { url, fileName: file.name },
        };
      });
      const surah = getSurahByNumber(surahNumber);
      setFailedAudioSurahs((prev) => {
        if (!prev[surahNumber]) return prev;
        const next = { ...prev };
        delete next[surahNumber];
        return next;
      });
      setPlayerModeState('audio');
      showToast(`Loaded "${file.name}" for Surah ${surah?.englishName ?? surahNumber} (background audio ready)`);
      if (currentSurahNumber !== surahNumber) {
        playSurah(surahNumber, { startTime: 0 });
      } else {
        setCurrentTime(0);
        setIsPlayerVisible(true);
        setIsPlaying(true);
      }
    },
    [currentSurahNumber, playSurah, showToast]
  );

  const removeFromQueue = useCallback((surahNumber: number) => {
    setQueue((prev) => prev.filter((n) => n !== surahNumber));
  }, []);

  const addToQueue = useCallback(
    (surahNumber: number) => {
      const surah = getSurahByNumber(surahNumber);
      setQueue((prev) => {
        if (prev.includes(surahNumber)) {
          showToast(`Surah ${surah?.englishName ?? surahNumber} is already in queue`);
          return prev;
        }
        showToast(`Added Surah ${surah?.englishName ?? surahNumber} to queue`);
        return [...prev, surahNumber];
      });
    },
    [showToast]
  );

  // Favourites
  const toggleFavourite = useCallback(
    (surahNumber: number) => {
      const surah = getSurahByNumber(surahNumber);
      setFavourites((prev) => {
        const exists = prev.includes(surahNumber);
        showToast(
          exists
            ? `Removed Surah ${surah?.englishName ?? surahNumber} from Favourites`
            : `Added Surah ${surah?.englishName ?? surahNumber} to Favourites`
        );
        return exists ? prev.filter((n) => n !== surahNumber) : [surahNumber, ...prev];
      });
    },
    [showToast]
  );

  const isFavourite = useCallback(
    (surahNumber: number) => favourites.includes(surahNumber),
    [favourites]
  );

  // Playlists
  const createPlaylist = useCallback(
    (name: string, description = ''): Playlist => {
      const trimmed = name.trim() || 'Untitled Playlist';
      const newPlaylist: Playlist = {
        id: `pl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: trimmed,
        description: description.trim() || 'Personal collection of recitations.',
        surahNumbers: [],
        createdAt: Date.now(),
      };
      setPlaylists((prev) => [newPlaylist, ...prev]);
      showToast(`Created playlist "${trimmed}"`);
      return newPlaylist;
    },
    [showToast]
  );

  const deletePlaylist = useCallback(
    (playlistId: string) => {
      setPlaylists((prev) => prev.filter((pl) => pl.id !== playlistId));
      showToast('Playlist deleted');
    },
    [showToast]
  );

  const renamePlaylist = useCallback(
    (playlistId: string, name: string, description?: string) => {
      setPlaylists((prev) =>
        prev.map((pl) =>
          pl.id === playlistId
            ? {
                ...pl,
                name: name.trim() || pl.name,
                description: description !== undefined ? description.trim() : pl.description,
              }
            : pl
        )
      );
      showToast('Playlist updated');
    },
    [showToast]
  );

  const addSurahToPlaylist = useCallback(
    (playlistId: string, surahNumber: number) => {
      const surah = getSurahByNumber(surahNumber);
      setPlaylists((prev) =>
        prev.map((pl) => {
          if (pl.id !== playlistId) return pl;
          if (pl.surahNumbers.includes(surahNumber)) {
            showToast(`Already in "${pl.name}"`);
            return pl;
          }
          showToast(`Added Surah ${surah?.englishName ?? surahNumber} to "${pl.name}"`);
          return { ...pl, surahNumbers: [...pl.surahNumbers, surahNumber] };
        })
      );
    },
    [showToast]
  );

  const removeSurahFromPlaylist = useCallback(
    (playlistId: string, surahNumber: number) => {
      setPlaylists((prev) =>
        prev.map((pl) =>
          pl.id === playlistId
            ? { ...pl, surahNumbers: pl.surahNumbers.filter((n) => n !== surahNumber) }
            : pl
        )
      );
      showToast('Removed from playlist');
    },
    [showToast]
  );

  const recentlyPlayed = useMemo(
    () =>
      Object.values(progressMap)
        .filter((p) => p.updatedAt > 0)
        .sort((a, b) => b.updatedAt - a.updatedAt),
    [progressMap]
  );

  const lastListening = recentlyPlayed[0] ?? null;

  const clearListeningHistory = useCallback(() => {
    setProgressMap({});
    writeStorage(STORAGE_KEYS.progress, {});
    showToast('Listening history cleared');
  }, [showToast]);

  // Wire Media Session action handlers to latest callbacks
  useEffect(() => {
    mediaHandlersRef.current = {
      play: () => {
        if (currentSurahNumber === null) {
          playSurah(12);
        } else {
          setIsPlayerVisible(true);
          setIsPlaying(true);
        }
      },
      pause: () => pause(),
      prev: () => playPrev(),
      next: () => playNext(),
      seekTo: (seconds: number) => seek(seconds),
      seekBy: (delta: number) => seek(readLivePosition() + delta),
      stop: () => closePlayer(),
    };
  }, [currentSurahNumber, playSurah, pause, playPrev, playNext, seek, readLivePosition, closePlayer]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        if (playlistModalSurah !== null) setPlaylistModalSurah(null);
        else if (quickPickerOpen) setQuickPickerOpen(false);
        else if (queueOpen) setQueueOpen(false);
        else if (playerMode === 'video') setPlayerModeState('audio');
        else if (isMobilePlayerExpanded) setIsMobilePlayerExpanded(false);
        return;
      }

      if (isEditable) return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickPickerOpen((prev) => !prev);
        return;
      }

      if (e.code === 'Space' && isPlayerVisible) {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'ArrowRight' && isPlayerVisible) {
        e.preventDefault();
        seek(currentTimeRef.current + 10);
      } else if (e.key === 'ArrowLeft' && isPlayerVisible) {
        e.preventDefault();
        seek(currentTimeRef.current - 10);
      } else if (e.key.toLowerCase() === 'm' && isPlayerVisible) {
        toggleMute();
      } else if (e.key.toLowerCase() === 'v' && isPlayerVisible) {
        setPlayerModeState((prev) => (prev === 'video' ? 'audio' : 'video'));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    isPlayerVisible,
    togglePlay,
    seek,
    toggleMute,
    quickPickerOpen,
    playlistModalSurah,
    queueOpen,
    playerMode,
    isMobilePlayerExpanded,
  ]);

  const value: AppContextValue = {
    activePage,
    navigate,
    theme,
    toggleTheme,
    currentSurah,
    currentSurahNumber,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    playbackRate,
    repeatMode,
    shuffle,
    playerMode,
    isPlayerVisible,
    isMobilePlayerExpanded,
    playbackSource,
    isBuffering,
    isPreviewMode,
    isYouTubeMode,
    isDirectAudioMode,
    activeYouTubeId,
    queue,
    localAudioMap,
    playSurah,
    togglePlay,
    pause,
    seek,
    playNext,
    playPrev,
    setVolume,
    toggleMute,
    setPlaybackRate,
    cycleRepeat,
    toggleShuffle,
    setPlayerMode,
    closePlayer,
    setMobilePlayerExpanded: setIsMobilePlayerExpanded,
    playPlaylist,
    attachLocalAudio,
    removeFromQueue,
    addToQueue,
    favourites,
    toggleFavourite,
    isFavourite,
    playlists,
    createPlaylist,
    deletePlaylist,
    renamePlaylist,
    addSurahToPlaylist,
    removeSurahFromPlaylist,
    progressMap,
    lastListening,
    recentlyPlayed,
    clearListeningHistory,
    quickPickerOpen,
    setQuickPickerOpen,
    playlistModalSurah,
    setPlaylistModalSurah,
    queueOpen,
    setQueueOpen,
    librarySearchQuery,
    setLibrarySearchQuery,
    toast,
    showToast,
  };

  return (
    <AppContext.Provider value={value}>
      {/* Dedicated HTML5 Audio engine for authorized direct audio URLs & user-uploaded local files */}
      <audio
        ref={audioRef}
        preload="metadata"
        playsInline
        onLoadedMetadata={(e) => {
          const el = e.currentTarget;
          if (!activeAudioUrl) return;
          const dur = el.duration;
          if (Number.isFinite(dur) && dur > 0) {
            setDuration(dur);
          }
          if (pendingAudioSeekRef.current !== null) {
            const seekTo = Math.max(0, Math.min(pendingAudioSeekRef.current, dur || pendingAudioSeekRef.current));
            pendingAudioSeekRef.current = null;
            try {
              el.currentTime = seekTo;
            } catch {
              // Browser will settle seek on canplay
            }
          }
        }}
        onWaiting={() => {
          if (activeAudioUrl) setIsBuffering(true);
        }}
        onStalled={() => {
          if (activeAudioUrl && isPlayingRef.current) setIsBuffering(true);
        }}
        onCanPlay={() => {
          if (activeAudioUrl) setIsBuffering(false);
        }}
        onPlaying={() => {
          if (!activeAudioUrl) return;
          setIsBuffering(false);
          setIsPlaying(true);
        }}
        onPlay={() => {
          if (activeAudioUrl && !isPlayingRef.current) {
            setIsPlaying(true);
          }
        }}
        onPause={(e) => {
          if (!activeAudioUrl || programmaticAudioPauseRef.current) return;
          if (e.currentTarget.ended) return;
          flushCurrentProgress();
          setIsPlaying(false);
        }}
        onTimeUpdate={(e) => {
          if (!activeAudioUrl) return;
          const time = e.currentTarget.currentTime;
          const dur = e.currentTarget.duration || durationRef.current;
          setCurrentTime(time);
          const wholeSec = Math.floor(time);
          if (
            currentSurahRef.current &&
            wholeSec % 3 === 0 &&
            wholeSec !== lastSavedSecRef.current
          ) {
            lastSavedSecRef.current = wholeSec;
            saveProgress(currentSurahRef.current.number, time, dur);
          }
        }}
        onEnded={() => {
          setIsBuffering(false);
          handleEndedRef.current();
        }}
        onError={() => {
          if (!activeAudioUrl || !currentSurahRef.current) return;
          setIsBuffering(false);
          const surahNum = currentSurahRef.current.number;
          if (playbackSourceRef.current === 'local') {
            const entry = localAudioMap[surahNum];
            if (entry) URL.revokeObjectURL(entry.url);
            setLocalAudioMap((prev) => {
              const next = { ...prev };
              delete next[surahNum];
              return next;
            });
            showToast(
              extractYouTubeVideoId(currentSurahRef.current.videoUrl)
                ? 'Local audio file could not be played — falling back to YouTube.'
                : 'Local audio file could not be played.'
            );
          } else if (playbackSourceRef.current === 'audio') {
            setFailedAudioSurahs((prev) => ({ ...prev, [surahNum]: true }));
            showToast(
              extractYouTubeVideoId(currentSurahRef.current.videoUrl)
                ? 'Direct audio unavailable — falling back to YouTube playback.'
                : 'Direct audio unavailable — try another Surah or upload local audio.'
            );
          }
        }}
      />
      {/* Persistent YouTube player container: invisible background audio engine in Audio mode, elevated 16:9 stage in Video mode */}
      <div
        className={
          playerMode === 'video' && isYouTubeMode
            ? 'fixed z-[72] left-1/2 top-[43%] -translate-x-1/2 -translate-y-1/2 w-[min(92vw,860px)] aspect-video rounded-2xl sm:rounded-3xl overflow-hidden border border-[#e5c887]/55 bg-black shadow-[0_30px_90px_rgba(0,0,0,0.85)] transition-opacity duration-300'
            : 'fixed bottom-0 right-0 w-[200px] h-[113px] opacity-[0.001] pointer-events-none z-0 overflow-hidden'
        }
        aria-hidden={!(playerMode === 'video' && isYouTubeMode)}
      >
        <div ref={ytContainerRef} className="w-full h-full" />
      </div>

      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
