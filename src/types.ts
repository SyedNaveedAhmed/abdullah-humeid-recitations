export type RevelationType = 'Makki' | 'Madani';

export type NavPage = 'home' | 'surahs' | 'juz' | 'favourites' | 'about';

export type ThemeMode = 'dark' | 'light';

export type RepeatMode = 'off' | 'all' | 'one';

export type PlayerMode = 'audio' | 'video';

export type PlaybackSource = 'local' | 'audio' | 'youtube' | 'preview';

export interface Surah {
  number: number;
  englishName: string;
  arabicName: string;
  meaning: string;
  revelationType: RevelationType;
  ayahCount: number;
  juz: number;
  /** Duration in seconds (estimated until real audio source is attached) */
  durationSeconds: number;
  /** Optional direct URL to Sheikh Abdullah Humeid's audio recording */
  audioUrl?: string;
  /** Optional direct URL to a video recitation */
  videoUrl?: string;
  /** Set when the uploaded recording covers only part of the Surah (e.g. "Ayah 1–36") */
  recitedAyahRange?: string;
  /** True when the recitation is not the full Surah */
  isPartial?: boolean;
  /** Whether featured on the homepage carousel */
  featured?: boolean;
  /** Order in the featured carousel */
  featuredOrder?: number;
  /** Brief contemplative note for featured/modal display */
  reflection?: string;
  /** Signature verse shown in video mode */
  verseArabic?: string;
  verseTranslation?: string;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  surahNumbers: number[];
  createdAt: number;
  isDefault?: boolean;
}

export interface ListeningProgress {
  surahNumber: number;
  position: number;
  duration: number;
  updatedAt: number;
}

export interface AudioState {
  currentSurahNumber: number | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  playbackRate: number;
  repeatMode: RepeatMode;
  shuffle: boolean;
  mode: PlayerMode;
  queue: number[];
  isPlayerVisible: boolean;
  isMobileExpanded: boolean;
}
