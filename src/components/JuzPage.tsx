import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { JUZ_LIST } from '../data/juz';
import { getSurahByNumber } from '../data/surahs';
import { formatDurationLabel, normalizeSearch } from '../utils/format';
import {
  BookOpenIcon,
  ChevronRightIcon,
  EqualizerBars,
  HeartIcon,
  PlayIcon,
  PlaylistAddIcon,
  SearchIcon,
  VideoIcon,
} from './Icons';

export const JuzPage: React.FC = () => {
  const {
    currentSurahNumber,
    isPlaying,
    playSurah,
    isFavourite,
    toggleFavourite,
    setPlaylistModalSurah,
    showToast,
  } = useApp();

  const [selectedJuzNum, setSelectedJuzNum] = useState<number>(1);
  const [search, setSearch] = useState('');

  const filteredJuz = useMemo(() => {
    const q = normalizeSearch(search);
    if (!q) return JUZ_LIST;
    return JUZ_LIST.filter((juz) => {
      if (String(juz.number) === q) return true;
      if (normalizeSearch(juz.name).includes(q)) return true;
      if (normalizeSearch(juz.arabicName).includes(q)) return true;
      if (normalizeSearch(juz.rangeLabel).includes(q)) return true;
      return juz.segments.some((seg) => {
        const s = getSurahByNumber(seg.surahNumber);
        if (!s) return false;
        return (
          normalizeSearch(s.englishName).includes(q) ||
          normalizeSearch(s.arabicName).includes(q)
        );
      });
    });
  }, [search]);

  const activeJuz = useMemo(
    () => JUZ_LIST.find((j) => j.number === selectedJuzNum) ?? JUZ_LIST[0],
    [selectedJuzNum]
  );

  const activeJuzSurahNumbers = useMemo(
    () => activeJuz.segments.map((seg) => seg.surahNumber),
    [activeJuz]
  );

  const activeJuzTotalDuration = useMemo(
    () =>
      activeJuz.segments.reduce((total, seg) => {
        const s = getSurahByNumber(seg.surahNumber);
        return total + (s?.durationSeconds ?? 0);
      }, 0),
    [activeJuz]
  );

  const handlePlayJuz = (juzNumber: number) => {
    const juz = JUZ_LIST.find((j) => j.number === juzNumber);
    if (!juz || juz.segments.length === 0) return;
    const queue = juz.segments.map((s) => s.surahNumber);
    playSurah(queue[0], { startTime: 0, queue });
    showToast(`Playing Juz ${juz.number} — ${juz.name}`);
  };

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-8 sm:pt-10 pb-16 space-y-8 animate-fade-up">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p
            className="text-xs uppercase tracking-[0.22em] font-medium mb-1.5"
            style={{ color: 'var(--gold)' }}
          >
            Sequential Listening • 30 Parts
          </p>
          <div className="flex items-baseline gap-3 flex-wrap">
            <h1
              className="font-display text-4xl sm:text-5xl font-semibold tracking-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              Browse by Juz
            </h1>
            <span className="font-arabic text-3xl" style={{ color: 'var(--gold)' }} dir="rtl">
              أجزاء القرآن الكريم
            </span>
          </div>
          <p className="text-sm mt-2 max-w-2xl" style={{ color: 'var(--text-secondary)' }}>
            All 30 Juz organized with their Surahs grouped sequentially — press Play on any Juz to
            queue its Surahs one after another automatically.
          </p>
        </div>

        {/* Search Juz */}
        <div className="relative w-full md:w-80">
          <SearchIcon className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#c9a45c]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Juz number, name, or Surah..."
            aria-label="Search Juz"
            className="w-full pl-11 pr-4 py-3 rounded-2xl border text-sm focus:outline-none"
            style={{
              backgroundColor: 'var(--bg-input)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
            onFocus={(e) => (e.currentTarget.style.borderColor = 'var(--gold)')}
            onBlur={(e) => (e.currentTarget.style.borderColor = 'var(--border-subtle)')}
          />
        </div>
      </section>

      {/* Main Split: Selected Juz Showcase + 30 Juz Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Active Juz Detail & Sequential Tracklist */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 surface-card rounded-[28px] overflow-hidden">
          <div
            className="relative p-6 sm:p-7 border-b overflow-hidden"
            style={{
              borderColor: 'var(--border-subtle)',
              background:
                'linear-gradient(135deg, rgba(15,82,64,0.38) 0%, rgba(12,20,17,0.4) 100%)',
            }}
          >
            <div className="pointer-events-none absolute inset-0 pattern-lattice opacity-45" />
            <div className="relative z-10 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <span
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium border mb-3"
                  style={{
                    backgroundColor: 'var(--emerald-soft)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--gold-bright)',
                  }}
                >
                  <BookOpenIcon className="w-3.5 h-3.5" />
                  Juz {activeJuz.number} of 30
                </span>
                <h2
                  className="font-display text-3xl sm:text-4xl font-semibold leading-tight"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {activeJuz.name}
                </h2>
                <p className="font-arabic text-3xl mt-1" style={{ color: 'var(--gold)' }} dir="rtl">
                  {activeJuz.arabicName}
                </p>
                <p className="text-xs mt-2" style={{ color: 'var(--text-secondary)' }}>
                  {activeJuz.rangeLabel}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handlePlayJuz(activeJuz.number)}
                aria-label={`Play Juz ${activeJuz.number}`}
                className="w-13 h-13 rounded-full flex items-center justify-center shrink-0 cursor-pointer hover:scale-105"
                style={{
                  background: 'linear-gradient(135deg, #e5c887, #c19747)',
                  color: '#0a1511',
                  boxShadow: '0 12px 28px -8px rgba(212,174,98,0.55)',
                }}
              >
                <PlayIcon className="w-5 h-5 ml-0.5" />
              </button>
            </div>

            <div className="relative z-10 mt-5 flex flex-wrap items-center gap-3 text-xs" style={{ color: 'var(--text-muted)' }}>
              <span>
                {activeJuz.segments.length}{' '}
                {activeJuz.segments.length === 1 ? 'Surah' : 'Surahs'} in sequence
              </span>
              <span>•</span>
              <span>Combined recordings: {formatDurationLabel(activeJuzTotalDuration)}</span>
            </div>
          </div>

          <div
            className="divide-y max-h-[58vh] overflow-y-auto"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            {activeJuz.segments.map((seg, idx) => {
              const surah = getSurahByNumber(seg.surahNumber);
              if (!surah) return null;
              const isActive = currentSurahNumber === surah.number;
              const isThisPlaying = isActive && isPlaying;
              const fav = isFavourite(surah.number);

              return (
                <div
                  key={`${activeJuz.number}-${surah.number}`}
                  className="px-5 py-3.5 flex items-center gap-3 transition-colors"
                  style={{
                    backgroundColor: isActive ? 'var(--emerald-soft)' : 'transparent',
                  }}
                >
                  <button
                    type="button"
                    onClick={() =>
                      playSurah(surah.number, {
                        startTime: 0,
                        queue: activeJuzSurahNumbers,
                      })
                    }
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border cursor-pointer"
                    style={{
                      backgroundColor: isActive ? 'var(--emerald)' : 'var(--bg-surface)',
                      borderColor: isActive ? 'var(--gold)' : 'var(--border-subtle)',
                      color: isActive ? '#f3dfb0' : 'var(--gold)',
                    }}
                    aria-label={
                      isThisPlaying
                        ? `Pause Surah ${surah.englishName}`
                        : `Play Surah ${surah.englishName}`
                    }
                  >
                    {isThisPlaying ? (
                      <EqualizerBars active className="text-[#e5c887]" />
                    ) : (
                      <span className="font-display text-sm font-semibold">{idx + 1}</span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      playSurah(surah.number, {
                        startTime: 0,
                        queue: activeJuzSurahNumbers,
                      })
                    }
                    className="flex-1 min-w-0 text-left cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="text-sm font-medium truncate"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {surah.number}. Surah {surah.englishName}
                      </span>
                      <span
                        className="font-arabic text-lg shrink-0"
                        style={{ color: isActive ? 'var(--gold-bright)' : 'var(--gold)' }}
                        dir="rtl"
                      >
                        {surah.arabicName}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 mt-0.5 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      <span>Ayah {seg.ayahRange}</span>
                      <span>•</span>
                      <span>{formatDurationLabel(surah.durationSeconds)}</span>
                      {seg.isContinuation && (
                        <span
                          className="px-1.5 py-[1px] rounded-full text-[10px] border"
                          style={{
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          Continues from Juz {activeJuz.number - 1}
                        </span>
                      )}
                      {surah.isPartial && (
                        <span
                          className="px-1.5 py-[1px] rounded-full text-[10px] font-medium border"
                          style={{
                            backgroundColor: 'rgba(201,164,92,0.16)',
                            borderColor: 'rgba(201,164,92,0.45)',
                            color: 'var(--gold-bright)',
                          }}
                        >
                          Recited: {surah.recitedAyahRange}
                        </span>
                      )}
                    </div>
                  </button>

                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        playSurah(surah.number, {
                          startTime: 0,
                          queue: activeJuzSurahNumbers,
                          openVideo: true,
                        })
                      }
                      title="Watch in Video Mode"
                      aria-label={`Open Surah ${surah.englishName} in Video Mode`}
                      className="w-7 h-7 rounded-full flex items-center justify-center cursor-pointer"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <VideoIcon className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPlaylistModalSurah(surah.number)}
                      title="Add to playlist"
                      aria-label={`Add Surah ${surah.englishName} to playlist`}
                      className="w-7 h-7 rounded-full flex items-center justify-center cursor-pointer"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <PlaylistAddIcon className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFavourite(surah.number)}
                      aria-label={`Toggle favourite for Surah ${surah.englishName}`}
                      className="w-7 h-7 rounded-full flex items-center justify-center cursor-pointer"
                      style={{ color: fav ? 'var(--gold-bright)' : 'var(--text-muted)' }}
                    >
                      <HeartIcon filled={fav} className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT: 30 Juz Selector Grid */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredJuz.length === 0 ? (
            <div
              className="sm:col-span-2 surface-card rounded-3xl py-16 px-6 text-center"
              style={{ color: 'var(--text-muted)' }}
            >
              No Juz matched &ldquo;{search}&rdquo;. Try searching a number (1–30) or Surah name.
            </div>
          ) : (
            filteredJuz.map((juz) => {
              const selected = activeJuz.number === juz.number;
              const containsPartial = juz.segments.some(
                (seg) => getSurahByNumber(seg.surahNumber)?.isPartial
              );
              const surahNamesPreview = juz.segments
                .map((seg) => getSurahByNumber(seg.surahNumber)?.englishName)
                .filter(Boolean)
                .slice(0, 3)
                .join(', ');
              const extraCount = Math.max(0, juz.segments.length - 3);

              return (
                <article
                  key={juz.number}
                  className="surface-card rounded-2xl p-5 flex flex-col justify-between gap-4 relative overflow-hidden transition-all duration-300 hover:-translate-y-0.5 cursor-pointer"
                  style={{
                    borderColor: selected ? 'var(--gold)' : 'var(--border-subtle)',
                    boxShadow: selected ? 'var(--shadow-gold), var(--shadow-card)' : 'var(--shadow-card)',
                    backgroundColor: selected ? 'var(--bg-elevated)' : 'var(--bg-card)',
                  }}
                  onClick={() => setSelectedJuzNum(juz.number)}
                >
                  <div className="pointer-events-none absolute inset-0 pattern-lattice opacity-35" />

                  <div className="relative z-10 flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-10 h-10 rounded-xl flex items-center justify-center border font-display text-base font-semibold shrink-0"
                        style={{
                          backgroundColor: selected ? 'var(--emerald)' : 'var(--emerald-soft)',
                          borderColor: selected ? 'var(--gold)' : 'var(--border-subtle)',
                          color: selected ? '#f3dfb0' : 'var(--gold)',
                        }}
                      >
                        {String(juz.number).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] uppercase tracking-[0.16em]" style={{ color: 'var(--gold)' }}>
                          Juz {juz.number}
                        </p>
                        <h3
                          className="font-display text-xl font-semibold truncate"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {juz.name}
                        </h3>
                      </div>
                    </div>

                    <p className="font-arabic text-xl shrink-0" style={{ color: 'var(--gold)' }} dir="rtl">
                      {juz.arabicName}
                    </p>
                  </div>

                  <div className="relative z-10 space-y-1.5">
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {surahNamesPreview}
                      {extraCount > 0 ? ` + ${extraCount} more` : ''}
                    </p>
                    {containsPartial && (
                      <span
                        className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium border"
                        style={{
                          backgroundColor: 'rgba(201,164,92,0.14)',
                          borderColor: 'rgba(201,164,92,0.38)',
                          color: 'var(--gold-bright)',
                        }}
                      >
                        Includes partial Surah recording
                      </span>
                    )}
                  </div>

                  <div
                    className="relative z-10 pt-3 border-t flex items-center justify-between gap-2"
                    style={{ borderColor: 'var(--border-hairline)' }}
                  >
                    <span className="text-[11px] inline-flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                      {juz.segments.length} {juz.segments.length === 1 ? 'Surah' : 'Surahs'}
                      <ChevronRightIcon className="w-3.5 h-3.5" />
                    </span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedJuzNum(juz.number);
                        handlePlayJuz(juz.number);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer"
                      style={{
                        background: selected
                          ? 'linear-gradient(135deg, #e5c887, #c19747)'
                          : 'var(--emerald)',
                        color: selected ? '#0a1511' : '#f5f1e8',
                      }}
                    >
                      <PlayIcon className="w-3 h-3" />
                      <span>Play Juz</span>
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>
    </main>
  );
};
