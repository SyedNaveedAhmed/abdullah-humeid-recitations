import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatTime } from '../utils/format';
import {
  ChevronDownIcon,
  CloseIcon,
  EqualizerBars,
  HeadphonesIcon,
  HeartIcon,
  InfoIcon,
  MosqueEmblemIcon,
  NextIcon,
  PauseIcon,
  PlayIcon,
  PlaylistAddIcon,
  PrevIcon,
  QueueIcon,
  RepeatIcon,
  ShuffleIcon,
  UploadIcon,
  VideoIcon,
  VolumeIcon,
} from './Icons';

const SPEEDS = [0.75, 1, 1.25, 1.5];
const BG_PLAYBACK_NOTICE =
  'Background playback may not be supported when listening through YouTube on mobile browsers. For uninterrupted playback, keep your browser open. We hope to improve the listening experience in future updates.';

export const BottomPlayer: React.FC = () => {
  const {
    currentSurah,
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
    localAudioMap,
    togglePlay,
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
    setMobilePlayerExpanded,
    isFavourite,
    toggleFavourite,
    setPlaylistModalSurah,
    queueOpen,
    setQueueOpen,
    attachLocalAudio,
  } = useApp();

  const [showBgInfo, setShowBgInfo] = useState(false);
  const bgInfoRef = useRef<HTMLDivElement | null>(null);
  const desktopInfoBtnRef = useRef<HTMLButtonElement | null>(null);
  const mobileInfoBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!showBgInfo) return;
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (
        !target ||
        bgInfoRef.current?.contains(target) ||
        desktopInfoBtnRef.current?.contains(target) ||
        mobileInfoBtnRef.current?.contains(target)
      ) {
        return;
      }
      setShowBgInfo(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowBgInfo(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [showBgInfo]);

  if (!isPlayerVisible || !currentSurah) return null;

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const volPct = isMuted ? 0 : Math.round(volume * 100);
  const fav = isFavourite(currentSurah.number);
  const hasLocalFile = Boolean(localAudioMap[currentSurah.number]);

  const cycleSpeed = () => {
    const idx = SPEEDS.indexOf(playbackRate);
    const next = SPEEDS[(idx + 1) % SPEEDS.length];
    setPlaybackRate(next);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      attachLocalAudio(currentSurah.number, file);
    }
    e.target.value = '';
  };

  return (
    <>
      {/* Persistent bottom bar */}
      <aside
        aria-label="Audio Player"
        className="fixed bottom-0 left-0 right-0 z-50 border-t backdrop-blur-2xl animate-player-in"
        style={{
          backgroundColor: 'var(--bg-glass)',
          borderColor: 'var(--border-strong)',
          boxShadow: 'var(--shadow-player)',
        }}
      >
        {/* Ultra-thin interactive top progress strip for mobile visibility */}
        <div
          className="md:hidden h-[3px] w-full"
          style={{ backgroundColor: 'var(--border-hairline)' }}
        >
          <div
            className="h-full transition-[width] duration-150"
            style={{
              width: `${progressPct}%`,
              background: 'linear-gradient(90deg, var(--emerald-bright), var(--gold-bright))',
            }}
          />
        </div>

        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 h-[76px] md:h-[88px] flex items-center justify-between gap-3 md:gap-6">
          {/* LEFT: Now Playing Metadata */}
          <div className="flex items-center gap-3 min-w-0 flex-1 md:flex-none md:w-[300px] lg:w-[330px]">
            <button
              type="button"
              onClick={() => setMobilePlayerExpanded(true)}
              className="md:cursor-default relative w-12 h-12 rounded-xl overflow-hidden border shrink-0 flex items-center justify-center cursor-pointer"
              style={{
                borderColor: 'var(--gold)',
                background: 'linear-gradient(135deg, var(--emerald) 0%, #09120f 100%)',
                color: '#f3dfb0',
              }}
              aria-label="Expand now playing"
            >
              {isPlaying ? (
                <EqualizerBars active className="text-[#e5c887]" />
              ) : (
                <MosqueEmblemIcon className="w-5 h-5 text-[#e5c887]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobilePlayerExpanded(true)}
              className="min-w-0 text-left md:cursor-default cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <p
                  className="text-sm font-semibold truncate"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Surah {currentSurah.englishName}
                </p>
                <span
                  className="hidden sm:inline font-arabic text-base shrink-0"
                  style={{ color: 'var(--gold)' }}
                  dir="rtl"
                >
                  {currentSurah.arabicName}
                </span>
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <p className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                  Sheikh Abdullah Humeid
                </p>
                {currentSurah.isPartial && (
                  <span
                    className="inline-flex items-center px-1.5 py-[1px] rounded text-[10px] font-medium border shrink-0"
                    style={{
                      borderColor: 'rgba(201,164,92,0.5)',
                      color: 'var(--gold-bright)',
                      backgroundColor: 'rgba(201,164,92,0.16)',
                    }}
                    title={`Partial recitation: covers ${currentSurah.recitedAyahRange}`}
                  >
                    {currentSurah.recitedAyahRange}
                  </span>
                )}
                {playbackSource === 'local' ? (
                  <span
                    className="hidden sm:inline-flex items-center px-1.5 py-[1px] rounded text-[10px] border shrink-0"
                    style={{
                      borderColor: 'var(--border-strong)',
                      color: '#f3dfb0',
                      backgroundColor: 'var(--emerald)',
                    }}
                    title="Playing user-uploaded local audio via HTML5 Audio with lock-screen controls (works while minimized/locked; stops if browser is swiped away)."
                  >
                    Local Audio
                  </span>
                ) : playbackSource === 'audio' ? (
                  <span
                    className="hidden sm:inline-flex items-center px-1.5 py-[1px] rounded text-[10px] border shrink-0"
                    style={{
                      borderColor: 'var(--border-strong)',
                      color: '#f3dfb0',
                      backgroundColor: 'var(--emerald)',
                    }}
                    title="Streaming authorized direct audio via HTML5 Audio with lock-screen controls (works while minimized/locked; stops if browser is swiped away)."
                  >
                    Direct Audio
                  </span>
                ) : playbackSource === 'youtube' ? (
                  <span
                    className="hidden sm:inline-flex items-center px-1.5 py-[1px] rounded text-[10px] border shrink-0"
                    style={{
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-secondary)',
                      backgroundColor: 'var(--bg-surface)',
                    }}
                    title="Streaming via YouTube IFrame API. Mobile browsers typically pause YouTube when minimized or locked."
                  >
                    YouTube
                  </span>
                ) : isPreviewMode ? (
                  <span
                    className="hidden lg:inline-flex items-center px-1.5 py-[1px] rounded text-[10px] border shrink-0"
                    style={{
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--gold)',
                      backgroundColor: 'var(--gold-soft)',
                    }}
                    title="Frontend preview timer active — attach an MP3 file or configure audioUrl/videoUrl in src/data/surahs.ts to play real audio."
                  >
                    Preview
                  </span>
                ) : null}
                {isBuffering && isPlaying && (
                  <span className="hidden lg:inline text-[10px]" style={{ color: 'var(--gold)' }}>
                    Loading…
                  </span>
                )}
              </div>
            </button>

            <div className="hidden sm:flex items-center gap-0.5 ml-auto">
              <button
                type="button"
                onClick={() => toggleFavourite(currentSurah.number)}
                aria-label={fav ? 'Remove from Favourites' : 'Add to Favourites'}
                className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
                style={{ color: fav ? 'var(--gold-bright)' : 'var(--text-muted)' }}
              >
                <HeartIcon filled={fav} className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setPlaylistModalSurah(currentSurah.number)}
                aria-label="Add to playlist"
                title="Add to playlist"
                className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
                style={{ color: 'var(--text-muted)' }}
              >
                <PlaylistAddIcon className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* CENTER: Transport Controls + Progress Bar (Desktop) */}
          <div className="hidden md:flex flex-col items-center flex-1 max-w-[540px] gap-1.5">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={toggleShuffle}
                aria-label="Toggle shuffle"
                title="Shuffle"
                className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
                style={{ color: shuffle ? 'var(--gold-bright)' : 'var(--text-muted)' }}
              >
                <ShuffleIcon className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={playPrev}
                aria-label="Previous Surah"
                className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer hover:scale-105"
                style={{ color: 'var(--text-primary)' }}
              >
                <PrevIcon className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="w-11 h-11 rounded-full flex items-center justify-center cursor-pointer hover:scale-105"
                style={{
                  background: 'linear-gradient(135deg, #e5c887 0%, #c19747 100%)',
                  color: '#0a1511',
                  boxShadow: '0 8px 24px -6px rgba(212, 174, 98, 0.6)',
                }}
              >
                {isPlaying ? <PauseIcon className="w-5 h-5" /> : <PlayIcon className="w-5 h-5 ml-0.5" />}
              </button>

              <button
                type="button"
                onClick={playNext}
                aria-label="Next Surah"
                className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer hover:scale-105"
                style={{ color: 'var(--text-primary)' }}
              >
                <NextIcon className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={cycleRepeat}
                aria-label={`Repeat mode: ${repeatMode}`}
                title={`Repeat: ${repeatMode}`}
                className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
                style={{
                  color: repeatMode !== 'off' ? 'var(--gold-bright)' : 'var(--text-muted)',
                }}
              >
                <RepeatIcon one={repeatMode === 'one'} className="w-4 h-4" />
              </button>
            </div>

            <div className="w-full flex items-center gap-3">
              <span className="text-[11px] tabular-nums w-11 text-right" style={{ color: 'var(--text-muted)' }}>
                {formatTime(currentTime)}
              </span>
              <div className="relative flex-1 flex items-center">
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
                    background: `linear-gradient(90deg, #1b8c6d 0%, #e5c887 ${progressPct}%, rgba(127,141,134,0.28) ${progressPct}%)`,
                  }}
                />
              </div>
              <span className="text-[11px] tabular-nums w-11" style={{ color: 'var(--text-muted)' }}>
                {formatTime(duration)}
              </span>
            </div>
          </div>

          {/* RIGHT: Mode, Speed, Volume, Queue, Close (Desktop) */}
          <div className="hidden md:flex items-center justify-end gap-2 lg:gap-2.5 w-[260px] lg:w-[330px]">
            <label
              title="Attach a local audio file (MP3/WAV) for this Surah"
              className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer border"
              style={{
                borderColor: hasLocalFile ? 'var(--gold)' : 'transparent',
                color: hasLocalFile ? 'var(--gold-bright)' : 'var(--text-muted)',
              }}
            >
              <UploadIcon className="w-4 h-4" />
              <input
                type="file"
                accept="audio/*"
                className="sr-only"
                onChange={handleFileChange}
              />
            </label>

            <button
              type="button"
              onClick={() => setPlayerMode(playerMode === 'video' ? 'audio' : 'video')}
              aria-label="Toggle video mode"
              title={playerMode === 'video' ? 'Switch to Audio mode' : 'Switch to Video mode'}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium border cursor-pointer"
              style={{
                backgroundColor: playerMode === 'video' ? 'var(--emerald)' : 'var(--bg-surface)',
                borderColor: playerMode === 'video' ? 'var(--gold)' : 'var(--border-subtle)',
                color: playerMode === 'video' ? '#f5e2b5' : 'var(--text-secondary)',
              }}
            >
              {playerMode === 'video' ? (
                <>
                  <HeadphonesIcon className="w-3.5 h-3.5" />
                  <span className="hidden xl:inline">Audio</span>
                </>
              ) : (
                <>
                  <VideoIcon className="w-3.5 h-3.5 text-[#c9a45c]" />
                  <span className="hidden xl:inline">Video</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={cycleSpeed}
              title="Playback speed"
              className="px-2 py-1 rounded-lg text-[11px] font-semibold tabular-nums border cursor-pointer"
              style={{
                borderColor: 'var(--border-subtle)',
                color: playbackRate === 1 ? 'var(--text-secondary)' : 'var(--gold)',
              }}
            >
              {playbackRate}×
            </button>

            <button
              type="button"
              onClick={() => setQueueOpen(!queueOpen)}
              aria-label="Toggle queue"
              title="Queue"
              className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
              style={{ color: queueOpen ? 'var(--gold-bright)' : 'var(--text-muted)' }}
            >
              <QueueIcon className="w-4 h-4" />
            </button>

            <div className="hidden lg:flex items-center gap-2">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? 'Unmute' : 'Mute'}
                className="w-7 h-7 rounded-full flex items-center justify-center cursor-pointer"
                style={{ color: 'var(--text-secondary)' }}
              >
                <VolumeIcon muted={isMuted || volume === 0} low={volume < 0.5} className="w-4 h-4" />
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={isMuted ? 0 : volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                aria-label="Volume"
                className="serene-slider w-20"
                style={{
                  background: `linear-gradient(90deg, #c9a45c ${volPct}%, rgba(127,141,134,0.28) ${volPct}%)`,
                }}
              />
            </div>

            <button
              ref={desktopInfoBtnRef}
              type="button"
              onClick={() => setShowBgInfo((prev) => !prev)}
              aria-label="Background playback info"
              aria-expanded={showBgInfo}
              title="Background playback note"
              className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer border"
              style={{
                borderColor: showBgInfo ? 'var(--gold)' : 'transparent',
                backgroundColor: showBgInfo ? 'var(--gold-soft)' : 'transparent',
                color: showBgInfo ? 'var(--gold-bright)' : 'var(--text-muted)',
              }}
            >
              <InfoIcon className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={closePlayer}
              aria-label="Close player"
              title="Close player"
              className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
              style={{ color: 'var(--text-muted)' }}
            >
              <CloseIcon className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile compact controls */}
          <div className="flex md:hidden items-center gap-1 shrink-0">
            <button
              ref={mobileInfoBtnRef}
              type="button"
              onClick={() => setShowBgInfo((prev) => !prev)}
              aria-label="Background playback info"
              aria-expanded={showBgInfo}
              className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer border"
              style={{
                borderColor: showBgInfo ? 'var(--gold)' : 'transparent',
                backgroundColor: showBgInfo ? 'var(--gold-soft)' : 'transparent',
                color: showBgInfo ? 'var(--gold-bright)' : 'var(--text-muted)',
              }}
            >
              <InfoIcon className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setPlayerMode('video')}
              aria-label="Open Video Mode"
              className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer"
              style={{ color: 'var(--gold)' }}
            >
              <VideoIcon className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="w-10 h-10 rounded-full flex items-center justify-center cursor-pointer"
              style={{
                background: 'linear-gradient(135deg, #e5c887, #c19747)',
                color: '#0a1511',
              }}
            >
              {isPlaying ? <PauseIcon className="w-4 h-4" /> : <PlayIcon className="w-4 h-4 ml-0.5" />}
            </button>
            <button
              type="button"
              onClick={playNext}
              aria-label="Next Surah"
              className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer"
              style={{ color: 'var(--text-primary)' }}
            >
              <NextIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Compact, non-intrusive background playback info tooltip/popover */}
      {showBgInfo && (
        <div
          ref={bgInfoRef}
          role="tooltip"
          aria-live="polite"
          className="fixed bottom-[86px] md:bottom-[98px] right-3 sm:right-6 lg:right-8 z-[55] w-[min(calc(100vw-24px),340px)] rounded-2xl border p-4 backdrop-blur-2xl animate-fade-up"
          style={{
            backgroundColor: 'rgba(11, 18, 15, 0.96)',
            borderColor: 'rgba(201, 164, 92, 0.42)',
            boxShadow: '0 16px 40px -10px rgba(0, 0, 0, 0.7), 0 0 24px -10px rgba(20, 107, 83, 0.45)',
          }}
        >
          <div className="flex items-start gap-2.5">
            <span
              className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 border"
              style={{
                backgroundColor: 'rgba(20, 107, 83, 0.28)',
                borderColor: 'rgba(201, 164, 92, 0.35)',
                color: '#e5c887',
              }}
            >
              <InfoIcon className="w-3.5 h-3.5" />
            </span>
            <p className="text-xs leading-relaxed text-[#e9e4da]/95 flex-1">
              {BG_PLAYBACK_NOTICE}
            </p>
            <button
              type="button"
              onClick={() => setShowBgInfo(false)}
              aria-label="Dismiss notice"
              className="p-0.5 rounded-full text-[#93a39b] hover:text-[#f2efe9] cursor-pointer shrink-0"
            >
              <CloseIcon className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Mobile Expanded Full-Screen Player Sheet */}
      {isMobilePlayerExpanded && (
        <div
          className="md:hidden fixed inset-0 z-[60] flex flex-col justify-between p-6 text-[#f2efe9] animate-fade-up"
          style={{
            background:
              'radial-gradient(circle at 50% 25%, rgba(20,107,83,0.45) 0%, #09100e 65%, #060908 100%)',
          }}
        >
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setMobilePlayerExpanded(false)}
              aria-label="Collapse player"
              className="w-10 h-10 rounded-full flex items-center justify-center border border-white/15 bg-white/5"
            >
              <ChevronDownIcon className="w-5 h-5" />
            </button>
            <span className="text-[11px] uppercase tracking-[0.22em] text-[#e5c887]">
              Now Playing
            </span>
            <button
              type="button"
              onClick={() => {
                setMobilePlayerExpanded(false);
                setPlayerMode('video');
              }}
              aria-label="Switch to Video Mode"
              className="w-10 h-10 rounded-full flex items-center justify-center border border-[#e5c887]/35 bg-[#0f5240]/50 text-[#e5c887]"
            >
              <VideoIcon className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-col items-center text-center my-6">
            <div className="relative w-48 h-48 rounded-full overflow-hidden border border-[#e5c887]/40 shadow-[0_24px_60px_rgba(0,0,0,0.65)] mb-8 flex items-center justify-center">
              <img
                src="/images/peace-mosque.jpg"
                alt=""
                className={`absolute inset-0 w-full h-full object-cover opacity-80 ${
                  isPlaying ? 'animate-slow-spin' : ''
                }`}
              />
              <div className="absolute inset-0 bg-[#081511]/45" />
              <div className="relative z-10 font-arabic text-4xl text-[#f7e3b3]" dir="rtl">
                {currentSurah.arabicName.replace('سورة ', '')}
              </div>
            </div>

            <p className="font-arabic text-3xl text-[#e5c887]" dir="rtl">
              {currentSurah.arabicName}
            </p>
            <h2 className="font-display text-4xl font-semibold mt-1">
              Surah {currentSurah.englishName}
            </h2>
            <p className="text-sm text-[#b9c8c1] mt-1">
              Sheikh Abdullah Humeid • {currentSurah.meaning}
            </p>
            {currentSurah.isPartial && (
              <span className="mt-2.5 text-[11px] px-3 py-1 rounded-full border border-[#e5c887]/45 bg-[#e5c887]/15 text-[#f0d79a]">
                Partial recitation • {currentSurah.recitedAyahRange}
              </span>
            )}
            {playbackSource === 'local' ? (
              <span className="mt-3 text-[11px] px-3 py-1 rounded-full border border-[#e5c887]/40 bg-[#0f5240]/60 text-[#f3dfb0]">
                Local Audio • Lock-screen controls active
              </span>
            ) : playbackSource === 'audio' ? (
              <span className="mt-3 text-[11px] px-3 py-1 rounded-full border border-[#e5c887]/40 bg-[#0f5240]/60 text-[#f3dfb0]">
                Direct Audio • Lock-screen controls active
              </span>
            ) : playbackSource === 'youtube' ? (
              <span className="mt-3 text-[11px] px-3 py-1 rounded-full border border-white/20 bg-white/5 text-[#cfd9d4] max-w-xs">
                YouTube mode — mobile browsers may pause when locked or minimized
              </span>
            ) : (
              <span className="mt-3 text-[11px] px-3 py-1 rounded-full border border-[#e5c887]/30 bg-[#e5c887]/10 text-[#e5c887]">
                Preview mode — attach local audio in Surahs list
              </span>
            )}
            {isBuffering && isPlaying && (
              <span className="mt-1.5 text-[11px] text-[#e5c887]">Buffering…</span>
            )}
          </div>

          <div className="space-y-5 pb-4">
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

            <div className="flex items-center justify-between px-2">
              <button
                type="button"
                onClick={toggleShuffle}
                className="p-2"
                style={{ color: shuffle ? '#e5c887' : '#9fb0a8' }}
              >
                <ShuffleIcon className="w-5 h-5" />
              </button>
              <button type="button" onClick={playPrev} className="p-2 text-white">
                <PrevIcon className="w-7 h-7" />
              </button>
              <button
                type="button"
                onClick={togglePlay}
                className="w-16 h-16 rounded-full flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg, #e5c887, #c19747)',
                  color: '#0a1511',
                  boxShadow: '0 12px 30px rgba(212,174,98,0.45)',
                }}
              >
                {isPlaying ? <PauseIcon className="w-7 h-7" /> : <PlayIcon className="w-7 h-7 ml-1" />}
              </button>
              <button type="button" onClick={playNext} className="p-2 text-white">
                <NextIcon className="w-7 h-7" />
              </button>
              <button
                type="button"
                onClick={cycleRepeat}
                className="p-2"
                style={{ color: repeatMode !== 'off' ? '#e5c887' : '#9fb0a8' }}
              >
                <RepeatIcon one={repeatMode === 'one'} className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center justify-around pt-2">
              <button
                type="button"
                onClick={() => toggleFavourite(currentSurah.number)}
                className="flex flex-col items-center gap-1 text-[11px]"
                style={{ color: fav ? '#e5c887' : '#b9c8c1' }}
              >
                <HeartIcon filled={fav} className="w-5 h-5" />
                <span>Favourite</span>
              </button>
              <button
                type="button"
                onClick={() => setPlaylistModalSurah(currentSurah.number)}
                className="flex flex-col items-center gap-1 text-[11px] text-[#b9c8c1]"
              >
                <PlaylistAddIcon className="w-5 h-5" />
                <span>Playlist</span>
              </button>
              <button
                type="button"
                onClick={cycleSpeed}
                className="flex flex-col items-center gap-1 text-[11px] text-[#b9c8c1]"
              >
                <span className="h-5 flex items-center font-semibold text-[#e5c887]">{playbackRate}×</span>
                <span>Speed</span>
              </button>
              <button
                type="button"
                onClick={closePlayer}
                className="flex flex-col items-center gap-1 text-[11px] text-[#b9c8c1]"
              >
                <CloseIcon className="w-5 h-5" />
                <span>Close</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
