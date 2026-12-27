import React, { useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { FEATURED_SURAHS, SURAHS, getSurahByNumber } from '../data/surahs';
import { formatDurationLabel, formatTime, normalizeSearch } from '../utils/format';
import {
  BookOpenIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClockIcon,
  EqualizerBars,
  HeartIcon,
  PauseIcon,
  PlayIcon,
  SearchIcon,
  VideoIcon,
} from './Icons';
import { SurahCard } from './SurahCard';

type QuickFilter = 'all' | 'Makki' | 'Madani' | 'short' | 'favourites';

export const HomePage: React.FC = () => {
  const {
    navigate,
    playSurah,
    currentSurahNumber,
    isPlaying,
    lastListening,
    favourites,
    toggleFavourite,
    isFavourite,
    setLibrarySearchQuery,
  } = useApp();

  const carouselRef = useRef<HTMLDivElement | null>(null);
  const [quickSearch, setQuickSearch] = useState('');
  const [quickFilter, setQuickFilter] = useState<QuickFilter>('all');

  const featuredQueue = useMemo(() => FEATURED_SURAHS.map((s) => s.number), []);

  const resumeSurah = lastListening ? getSurahByNumber(lastListening.surahNumber) : undefined;
  const hasResume =
    resumeSurah && lastListening && lastListening.position > 4 && lastListening.position < lastListening.duration - 8;

  const scrollCarousel = (direction: 'left' | 'right') => {
    const el = carouselRef.current;
    if (!el) return;
    const distance = Math.max(280, el.clientWidth * 0.78);
    el.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  };

  const quickResults = useMemo(() => {
    const q = normalizeSearch(quickSearch);
    return SURAHS.filter((surah) => {
      if (quickFilter === 'Makki' && surah.revelationType !== 'Makki') return false;
      if (quickFilter === 'Madani' && surah.revelationType !== 'Madani') return false;
      if (quickFilter === 'short' && surah.ayahCount > 40) return false;
      if (quickFilter === 'favourites' && !favourites.includes(surah.number)) return false;

      if (!q) return true;
      return (
        normalizeSearch(surah.englishName).includes(q) ||
        normalizeSearch(surah.meaning).includes(q) ||
        normalizeSearch(surah.arabicName).includes(q) ||
        String(surah.number) === q
      );
    }).slice(0, 6);
  }, [quickSearch, quickFilter, favourites]);

  const handleStartListening = () => {
    if (hasResume && resumeSurah) {
      playSurah(resumeSurah.number, { resume: true });
    } else {
      playSurah(12, { queue: featuredQueue });
    }
  };

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-6 sm:pt-8 pb-16 space-y-14 sm:space-y-16">
      {/* HERO FULL CARD WITH BEAUTIFUL MOSQUE BACKGROUND */}
      <section
        aria-label="Hero"
        className="relative rounded-[28px] sm:rounded-[34px] overflow-hidden border min-h-[500px] sm:min-h-[560px] flex flex-col justify-between animate-fade-up"
        style={{
          borderColor: 'var(--border-strong)',
          boxShadow: '0 28px 70px -24px rgba(0, 0, 0, 0.72)',
          backgroundColor: '#090e0c',
        }}
      >
        {/* Background mosque image */}
        <img
          src="/images/hero-mosque.jpg"
          alt="Serene grand mosque illuminated at twilight beside a reflective courtyard pool"
          width={1344}
          height={756}
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-[72%_center] animate-ambient-drift"
        />

        {/* Sophisticated dark charcoal & deep emerald vignette overlays for serene contrast */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(100deg, rgba(7,12,10,0.96) 0%, rgba(8,18,14,0.88) 38%, rgba(8,22,17,0.46) 68%, rgba(7,12,10,0.34) 100%)',
          }}
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(7,12,10,0.35) 0%, transparent 40%, rgba(7,12,10,0.78) 100%)',
          }}
        />
        {/* Soft emerald radial aura */}
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 w-[460px] h-[460px] rounded-full blur-3xl opacity-45"
          style={{ background: 'radial-gradient(circle, rgba(20,107,83,0.55) 0%, transparent 70%)' }}
        />

        {/* Top Bismillah whisper */}
        <div className="relative z-10 px-6 sm:px-10 lg:px-14 pt-8 sm:pt-10 flex items-center justify-between gap-4">
          <p className="font-arabic text-xl sm:text-2xl tracking-wide text-[#e8cf93]/90" dir="rtl">
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </p>
          <span className="hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] uppercase tracking-[0.18em] border border-[#e5c887]/30 bg-[#0b1713]/60 text-[#e5c887] backdrop-blur-md">
            <span className="w-1.5 h-1.5 rounded-full bg-[#e5c887]" />
            114 Surahs
          </span>
        </div>

        {/* Center Hero Typography */}
        <div className="relative z-10 px-6 sm:px-10 lg:px-14 py-10 sm:py-12 max-w-2xl">
          <p className="text-sm sm:text-base uppercase tracking-[0.22em] text-[#b8cec5] font-medium mb-3">
            The beautiful recitations of
          </p>
          <h1 className="font-display text-4xl sm:text-6xl lg:text-[66px] font-semibold leading-[1.06] tracking-tight mb-6">
            <span className="text-hero-gold drop-shadow-[0_6px_28px_rgba(212,174,98,0.28)]">
              Sheikh Abdullah Humeid
            </span>
          </h1>

          <blockquote className="relative pl-5 sm:pl-6 border-l-2 border-[#c9a45c]/70 mb-5">
            <p className="font-display italic text-xl sm:text-[26px] leading-[1.45] text-[#f2eee6]/95">
              &ldquo;A voice that touches the heart ...
              <br className="hidden sm:inline" /> A recitation that brings peace ...&rdquo;
            </p>
          </blockquote>

          <p className="text-sm sm:text-[15px] leading-relaxed text-[#c9d7d0]/90 max-w-xl mb-7 sm:mb-9">
            Explore all 114 Surahs and 30 Juz of the Quran recited by Sheikh Abdullah Humeid, with
            Arabic and English names, quick search, favourites, and seamless audio and video modes.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 sm:gap-4">
            <button
              type="button"
              onClick={handleStartListening}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full text-sm sm:text-[15px] font-semibold cursor-pointer hover:-translate-y-0.5"
              style={{
                background: 'linear-gradient(135deg, #e5c887 0%, #c19747 100%)',
                color: '#0a1511',
                boxShadow: '0 14px 36px -10px rgba(212, 174, 98, 0.55)',
              }}
            >
              <PlayIcon className="w-4 h-4" />
              <span>{hasResume ? 'Continue Listening' : 'Start Listening'}</span>
            </button>

            <a
              href="/surahs"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                navigate('surahs');
              }}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full text-sm sm:text-[15px] font-medium border border-[#e5c887]/45 bg-[#0b1814]/55 text-[#f4efe5] backdrop-blur-md cursor-pointer hover:bg-[#10382d]/75 hover:border-[#e5c887] hover:-translate-y-0.5"
            >
              <BookOpenIcon className="w-4 h-4 text-[#e5c887]" />
              <span>Browse All Surahs</span>
            </a>
          </div>
        </div>

        {/* Bottom Continue Listening Strip (when user has saved progress) */}
        <div className="relative z-10 px-6 sm:px-10 lg:px-14 pb-7 sm:pb-8 flex flex-wrap items-center justify-between gap-4">
          {hasResume && resumeSurah && lastListening ? (
            <button
              type="button"
              onClick={() => playSurah(resumeSurah.number, { resume: true })}
              className="group w-full sm:w-auto sm:min-w-[360px] flex items-center gap-4 px-4 py-3 rounded-2xl border border-[#e5c887]/30 bg-[#0b1613]/75 backdrop-blur-lg cursor-pointer hover:border-[#e5c887]/65 text-left"
            >
              <span className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 bg-[#146b53]/80 text-[#f3dfb0] border border-[#e5c887]/35 group-hover:scale-105 transition-transform">
                {currentSurahNumber === resumeSurah.number && isPlaying ? (
                  <PauseIcon className="w-4 h-4" />
                ) : (
                  <PlayIcon className="w-4 h-4 ml-0.5" />
                )}
              </span>
              <span className="flex-1 min-w-0">
                <span className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-[#d8b874]">
                  <ClockIcon className="w-3 h-3" />
                  Continue Listening
                </span>
                <span className="flex items-center justify-between gap-3 mt-0.5">
                  <span className="text-sm font-medium text-[#f5f1e8] truncate">
                    Surah {resumeSurah.englishName}
                  </span>
                  <span className="font-arabic text-base text-[#e5c887] shrink-0" dir="rtl">
                    {resumeSurah.arabicName}
                  </span>
                </span>
                <span className="block h-[3px] w-full rounded-full bg-white/15 mt-2 overflow-hidden">
                  <span
                    className="block h-full rounded-full bg-gradient-to-r from-[#1f9a78] to-[#e5c887]"
                    style={{
                      width: `${Math.min(100, (lastListening.position / lastListening.duration) * 100)}%`,
                    }}
                  />
                </span>
              </span>
              <span className="text-[11px] text-[#b9c9c2] shrink-0 tabular-nums">
                {formatTime(lastListening.position)}
              </span>
            </button>
          ) : (
            <div className="flex items-center gap-6 text-xs text-[#b8c7c0]/85">
              <span>Audio &amp; Video Modes</span>
              <span className="w-1 h-1 rounded-full bg-[#c9a45c]/60" />
              <span>Playlists &amp; Favourites</span>
              <span className="w-1 h-1 rounded-full bg-[#c9a45c]/60 hidden sm:inline-block" />
              <span className="hidden sm:inline">Resume Where You Stopped</span>
            </div>
          )}

          <p className="hidden lg:block text-xs text-[#c7d3cd]/75">
            Find stillness in every verse
          </p>
        </div>
      </section>

      {/* FEATURED RECITATIONS — Horizontally scrollable, 4 cards visible max on desktop */}
      <section aria-labelledby="featured-heading" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p
              className="text-xs uppercase tracking-[0.2em] font-medium mb-1.5"
              style={{ color: 'var(--gold)' }}
            >
              Selected for tranquility
            </p>
            <div className="flex items-baseline gap-3 flex-wrap">
              <h2
                id="featured-heading"
                className="font-display text-3xl sm:text-4xl font-semibold tracking-tight"
                style={{ color: 'var(--text-primary)' }}
              >
                Featured Recitations
              </h2>
              <span className="font-arabic text-2xl hidden sm:inline" style={{ color: 'var(--gold)' }} dir="rtl">
                تلاوات مختارة
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollCarousel('left')}
              aria-label="Scroll featured recitations left"
              className="w-10 h-10 rounded-full border flex items-center justify-center cursor-pointer hover:scale-105"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <ChevronLeftIcon className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel('right')}
              aria-label="Scroll featured recitations right"
              className="w-10 h-10 rounded-full border flex items-center justify-center cursor-pointer hover:scale-105"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <ChevronRightIcon className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => navigate('surahs')}
              className="hidden sm:inline-flex items-center gap-1 ml-2 text-sm font-medium cursor-pointer hover:opacity-80"
              style={{ color: 'var(--gold)' }}
            >
              <span>All 114</span>
              <ChevronRightIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div ref={carouselRef} className="featured-track no-scrollbar">
          {FEATURED_SURAHS.map((surah) => (
            <SurahCard
              key={surah.number}
              surah={surah}
              queue={featuredQueue}
              showReflection
            />
          ))}
        </div>
      </section>

      {/* TWO-CARD SECTION: Search Surahs (Left) + Experience the Divine Peace (Right) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* LEFT CARD: Search Surahs */}
        <div className="lg:col-span-7 surface-card rounded-[28px] p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 pattern-lattice opacity-35" />

          <div className="relative z-10">
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <p
                  className="text-xs uppercase tracking-[0.2em] font-medium mb-1"
                  style={{ color: 'var(--gold)' }}
                >
                  Full Recitation Library
                </p>
                <h2
                  className="font-display text-3xl sm:text-[34px] font-semibold leading-tight"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Search Surahs
                </h2>
                <p className="text-sm mt-1.5" style={{ color: 'var(--text-secondary)' }}>
                  Find any Surah instantly by English name, Arabic name, meaning, or number.
                </p>
              </div>
              <span
                className="hidden sm:inline-flex items-center justify-center px-3 py-1 rounded-full text-xs font-medium border shrink-0"
                style={{
                  backgroundColor: 'var(--emerald-soft)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--gold)',
                }}
              >
                114 Surahs
              </span>
            </div>

            {/* Search bar */}
            <div className="relative mb-4">
              <SearchIcon
                className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#c9a45c]"
              />
              <input
                type="text"
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder="Search Yusuf, Yaseen, يس, الكهف, or 18..."
                aria-label="Search Surahs"
                className="w-full pl-12 pr-4 py-3.5 rounded-2xl border text-sm focus:outline-none"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
                onFocus={(e) => (e.currentTarget.style.borderColor = 'var(--gold)')}
                onBlur={(e) => (e.currentTarget.style.borderColor = 'var(--border-subtle)')}
              />
            </div>

            {/* Quick filter chips */}
            <div className="flex flex-wrap items-center gap-2 mb-5">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'Makki', label: 'Makki' },
                  { id: 'Madani', label: 'Madani' },
                  { id: 'short', label: 'Short Surahs' },
                  { id: 'favourites', label: 'Favourites' },
                ] as { id: QuickFilter; label: string }[]
              ).map((chip) => {
                const active = quickFilter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setQuickFilter(chip.id)}
                    className="px-3.5 py-1.5 rounded-full text-xs font-medium border cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--emerald)' : 'transparent',
                      borderColor: active ? 'var(--gold)' : 'var(--border-subtle)',
                      color: active ? '#f5f1e8' : 'var(--text-secondary)',
                    }}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>

            {/* Live results list */}
            <div className="space-y-2">
              {quickResults.length === 0 ? (
                <div
                  className="py-10 text-center rounded-2xl border border-dashed"
                  style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
                >
                  <p className="text-sm">No Surahs match &ldquo;{quickSearch}&rdquo;.</p>
                </div>
              ) : (
                quickResults.map((surah) => {
                  const active = currentSurahNumber === surah.number;
                  const playingThis = active && isPlaying;
                  const fav = isFavourite(surah.number);
                  return (
                    <div
                      key={surah.number}
                      className="flex items-center gap-3.5 px-3.5 py-2.5 rounded-2xl border transition-colors"
                      style={{
                        backgroundColor: active ? 'var(--emerald-soft)' : 'var(--bg-surface)',
                        borderColor: active ? 'var(--gold)' : 'var(--border-hairline)',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => playSurah(surah.number, { queue: quickResults.map((s) => s.number) })}
                        aria-label={playingThis ? `Pause Surah ${surah.englishName}` : `Play Surah ${surah.englishName}`}
                        className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 cursor-pointer"
                        style={{
                          backgroundColor: active ? 'var(--emerald)' : 'var(--bg-card)',
                          color: active ? '#f3dfb0' : 'var(--gold)',
                          border: '1px solid var(--border-subtle)',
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
                        onClick={() => playSurah(surah.number, { queue: quickResults.map((s) => s.number) })}
                        className="flex-1 min-w-0 text-left cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-2 min-w-0">
                            <span className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                              Surah {surah.englishName}
                            </span>
                            {surah.isPartial && (
                              <span
                                className="shrink-0 text-[10px] px-1.5 py-[1px] rounded-full font-medium border"
                                style={{
                                  backgroundColor: 'rgba(201,164,92,0.15)',
                                  borderColor: 'rgba(201,164,92,0.45)',
                                  color: 'var(--gold-bright)',
                                }}
                              >
                                {surah.recitedAyahRange}
                              </span>
                            )}
                          </span>
                          <span className="font-arabic text-lg shrink-0" style={{ color: 'var(--gold)' }} dir="rtl">
                            {surah.arabicName}
                          </span>
                        </div>
                        <p className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                          {surah.meaning} • {surah.revelationType} • {surah.ayahCount} Ayat • {formatDurationLabel(surah.durationSeconds)}
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleFavourite(surah.number)}
                        aria-label={`Toggle favourite for Surah ${surah.englishName}`}
                        className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer shrink-0"
                        style={{ color: fav ? 'var(--gold-bright)' : 'var(--text-muted)' }}
                      >
                        <HeartIcon filled={fav} className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="relative z-10 mt-5 pt-4 border-t flex flex-wrap items-center justify-between gap-3" style={{ borderColor: 'var(--border-hairline)' }}>
            <a
              href="/juz"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                navigate('juz');
              }}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium cursor-pointer hover:opacity-80"
              style={{ color: 'var(--text-secondary)' }}
            >
              <BookOpenIcon className="w-4 h-4 text-[#c9a45c]" />
              <span>Browse by Juz (1–30)</span>
            </a>
            <a
              href="/surahs"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                setLibrarySearchQuery(quickSearch);
                navigate('surahs');
              }}
              className="inline-flex items-center gap-1.5 text-sm font-medium cursor-pointer hover:opacity-80"
              style={{ color: 'var(--gold)' }}
            >
              <span>View Full Library</span>
              <ChevronRightIcon className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* RIGHT CARD: Experience the Divine Peace */}
        <div
          className="lg:col-span-5 relative rounded-[28px] overflow-hidden border min-h-[420px] flex flex-col justify-between p-7 sm:p-9"
          style={{
            borderColor: 'var(--border-strong)',
            boxShadow: 'var(--shadow-card)',
            backgroundColor: '#09110e',
          }}
        >
          <img
            src="/images/peace-mosque.jpg"
            alt="Carved emerald stone mosque interior with warm golden twilight rays"
            width={1248}
            height={832}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-1000 hover:scale-105"
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(8,14,12,0.58) 0%, rgba(8,18,14,0.72) 48%, rgba(7,12,10,0.95) 100%)',
            }}
          />

          <div className="relative z-10 flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-[0.22em] text-[#e5c887] font-medium">
              Moments of Stillness
            </span>
            <span className="w-8 h-[1px] bg-[#c9a45c]/60" />
          </div>

          <div className="relative z-10 my-8 text-center">
            <p
              className="font-arabic text-2xl sm:text-[30px] leading-[1.85] text-[#f5e3b8] drop-shadow-[0_4px_20px_rgba(0,0,0,0.6)]"
              dir="rtl"
            >
              أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ
            </p>
            <p className="text-xs sm:text-[13px] italic text-[#d5dfd9]/85 mt-2">
              &ldquo;Verily, in the remembrance of Allah do hearts find rest.&rdquo;
              <span className="block not-italic text-[11px] text-[#c9a45c] mt-1">
                Surah Ar-Ra&apos;d • 13:28
              </span>
            </p>
          </div>

          <div className="relative z-10 space-y-4">
            <h2 className="font-display text-3xl sm:text-[36px] font-semibold leading-tight text-hero-gold">
              Experience the Divine Peace
            </h2>
            <p className="text-sm leading-relaxed text-[#d7dfd9]/90">
              Step away from the noise of the world. Close your eyes, breathe softly, and let
              every recited verse settle gently into the heart — bringing calm to restless
              thoughts, light to quiet evenings, and mercy to every moment.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => playSurah(currentSurahNumber ?? 36, { openVideo: true })}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium border border-[#e5c887]/55 bg-[#0f4d3c]/75 text-[#f7f2e8] backdrop-blur-md cursor-pointer hover:bg-[#156a52] hover:border-[#e5c887]"
              >
                <VideoIcon className="w-4 h-4 text-[#e5c887]" />
                <span>Enter Peaceful Video Mode</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
