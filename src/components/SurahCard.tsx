import React from 'react';
import { useApp } from '../context/AppContext';
import type { Surah } from '../types';
import { formatDurationLabel, formatTime } from '../utils/format';
import {
  EqualizerBars,
  HeartIcon,
  PauseIcon,
  PlayIcon,
  PlaylistAddIcon,
  VideoIcon,
} from './Icons';

interface SurahCardProps {
  surah: Surah;
  queue?: number[];
  compact?: boolean;
  showReflection?: boolean;
}

export const SurahCard: React.FC<SurahCardProps> = ({
  surah,
  queue,
  compact = false,
  showReflection = false,
}) => {
  const {
    currentSurahNumber,
    isPlaying,
    playSurah,
    isFavourite,
    toggleFavourite,
    setPlaylistModalSurah,
    progressMap,
  } = useApp();

  const isActive = currentSurahNumber === surah.number;
  const isThisPlaying = isActive && isPlaying;
  const fav = isFavourite(surah.number);
  const progress = progressMap[surah.number];
  const progressPct =
    progress && progress.duration > 0 && progress.position > 4
      ? Math.min(100, (progress.position / progress.duration) * 100)
      : 0;

  return (
    <article
      className="group relative rounded-2xl surface-card overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 snap-start"
      style={{
        borderColor: isActive ? 'var(--gold)' : 'var(--border-subtle)',
        boxShadow: isActive ? 'var(--shadow-gold), var(--shadow-card)' : 'var(--shadow-card)',
      }}
    >
      {/* Subtle geometric lattice accent */}
      <div className="pointer-events-none absolute inset-0 pattern-lattice opacity-60 group-hover:opacity-100 transition-opacity duration-500" />
      <div
        className="pointer-events-none absolute -top-12 -right-12 w-32 h-32 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{ backgroundColor: 'var(--emerald-soft)' }}
      />

      {/* Top row: Surah number + actions */}
      <div className={`relative z-10 ${compact ? 'p-4' : 'p-5 sm:p-6'} pb-3 flex items-start justify-between gap-2`}>
        <div
          className="relative w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 font-display text-base font-semibold"
          style={{
            backgroundColor: isActive ? 'var(--emerald)' : 'var(--emerald-soft)',
            borderColor: isActive ? 'var(--gold)' : 'var(--border-subtle)',
            color: isActive ? '#f3dfb0' : 'var(--gold)',
          }}
        >
          {isThisPlaying ? (
            <EqualizerBars active className="text-[#e5c887]" />
          ) : (
            <span>{String(surah.number).padStart(2, '0')}</span>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              playSurah(surah.number, { queue, openVideo: true });
            }}
            title="Watch in Video Mode"
            aria-label={`Open Surah ${surah.englishName} in Video Mode`}
            className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer hover:scale-105"
            style={{ color: 'var(--text-muted)' }}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--gold)')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
          >
            <VideoIcon className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setPlaylistModalSurah(surah.number);
            }}
            title="Add to playlist"
            aria-label={`Add Surah ${surah.englishName} to playlist`}
            className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer hover:scale-105"
            style={{ color: 'var(--text-muted)' }}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--gold)')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
          >
            <PlaylistAddIcon className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleFavourite(surah.number);
            }}
            title={fav ? 'Remove from Favourites' : 'Add to Favourites'}
            aria-label={fav ? `Remove Surah ${surah.englishName} from favourites` : `Add Surah ${surah.englishName} to favourites`}
            className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer hover:scale-110"
            style={{ color: fav ? 'var(--gold-bright)' : 'var(--text-muted)' }}
          >
            <HeartIcon filled={fav} className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <button
        type="button"
        onClick={() => playSurah(surah.number, { queue })}
        className={`relative z-10 text-left w-full ${compact ? 'px-4 pb-3' : 'px-5 sm:px-6 pb-4'} cursor-pointer flex-1 flex flex-col`}
      >
        <p
          className={`font-arabic text-right w-full ${compact ? 'text-[26px]' : 'text-[30px] sm:text-[32px]'} leading-snug mb-2`}
          style={{ color: isActive ? 'var(--gold-bright)' : 'var(--gold)' }}
          dir="rtl"
        >
          {surah.arabicName}
        </p>

        <h3
          className={`font-display font-semibold tracking-wide ${compact ? 'text-[21px]' : 'text-[24px]'} leading-tight`}
          style={{ color: 'var(--text-primary)' }}
        >
          Surah {surah.englishName}
        </h3>
        <div className="flex items-center flex-wrap gap-2 mt-1">
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            {surah.meaning}
          </p>
          {surah.isPartial && (
            <span
              className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border"
              style={{
                backgroundColor: 'rgba(201, 164, 92, 0.16)',
                borderColor: 'rgba(201, 164, 92, 0.48)',
                color: 'var(--gold-bright)',
              }}
              title={`Partial recitation: covers ${surah.recitedAyahRange} of ${surah.ayahCount} Ayat`}
            >
              Partial • {surah.recitedAyahRange}
            </span>
          )}
        </div>

        {showReflection && surah.reflection && (
          <p
            className="text-[13px] leading-relaxed mt-3 line-clamp-2"
            style={{ color: 'var(--text-secondary)' }}
          >
            {surah.reflection}
          </p>
        )}
      </button>

      {/* Progress indicator if partially listened */}
      {progressPct > 0 && (
        <div className={`relative z-10 ${compact ? 'px-4' : 'px-5 sm:px-6'} pb-2`}>
          <div className="h-[3px] w-full rounded-full overflow-hidden" style={{ backgroundColor: 'var(--border-hairline)' }}>
            <div
              className="h-full rounded-full"
              style={{
                width: `${progressPct}%`,
                background: 'linear-gradient(90deg, var(--emerald-bright), var(--gold-bright))',
              }}
            />
          </div>
          <p className="text-[10px] mt-1" style={{ color: 'var(--gold)' }}>
            Stopped at {formatTime(progress.position)}
          </p>
        </div>
      )}

      {/* Footer row */}
      <div
        className={`relative z-10 ${compact ? 'px-4 py-3' : 'px-5 sm:px-6 py-4'} border-t flex items-center justify-between gap-2`}
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        <div className="flex items-center gap-2 text-[11px]" style={{ color: 'var(--text-muted)' }}>
          <span
            className="px-2 py-0.5 rounded-full font-medium"
            style={{
              backgroundColor: 'var(--emerald-soft)',
              color: 'var(--text-secondary)',
            }}
          >
            {surah.revelationType}
          </span>
          <span>{surah.isPartial ? surah.recitedAyahRange : `${surah.ayahCount} Ayat`}</span>
          <span>•</span>
          <span>{formatDurationLabel(surah.durationSeconds)}</span>
        </div>

        <button
          type="button"
          onClick={() => playSurah(surah.number, { queue })}
          aria-label={isThisPlaying ? `Pause Surah ${surah.englishName}` : `Play Surah ${surah.englishName}`}
          className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-transform duration-300 group-hover:scale-105"
          style={{
            background: isActive
              ? 'linear-gradient(135deg, #d8b468, #b68e3f)'
              : 'linear-gradient(135deg, var(--emerald-bright), var(--emerald-deep))',
            color: isActive ? '#0c1612' : '#f7f3ea',
            boxShadow: isActive
              ? '0 8px 20px -6px rgba(216,180,104,0.6)'
              : '0 8px 20px -6px rgba(15,82,64,0.7)',
          }}
        >
          {isThisPlaying ? (
            <PauseIcon className="w-4 h-4" />
          ) : (
            <PlayIcon className="w-4 h-4 ml-0.5" />
          )}
        </button>
      </div>
    </article>
  );
};
