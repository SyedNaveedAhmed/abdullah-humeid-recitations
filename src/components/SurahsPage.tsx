import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { SURAHS } from '../data/surahs';
import type { RevelationType } from '../types';
import { formatDurationLabel, formatTime, normalizeSearch } from '../utils/format';
import {
  EqualizerBars,
  GridIcon,
  HeartIcon,
  ListIcon,
  PauseIcon,
  PlayIcon,
  PlaylistAddIcon,
  SearchIcon,
  UploadIcon,
  VideoIcon,
} from './Icons';
import { SurahCard } from './SurahCard';

type SortOption = 'number' | 'name' | 'shortest' | 'longest';
type ViewMode = 'grid' | 'list';

export const SurahsPage: React.FC = () => {
  const {
    librarySearchQuery,
    setLibrarySearchQuery,
    currentSurahNumber,
    isPlaying,
    playSurah,
    isFavourite,
    toggleFavourite,
    setPlaylistModalSurah,
    progressMap,
    attachLocalAudio,
    localAudioMap,
  } = useApp();

  const [revFilter, setRevFilter] = useState<'all' | RevelationType | 'partial'>('all');
  const [juzFilter, setJuzFilter] = useState<number | 'all'>('all');
  const [sortBy, setSortBy] = useState<SortOption>('number');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  const filteredSurahs = useMemo(() => {
    const q = normalizeSearch(librarySearchQuery);
    const list = SURAHS.filter((surah) => {
      if (revFilter === 'partial' && !surah.isPartial) return false;
      if ((revFilter === 'Makki' || revFilter === 'Madani') && surah.revelationType !== revFilter) return false;
      if (juzFilter !== 'all' && surah.juz !== juzFilter) return false;
      if (!q) return true;
      return (
        normalizeSearch(surah.englishName).includes(q) ||
        normalizeSearch(surah.meaning).includes(q) ||
        normalizeSearch(surah.arabicName).includes(q) ||
        String(surah.number) === q
      );
    });

    const sorted = [...list];
    if (sortBy === 'name') {
      sorted.sort((a, b) => a.englishName.localeCompare(b.englishName));
    } else if (sortBy === 'shortest') {
      sorted.sort((a, b) => a.durationSeconds - b.durationSeconds);
    } else if (sortBy === 'longest') {
      sorted.sort((a, b) => b.durationSeconds - a.durationSeconds);
    } else {
      sorted.sort((a, b) => a.number - b.number);
    }
    return sorted;
  }, [librarySearchQuery, revFilter, juzFilter, sortBy]);

  const queueIds = useMemo(() => filteredSurahs.map((s) => s.number), [filteredSurahs]);

  const handleFileAttach = (surahNumber: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      attachLocalAudio(surahNumber, file);
    }
    e.target.value = '';
  };

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-8 sm:pt-10 pb-16 space-y-8 animate-fade-up">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] font-medium mb-1.5" style={{ color: 'var(--gold)' }}>
            Complete Collection
          </p>
          <div className="flex items-baseline gap-3 flex-wrap">
            <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              All Surahs
            </h1>
            <span className="font-arabic text-3xl" style={{ color: 'var(--gold)' }} dir="rtl">
              سور القرآن الكريم
            </span>
          </div>
          <p className="text-sm mt-2 max-w-2xl" style={{ color: 'var(--text-secondary)' }}>
            Browse all 114 Surahs with Arabic and English names. Search, filter by revelation or Juz,
            save favourites, or build your own peaceful playlists.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (filteredSurahs.length > 0) {
              playSurah(filteredSurahs[0].number, { startTime: 0, queue: queueIds });
            }
          }}
          disabled={filteredSurahs.length === 0}
          className="self-start md:self-auto inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold cursor-pointer disabled:opacity-40"
          style={{
            background: 'linear-gradient(135deg, #e5c887 0%, #c19747 100%)',
            color: '#0a1511',
            boxShadow: '0 10px 26px -10px rgba(212,174,98,0.55)',
          }}
        >
          <PlayIcon className="w-4 h-4" />
          <span>Play All ({filteredSurahs.length})</span>
        </button>
      </section>

      {/* Controls Bar */}
      <section className="surface-card rounded-3xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <SearchIcon className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#c9a45c]" />
            <input
              type="text"
              value={librarySearchQuery}
              onChange={(e) => setLibrarySearchQuery(e.target.value)}
              placeholder="Search by English name, Arabic name (يس, يوسف), meaning, or number..."
              aria-label="Search all Surahs"
              className="w-full pl-12 pr-10 py-3 rounded-2xl border text-sm focus:outline-none"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
              onFocus={(e) => (e.currentTarget.style.borderColor = 'var(--gold)')}
              onBlur={(e) => (e.currentTarget.style.borderColor = 'var(--border-subtle)')}
            />
            {librarySearchQuery && (
              <button
                type="button"
                onClick={() => setLibrarySearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs px-2 py-1 rounded-lg cursor-pointer"
                style={{ color: 'var(--gold)', backgroundColor: 'var(--gold-soft)' }}
              >
                Clear
              </button>
            )}
          </div>

          {/* Selectors */}
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={juzFilter}
              onChange={(e) =>
                setJuzFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
              }
              aria-label="Filter by Juz"
              className="px-3.5 py-3 rounded-2xl border text-sm focus:outline-none cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <option value="all">All Juz (1–30)</option>
              {Array.from({ length: 30 }, (_, i) => i + 1).map((j) => (
                <option key={j} value={j}>
                  Juz {j}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort Surahs"
              className="px-3.5 py-3 rounded-2xl border text-sm focus:outline-none cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <option value="number">Order: 1–114</option>
              <option value="name">Name: A–Z</option>
              <option value="shortest">Shortest First</option>
              <option value="longest">Longest First</option>
            </select>

            <div
              className="inline-flex items-center p-1 rounded-2xl border"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                className="p-2 rounded-xl cursor-pointer"
                style={{
                  backgroundColor: viewMode === 'grid' ? 'var(--emerald)' : 'transparent',
                  color: viewMode === 'grid' ? '#f5f1e8' : 'var(--text-muted)',
                }}
              >
                <GridIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="List view"
                className="p-2 rounded-xl cursor-pointer"
                style={{
                  backgroundColor: viewMode === 'list' ? 'var(--emerald)' : 'transparent',
                  color: viewMode === 'list' ? '#f5f1e8' : 'var(--text-muted)',
                }}
              >
                <ListIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Revelation Filter Pills + count */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(['all', 'Makki', 'Madani', 'partial'] as const).map((type) => {
              const active = revFilter === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setRevFilter(type)}
                  className="px-4 py-1.5 rounded-full text-xs font-medium border cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--emerald)' : 'transparent',
                    borderColor: active ? 'var(--gold)' : 'var(--border-subtle)',
                    color: active ? '#f5f1e8' : 'var(--text-secondary)',
                  }}
                >
                  {type === 'all'
                    ? 'All Surahs (114)'
                    : type === 'partial'
                      ? 'Partial Only (4)'
                      : `${type} Surahs`}
                </button>
              );
            })}
          </div>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Showing {filteredSurahs.length} of 114 Surahs
          </p>
        </div>

        {/* Clear transparency note about partial recitations */}
        <div
          className="rounded-2xl border px-4 py-3 text-xs leading-relaxed flex flex-wrap items-center gap-x-2 gap-y-1"
          style={{
            backgroundColor: 'rgba(201, 164, 92, 0.08)',
            borderColor: 'rgba(201, 164, 92, 0.28)',
            color: 'var(--text-secondary)',
          }}
        >
          <span className="font-semibold" style={{ color: 'var(--gold-bright)' }}>
            Note:
          </span>
          <span>
            110 Surahs are <strong>full recitations</strong>. Four Surahs are currently partial
            recordings: <strong>Al-An&apos;am (1–36)</strong>,{' '}
            <strong>Al-A&apos;raf (1–155)</strong>, <strong>Al-Anfal (1–58)</strong>, and{' '}
            <strong>At-Tawbah (1–74)</strong>.
          </span>
        </div>
      </section>

      {/* Results */}
      {filteredSurahs.length === 0 ? (
        <div className="surface-card rounded-3xl py-16 px-6 text-center space-y-3">
          <p className="font-display text-2xl" style={{ color: 'var(--text-primary)' }}>
            No matching Surahs found
          </p>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Try clearing a filter or searching with another spelling or Arabic name.
          </p>
          <button
            type="button"
            onClick={() => {
              setLibrarySearchQuery('');
              setRevFilter('all');
              setJuzFilter('all');
            }}
            className="mt-2 px-5 py-2.5 rounded-full text-sm font-medium border cursor-pointer"
            style={{
              borderColor: 'var(--gold)',
              color: 'var(--gold)',
              backgroundColor: 'var(--gold-soft)',
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredSurahs.map((surah) => (
            <SurahCard key={surah.number} surah={surah} queue={queueIds} compact />
          ))}
        </section>
      ) : (
        <section className="surface-card rounded-3xl overflow-hidden">
          <div className="divide-y" style={{ borderColor: 'var(--border-hairline)' }}>
            {filteredSurahs.map((surah) => {
              const active = currentSurahNumber === surah.number;
              const playingThis = active && isPlaying;
              const fav = isFavourite(surah.number);
              const progress = progressMap[surah.number];
              const hasLocal = Boolean(localAudioMap[surah.number]);
              return (
                <div
                  key={surah.number}
                  className="flex items-center gap-3 sm:gap-5 px-4 sm:px-6 py-3.5 hover:bg-white/[0.02] transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--emerald-soft)' : 'transparent',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => playSurah(surah.number, { queue: queueIds })}
                    aria-label={playingThis ? `Pause Surah ${surah.englishName}` : `Play Surah ${surah.englishName}`}
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--emerald)' : 'var(--bg-surface)',
                      borderColor: active ? 'var(--gold)' : 'var(--border-subtle)',
                      color: active ? '#f3dfb0' : 'var(--gold)',
                    }}
                  >
                    {playingThis ? (
                      <EqualizerBars active className="text-[#e5c887]" />
                    ) : (
                      <span className="font-display text-sm font-semibold">
                        {String(surah.number).padStart(2, '0')}
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => playSurah(surah.number, { queue: queueIds })}
                    className="flex-1 min-w-0 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-sm sm:text-[15px]" style={{ color: 'var(--text-primary)' }}>
                        Surah {surah.englishName}
                      </span>
                      <span className="text-xs hidden sm:inline" style={{ color: 'var(--text-muted)' }}>
                        — {surah.meaning}
                      </span>
                      {surah.isPartial && (
                        <span
                          className="text-[10px] px-2 py-0.5 rounded-full font-semibold border"
                          style={{
                            backgroundColor: 'rgba(201, 164, 92, 0.16)',
                            borderColor: 'rgba(201, 164, 92, 0.45)',
                            color: 'var(--gold-bright)',
                          }}
                        >
                          Partial • {surah.recitedAyahRange}
                        </span>
                      )}
                      {hasLocal && (
                        <span
                          className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                          style={{ backgroundColor: 'var(--emerald)', color: '#e5c887' }}
                        >
                          Audio Loaded
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      <span>{surah.revelationType}</span>
                      <span>•</span>
                      <span>{surah.ayahCount} Ayat</span>
                      <span>•</span>
                      <span>Juz {surah.juz}</span>
                      {progress && progress.position > 4 && (
                        <>
                          <span>•</span>
                          <span style={{ color: 'var(--gold)' }}>
                            Stopped at {formatTime(progress.position)}
                          </span>
                        </>
                      )}
                    </div>
                  </button>

                  <p
                    className="font-arabic text-xl sm:text-2xl hidden sm:block shrink-0"
                    style={{ color: active ? 'var(--gold-bright)' : 'var(--gold)' }}
                    dir="rtl"
                  >
                    {surah.arabicName}
                  </p>

                  <span className="text-xs tabular-nums hidden md:block w-16 text-right" style={{ color: 'var(--text-muted)' }}>
                    {formatDurationLabel(surah.durationSeconds)}
                  </span>

                  <div className="flex items-center gap-1 shrink-0">
                    <label
                      title="Attach local MP3/WAV audio file"
                      className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
                      style={{ color: hasLocal ? 'var(--gold-bright)' : 'var(--text-muted)' }}
                    >
                      <UploadIcon className="w-4 h-4" />
                      <input
                        type="file"
                        accept="audio/*"
                        className="sr-only"
                        onChange={(e) => handleFileAttach(surah.number, e)}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => playSurah(surah.number, { queue: queueIds, openVideo: true })}
                      title="Video Mode"
                      aria-label={`Open Surah ${surah.englishName} in Video Mode`}
                      className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <VideoIcon className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPlaylistModalSurah(surah.number)}
                      title="Add to playlist"
                      aria-label={`Add Surah ${surah.englishName} to playlist`}
                      className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <PlaylistAddIcon className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFavourite(surah.number)}
                      aria-label={`Toggle favourite for Surah ${surah.englishName}`}
                      className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
                      style={{ color: fav ? 'var(--gold-bright)' : 'var(--text-muted)' }}
                    >
                      <HeartIcon filled={fav} className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => playSurah(surah.number, { queue: queueIds })}
                      aria-label={playingThis ? `Pause Surah ${surah.englishName}` : `Play Surah ${surah.englishName}`}
                      className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer ml-1"
                      style={{
                        background: active
                          ? 'linear-gradient(135deg, #d8b468, #b68e3f)'
                          : 'var(--emerald)',
                        color: active ? '#0c1612' : '#f7f3ea',
                      }}
                    >
                      {playingThis ? <PauseIcon className="w-4 h-4" /> : <PlayIcon className="w-4 h-4 ml-0.5" />}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
};
