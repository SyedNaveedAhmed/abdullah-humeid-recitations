import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { formatTime } from '../utils/format';
import {
  CloseIcon,
  EqualizerBars,
  HeadphonesIcon,
  HeartIcon,
  NextIcon,
  PauseIcon,
  PlayIcon,
  PlaylistAddIcon,
  PrevIcon,
  RepeatIcon,
  ShuffleIcon,
  UploadIcon,
} from './Icons';

export const VideoModeOverlay: React.FC = () => {
  const {
    playerMode,
    setPlayerMode,
    currentSurah,
    isPlaying,
    currentTime,
    duration,
    playbackSource,
    isBuffering,
    isPreviewMode,
    isYouTubeMode,
    shuffle,
    repeatMode,
    togglePlay,
    seek,
    playNext,
    playPrev,
    toggleShuffle,
    cycleRepeat,
    isFavourite,
    toggleFavourite,
    setPlaylistModalSurah,
    attachLocalAudio,
  } = useApp();

  // Stable ambient floating golden motes
  const particles = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        id: i,
        left: `${6 + ((i * 7) % 88)}%`,
        top: `${35 + ((i * 13) % 58)}%`,
        size: 2 + (i % 3),
        delay: `${(i * 0.9).toFixed(1)}s`,
        duration: `${7 + (i % 5) * 2}s`,
      })),
    []
  );

  if (playerMode !== 'video' || !currentSurah) return null;

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const fav = isFavourite(currentSurah.number);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) attachLocalAudio(currentSurah.number, file);
    e.target.value = '';
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Video Recitation Mode"
      className="fixed inset-0 z-[70] flex flex-col justify-between overflow-hidden bg-[#060b09] text-[#f4f0e8] animate-fade-up"
    >
      {/* Ambient Background Video (direct MP4 when connected) or Drifting Mosque Visual */}
      {currentSurah.videoUrl && !isYouTubeMode ? (
        <video
          src={currentSurah.videoUrl}
          autoPlay
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
      ) : (
        <img
          src={currentSurah.number % 2 === 0 ? '/images/hero-mosque.jpg' : '/images/peace-mosque.jpg'}
          alt=""
          className={`absolute inset-0 w-full h-full object-cover opacity-50 ${
            isPlaying ? 'animate-ambient-drift' : ''
          }`}
        />
      )}

      {/* Atmospheric emerald/charcoal overlays */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 44%, rgba(15,82,64,0.34) 0%, rgba(7,13,11,0.72) 52%, rgba(5,8,7,0.95) 100%)',
        }}
      />

      {/* Soft geometric floating particles */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {particles.map((p) => (
          <span
            key={p.id}
            className="absolute rounded-full bg-[#f0d79a] animate-particle"
            style={{
              left: p.left,
              top: p.top,
              width: `${p.size}px`,
              height: `${p.size}px`,
              animationDelay: p.delay,
              animationDuration: p.duration,
              opacity: 0.45,
              boxShadow: '0 0 10px rgba(240,215,154,0.75)',
            }}
          />
        ))}
      </div>

      {/* Top Bar */}
      <header className="relative z-10 max-w-[1440px] w-full mx-auto px-5 sm:px-8 pt-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs border border-[#e5c887]/35 bg-[#0b1814]/65 backdrop-blur-md text-[#e5c887]">
            <EqualizerBars active={isPlaying} className="text-[#e5c887]" />
            <span>
              {playbackSource === 'youtube'
                ? 'YouTube Video Mode'
                : playbackSource === 'local'
                  ? 'Local Audio • Ambient Mode'
                  : playbackSource === 'audio'
                    ? 'Direct Audio • Ambient Mode'
                    : 'Peaceful Video Mode'}
            </span>
          </span>
          {isBuffering && isPlaying && (
            <span className="hidden sm:inline-flex text-[11px] text-[#e5c887]">
              Buffering…
            </span>
          )}
          {isPreviewMode && (
            <span className="hidden sm:inline-flex text-[11px] text-[#b9c8c1]/85">
              Ambient visual preview
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <label className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs border border-white/15 bg-black/35 backdrop-blur-md text-[#e9e4da] cursor-pointer hover:border-[#e5c887]/50">
            <UploadIcon className="w-3.5 h-3.5 text-[#e5c887]" />
            <span>Load Audio</span>
            <input type="file" accept="audio/*" className="sr-only" onChange={handleFileChange} />
          </label>

          <button
            type="button"
            onClick={() => setPlayerMode('audio')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium border border-[#e5c887]/40 bg-[#0d3b2f]/70 backdrop-blur-md text-[#f7f2e8] cursor-pointer hover:bg-[#145845]"
          >
            <HeadphonesIcon className="w-4 h-4 text-[#e5c887]" />
            <span>Audio Mode</span>
          </button>

          <button
            type="button"
            onClick={() => setPlayerMode('audio')}
            aria-label="Exit Video Mode"
            className="w-10 h-10 rounded-full flex items-center justify-center border border-white/20 bg-black/35 backdrop-blur-md text-[#f4f0e8] cursor-pointer hover:bg-white/10"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Center Sanctuary Showcase */}
      {isYouTubeMode ? (
        <div className="relative z-10 flex-1 flex flex-col items-center justify-between px-6 py-4 pointer-events-none">
          <div className="text-center">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-wide text-[#f6f2ea]">
              Surah {currentSurah.englishName}{' '}
              <span className="font-arabic text-2xl sm:text-3xl text-[#e5c887] ml-2" dir="rtl">
                {currentSurah.arabicName}
              </span>
            </h2>
            <p className="text-xs uppercase tracking-[0.2em] text-[#d9ba74] mt-1">
              Sheikh Abdullah Humeid
              {currentSurah.isPartial ? ` • Partial Recitation (${currentSurah.recitedAyahRange})` : ' • Full Recitation'}
            </p>
          </div>
          {/* Spacer matching the elevated persistent YouTube iframe stage */}
          <div className="w-[min(92vw,860px)] aspect-video" />
          <div className="h-2" />
        </div>
      ) : (
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-6 py-8">
          <p className="font-arabic text-xl sm:text-2xl text-[#e5c887]/80 mb-5" dir="rtl">
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </p>

          {/* Sacred geometry glowing halo behind Arabic Surah name */}
          <div className="relative flex flex-col items-center justify-center mb-6">
            <div
              className={`absolute w-64 h-64 sm:w-80 sm:h-80 rounded-full border border-[#c9a45c]/25 ${
                isPlaying ? 'animate-soft-glow' : ''
              }`}
              style={{
                background: 'radial-gradient(circle, rgba(201,164,92,0.12) 0%, transparent 68%)',
              }}
            />
            <div
              className={`absolute w-52 h-52 sm:w-64 sm:h-64 rounded-[36px] border border-[#1f8a6c]/30 rotate-45 ${
                isPlaying ? 'animate-slow-spin' : ''
              }`}
            />

            <p
              className="relative z-10 font-arabic text-6xl sm:text-7xl lg:text-8xl leading-[1.4] text-hero-gold drop-shadow-[0_8px_40px_rgba(212,174,98,0.35)]"
              dir="rtl"
            >
              {currentSurah.arabicName}
            </p>
          </div>

          <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-wide text-[#f6f2ea]">
            Surah {currentSurah.englishName}
          </h2>
          <p className="text-sm sm:text-base text-[#bfd0c8] mt-2">
            {currentSurah.meaning} • {currentSurah.revelationType} • {currentSurah.ayahCount} Ayat • Juz {currentSurah.juz}
          </p>
          <p className="text-xs uppercase tracking-[0.22em] text-[#d9ba74] mt-3">
            Recited by Sheikh Abdullah Humeid
            {currentSurah.isPartial ? ` • Partial (${currentSurah.recitedAyahRange})` : ''}
          </p>

          {(currentSurah.verseArabic || currentSurah.reflection) && (
            <div className="max-w-2xl mt-8 px-6 py-4 rounded-2xl border border-[#e5c887]/20 bg-[#08120f]/55 backdrop-blur-md">
              {currentSurah.verseArabic ? (
                <>
                  <p className="font-arabic text-2xl sm:text-3xl text-[#f3dfb0]" dir="rtl">
                    {currentSurah.verseArabic}
                  </p>
                  {currentSurah.verseTranslation && (
                    <p className="text-xs sm:text-sm italic text-[#d5dfd9]/90 mt-2">
                      &ldquo;{currentSurah.verseTranslation}&rdquo;
                    </p>
                  )}
                </>
              ) : (
                <p className="text-sm italic text-[#d5dfd9]/90">{currentSurah.reflection}</p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Bottom Video Mode Controls */}
      <footer className="relative z-10 max-w-3xl w-full mx-auto px-6 pb-8 sm:pb-10 space-y-5">
        <div>
          <input
            type="range"
            min={0}
            max={Math.max(1, duration)}
            step={0.5}
            value={Math.min(currentTime, duration)}
            onChange={(e) => seek(Number(e.target.value))}
            aria-label="Seek recitation"
            className="serene-slider w-full"
            style={{
              background: `linear-gradient(90deg, #1b8c6d 0%, #e5c887 ${progressPct}%, rgba(255,255,255,0.2) ${progressPct}%)`,
            }}
          />
          <div className="flex justify-between text-xs text-[#b9c8c1] mt-2 tabular-nums">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleFavourite(currentSurah.number)}
              aria-label="Toggle favourite"
              className="w-10 h-10 rounded-full flex items-center justify-center border border-white/15 bg-black/30 cursor-pointer"
              style={{ color: fav ? '#e5c887' : '#d0dad5' }}
            >
              <HeartIcon filled={fav} className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setPlaylistModalSurah(currentSurah.number)}
              aria-label="Add to playlist"
              className="w-10 h-10 rounded-full flex items-center justify-center border border-white/15 bg-black/30 text-[#d0dad5] cursor-pointer"
            >
              <PlaylistAddIcon className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <button
              type="button"
              onClick={toggleShuffle}
              aria-label="Shuffle"
              className="p-2 cursor-pointer"
              style={{ color: shuffle ? '#e5c887' : '#9fb0a8' }}
            >
              <ShuffleIcon className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <button
              type="button"
              onClick={playPrev}
              aria-label="Previous Surah"
              className="p-2 text-white cursor-pointer hover:scale-105"
            >
              <PrevIcon className="w-6 h-6 sm:w-7 sm:h-7" />
            </button>
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center cursor-pointer hover:scale-105"
              style={{
                background: 'linear-gradient(135deg, #e5c887, #c19747)',
                color: '#0a1511',
                boxShadow: '0 12px 34px rgba(212,174,98,0.5)',
              }}
            >
              {isPlaying ? (
                <PauseIcon className="w-6 h-6 sm:w-7 sm:h-7" />
              ) : (
                <PlayIcon className="w-6 h-6 sm:w-7 sm:h-7 ml-0.5" />
              )}
            </button>
            <button
              type="button"
              onClick={playNext}
              aria-label="Next Surah"
              className="p-2 text-white cursor-pointer hover:scale-105"
            >
              <NextIcon className="w-6 h-6 sm:w-7 sm:h-7" />
            </button>
            <button
              type="button"
              onClick={cycleRepeat}
              aria-label="Repeat"
              className="p-2 cursor-pointer"
              style={{ color: repeatMode !== 'off' ? '#e5c887' : '#9fb0a8' }}
            >
              <RepeatIcon one={repeatMode === 'one'} className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>

          <div className="w-[88px] hidden sm:flex justify-end">
            <button
              type="button"
              onClick={() => setPlayerMode('audio')}
              className="text-xs text-[#c9a45c] hover:underline cursor-pointer"
            >
              Minimize
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
