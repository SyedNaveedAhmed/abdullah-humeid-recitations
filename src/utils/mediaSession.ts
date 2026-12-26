import type { Surah } from '../types';

export interface MediaSessionHandlers {
  onPlay: () => void;
  onPause: () => void;
  onPreviousTrack: () => void;
  onNextTrack: () => void;
  onSeekTo: (seconds: number) => void;
  onSeekBy: (deltaSeconds: number) => void;
  onStop: () => void;
}

export function isMediaSessionSupported(): boolean {
  return typeof navigator !== 'undefined' && 'mediaSession' in navigator;
}

function getAbsoluteAssetUrl(relativePath: string): string {
  try {
    return new URL(relativePath, window.location.origin).href;
  } catch {
    return relativePath;
  }
}

export function updateMediaSessionMetadata(surah: Surah | null): void {
  if (!isMediaSessionSupported()) return;
  try {
    if (!surah) {
      navigator.mediaSession.metadata = null;
      return;
    }

    const titleSuffix = surah.isPartial && surah.recitedAyahRange
      ? ` (${surah.recitedAyahRange})`
      : '';

    const artworkUrl = getAbsoluteAssetUrl(
      surah.number % 2 === 0 ? '/images/hero-mosque.jpg' : '/images/peace-mosque.jpg'
    );

    navigator.mediaSession.metadata = new MediaMetadata({
      title: `Surah ${surah.englishName}${titleSuffix} — ${surah.arabicName}`,
      artist: 'Sheikh Abdullah Humeid',
      album: 'Abdullah Humeid Quran Recitations',
      artwork: [
        { src: artworkUrl, sizes: '1280x720', type: 'image/jpeg' },
        { src: getAbsoluteAssetUrl('/favicon.svg'), sizes: 'any', type: 'image/svg+xml' },
      ],
    });
  } catch {
    // Ignore browsers with partial MediaMetadata support
  }
}

export function updateMediaSessionPlaybackState(
  state: 'none' | 'paused' | 'playing'
): void {
  if (!isMediaSessionSupported()) return;
  try {
    navigator.mediaSession.playbackState = state;
  } catch {
    // Ignore unsupported playbackState error
  }
}

export function updateMediaSessionPositionState(
  position: number,
  duration: number,
  playbackRate: number
): void {
  if (
    !isMediaSessionSupported() ||
    typeof navigator.mediaSession.setPositionState !== 'function'
  ) {
    return;
  }
  if (!Number.isFinite(duration) || duration <= 0) return;

  const safePosition = Math.max(0, Math.min(Number.isFinite(position) ? position : 0, duration));
  const safeRate = Number.isFinite(playbackRate) && playbackRate > 0 ? playbackRate : 1;

  try {
    navigator.mediaSession.setPositionState({
      duration,
      playbackRate: safeRate,
      position: safePosition,
    });
  } catch {
    // Some mobile browsers throw if position slightly exceeds duration or state is idle
  }
}

export function registerMediaSessionHandlers(
  handlers: MediaSessionHandlers | null
): void {
  if (!isMediaSessionSupported()) return;

  const safeSet = (
    action: MediaSessionAction,
    handler: MediaSessionActionHandler | null
  ) => {
    try {
      navigator.mediaSession.setActionHandler(action, handler);
    } catch {
      // Unsupported action on this browser/OS version
    }
  };

  if (!handlers) {
    safeSet('play', null);
    safeSet('pause', null);
    safeSet('previoustrack', null);
    safeSet('nexttrack', null);
    safeSet('seekto', null);
    safeSet('seekbackward', null);
    safeSet('seekforward', null);
    safeSet('stop', null);
    return;
  }

  safeSet('play', () => handlers.onPlay());
  safeSet('pause', () => handlers.onPause());
  safeSet('previoustrack', () => handlers.onPreviousTrack());
  safeSet('nexttrack', () => handlers.onNextTrack());
  safeSet('seekbackward', (details) => {
    const offset = details.seekOffset ?? 10;
    handlers.onSeekBy(-offset);
  });
  safeSet('seekforward', (details) => {
    const offset = details.seekOffset ?? 10;
    handlers.onSeekBy(offset);
  });
  safeSet('seekto', (details) => {
    if (typeof details.seekTime === 'number' && Number.isFinite(details.seekTime)) {
      handlers.onSeekTo(details.seekTime);
    }
  });
  safeSet('stop', () => handlers.onStop());
}
