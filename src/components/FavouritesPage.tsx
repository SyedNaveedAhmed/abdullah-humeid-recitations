import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { getSurahByNumber } from '../data/surahs';
import { formatDurationLabel, formatRelativeTime, formatTime } from '../utils/format';
import {
  ClockIcon,
  CloseIcon,
  HeartIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
  TrashIcon,
} from './Icons';
import { SurahCard } from './SurahCard';

type SubTab = 'favourites' | 'playlists' | 'history';

export const FavouritesPage: React.FC = () => {
  const {
    favourites,
    playlists,
    createPlaylist,
    deletePlaylist,
    removeSurahFromPlaylist,
    playPlaylist,
    recentlyPlayed,
    clearListeningHistory,
    playSurah,
    currentSurahNumber,
    isPlaying,
    navigate,
  } = useApp();

  const [tab, setTab] = useState<SubTab>('favourites');
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [expandedPlaylistId, setExpandedPlaylistId] = useState<string | null>(
    playlists[0]?.id ?? null
  );

  const favSurahs = useMemo(
    () => favourites.map((n) => getSurahByNumber(n)).filter((s): s is NonNullable<typeof s> => Boolean(s)),
    [favourites]
  );

  const handleCreatePlaylist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const created = createPlaylist(newName, newDesc);
    setNewName('');
    setNewDesc('');
    setShowCreateForm(false);
    setExpandedPlaylistId(created.id);
  };

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-8 sm:pt-10 pb-16 space-y-8 animate-fade-up">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] font-medium mb-1.5" style={{ color: 'var(--gold)' }}>
            Personal Sanctuary
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Favourites &amp; Playlists
          </h1>
          <p className="text-sm mt-2 max-w-xl" style={{ color: 'var(--text-secondary)' }}>
            Keep your cherished Surahs close, organize peaceful playlists, and resume right where
            your heart left off.
          </p>
        </div>

        {/* Sub-tab pills */}
        <div
          className="inline-flex items-center p-1.5 rounded-full border self-start md:self-auto"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {(
            [
              { id: 'favourites', label: `Favourites (${favSurahs.length})` },
              { id: 'playlists', label: `Playlists (${playlists.length})` },
              { id: 'history', label: `Continue (${recentlyPlayed.length})` },
            ] as { id: SubTab; label: string }[]
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className="px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-medium cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--emerald)' : 'transparent',
                  color: active ? '#f5f1e8' : 'var(--text-secondary)',
                }}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* FAVOURITES TAB */}
      {tab === 'favourites' && (
        <section className="space-y-6">
          {favSurahs.length === 0 ? (
            <div className="surface-card rounded-3xl py-16 px-6 text-center space-y-4">
              <div
                className="w-14 h-14 mx-auto rounded-2xl flex items-center justify-center border"
                style={{
                  backgroundColor: 'var(--gold-soft)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--gold)',
                }}
              >
                <HeartIcon className="w-6 h-6" />
              </div>
              <h2 className="font-display text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
                No favourites saved yet
              </h2>
              <p className="text-sm max-w-md mx-auto" style={{ color: 'var(--text-muted)' }}>
                Tap the heart icon on any Surah to keep it here for quick, peaceful listening.
              </p>
              <button
                type="button"
                onClick={() => navigate('surahs')}
                className="px-6 py-2.5 rounded-full text-sm font-semibold cursor-pointer"
                style={{
                  background: 'linear-gradient(135deg, #e5c887, #c19747)',
                  color: '#0a1511',
                }}
              >
                Explore Surahs
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  {favSurahs.length} saved {favSurahs.length === 1 ? 'recitation' : 'recitations'}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    playSurah(favSurahs[0].number, {
                      startTime: 0,
                      queue: favSurahs.map((s) => s.number),
                    })
                  }
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs sm:text-sm font-semibold cursor-pointer"
                  style={{
                    background: 'linear-gradient(135deg, #e5c887, #c19747)',
                    color: '#0a1511',
                  }}
                >
                  <PlayIcon className="w-3.5 h-3.5" />
                  <span>Play All Favourites</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {favSurahs.map((surah) => (
                  <SurahCard
                    key={surah.number}
                    surah={surah}
                    queue={favSurahs.map((s) => s.number)}
                  />
                ))}
              </div>
            </>
          )}
        </section>
      )}

      {/* PLAYLISTS TAB */}
      {tab === 'playlists' && (
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Create personal collections for Fajr, Friday, evening rest, or moments of reflection.
            </p>
            <button
              type="button"
              onClick={() => setShowCreateForm((prev) => !prev)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold cursor-pointer"
              style={{
                background: 'linear-gradient(135deg, #e5c887, #c19747)',
                color: '#0a1511',
              }}
            >
              {showCreateForm ? <CloseIcon className="w-4 h-4" /> : <PlusIcon className="w-4 h-4" />}
              <span>{showCreateForm ? 'Cancel' : 'New Playlist'}</span>
            </button>
          </div>

          {showCreateForm && (
            <form
              onSubmit={handleCreatePlaylist}
              className="surface-card rounded-3xl p-6 space-y-4 animate-fade-up"
            >
              <h2 className="font-display text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
                Create a Playlist
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Playlist name (e.g. Late Night Calm)"
                  className="px-4 py-3 rounded-2xl border text-sm focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
                <input
                  type="text"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Short description (optional)"
                  className="px-4 py-3 rounded-2xl border text-sm focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full text-sm font-semibold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--emerald)',
                    color: '#f5f1e8',
                    border: '1px solid var(--gold)',
                  }}
                >
                  Save Playlist
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {playlists.map((pl) => {
              const isExpanded = expandedPlaylistId === pl.id;
              const surahItems = pl.surahNumbers
                .map((n) => getSurahByNumber(n))
                .filter((s): s is NonNullable<typeof s> => Boolean(s));
              const totalDur = surahItems.reduce((acc, s) => acc + s.durationSeconds, 0);

              return (
                <article
                  key={pl.id}
                  className="surface-card rounded-3xl overflow-hidden flex flex-col"
                >
                  <div className="p-6 flex items-start justify-between gap-4 relative">
                    <div className="pointer-events-none absolute inset-0 pattern-lattice opacity-35" />
                    <div className="relative z-10 min-w-0">
                      <span
                        className="text-[11px] uppercase tracking-[0.16em] font-medium"
                        style={{ color: 'var(--gold)' }}
                      >
                        {surahItems.length} Surahs • {totalDur > 0 ? formatDurationLabel(totalDur) : 'Empty'}
                      </span>
                      <h3
                        className="font-display text-2xl sm:text-[26px] font-semibold mt-1"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {pl.name}
                      </h3>
                      <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                        {pl.description}
                      </p>
                    </div>

                    <div className="relative z-10 flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => playPlaylist(pl)}
                        aria-label={`Play ${pl.name}`}
                        className="w-11 h-11 rounded-full flex items-center justify-center cursor-pointer"
                        style={{
                          background: 'linear-gradient(135deg, #e5c887, #c19747)',
                          color: '#0a1511',
                        }}
                      >
                        <PlayIcon className="w-4 h-4 ml-0.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deletePlaylist(pl.id)}
                        title="Delete playlist"
                        aria-label={`Delete playlist ${pl.name}`}
                        className="w-9 h-9 rounded-full flex items-center justify-center border cursor-pointer"
                        style={{
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-muted)',
                        }}
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div
                    className="border-t px-6 py-3 flex items-center justify-between"
                    style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedPlaylistId(isExpanded ? null : pl.id)}
                      className="text-xs font-medium cursor-pointer"
                      style={{ color: 'var(--gold)' }}
                    >
                      {isExpanded ? 'Hide Surahs' : `View ${surahItems.length} Surahs`}
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('surahs')}
                      className="text-xs cursor-pointer"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      + Add from Library
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="divide-y" style={{ borderColor: 'var(--border-hairline)' }}>
                      {surahItems.length === 0 ? (
                        <p className="px-6 py-8 text-sm text-center" style={{ color: 'var(--text-muted)' }}>
                          Use the playlist icon on any Surah to add it here.
                        </p>
                      ) : (
                        surahItems.map((surah, idx) => {
                          const active = currentSurahNumber === surah.number;
                          return (
                            <div
                              key={surah.number}
                              className="px-6 py-3 flex items-center gap-3"
                              style={{ backgroundColor: active ? 'var(--emerald-soft)' : 'transparent' }}
                            >
                              <button
                                type="button"
                                onClick={() => playPlaylist(pl, idx)}
                                className="flex-1 min-w-0 flex items-center justify-between gap-3 text-left cursor-pointer"
                              >
                                <span className="flex items-center gap-3 min-w-0">
                                  <span className="text-xs tabular-nums w-5" style={{ color: 'var(--gold)' }}>
                                    {idx + 1}
                                  </span>
                                  <span className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                                    Surah {surah.englishName}
                                  </span>
                                </span>
                                <span className="font-arabic text-lg shrink-0" style={{ color: 'var(--gold)' }} dir="rtl">
                                  {surah.arabicName}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => removeSurahFromPlaylist(pl.id, surah.number)}
                                aria-label={`Remove Surah ${surah.englishName} from ${pl.name}`}
                                className="p-1.5 rounded-full cursor-pointer"
                                style={{ color: 'var(--text-muted)' }}
                              >
                                <CloseIcon className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* CONTINUE LISTENING / HISTORY TAB */}
      {tab === 'history' && (
        <section className="space-y-6">
          {recentlyPlayed.length === 0 ? (
            <div className="surface-card rounded-3xl py-16 px-6 text-center space-y-3">
              <div
                className="w-14 h-14 mx-auto rounded-2xl flex items-center justify-center border"
                style={{
                  backgroundColor: 'var(--emerald-soft)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--gold)',
                }}
              >
                <ClockIcon className="w-6 h-6" />
              </div>
              <h2 className="font-display text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
                No listening history yet
              </h2>
              <p className="text-sm max-w-md mx-auto" style={{ color: 'var(--text-muted)' }}>
                Whenever you pause or leave a recitation, your exact place is saved automatically so
                you can continue right where you stopped.
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  Your progress is saved locally in your browser.
                </p>
                <button
                  type="button"
                  onClick={clearListeningHistory}
                  className="text-xs font-medium px-3.5 py-1.5 rounded-full border cursor-pointer"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-muted)',
                  }}
                >
                  Clear History
                </button>
              </div>

              <div className="surface-card rounded-3xl overflow-hidden divide-y" style={{ borderColor: 'var(--border-hairline)' }}>
                {recentlyPlayed.map((item) => {
                  const surah = getSurahByNumber(item.surahNumber);
                  if (!surah) return null;
                  const pct = Math.min(100, (item.position / item.duration) * 100);
                  const active = currentSurahNumber === surah.number;
                  const playingThis = active && isPlaying;
                  return (
                    <div
                      key={item.surahNumber}
                      className="p-4 sm:p-5 flex items-center gap-4"
                      style={{ backgroundColor: active ? 'var(--emerald-soft)' : 'transparent' }}
                    >
                      <button
                        type="button"
                        onClick={() => playSurah(surah.number, { resume: true })}
                        className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
                        style={{
                          background: 'linear-gradient(135deg, var(--emerald-bright), var(--emerald-deep))',
                          color: '#f3dfb0',
                        }}
                      >
                        {playingThis ? <PauseIcon className="w-4 h-4" /> : <PlayIcon className="w-4 h-4 ml-0.5" />}
                      </button>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-3">
                          <p className="font-medium text-sm sm:text-base truncate" style={{ color: 'var(--text-primary)' }}>
                            Surah {surah.englishName}
                          </p>
                          <p className="font-arabic text-xl shrink-0" style={{ color: 'var(--gold)' }} dir="rtl">
                            {surah.arabicName}
                          </p>
                        </div>

                        <div className="h-[4px] w-full rounded-full mt-2 overflow-hidden" style={{ backgroundColor: 'var(--border-hairline)' }}>
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${pct}%`,
                              background: 'linear-gradient(90deg, var(--emerald-bright), var(--gold-bright))',
                            }}
                          />
                        </div>

                        <div className="flex items-center justify-between text-[11px] mt-1.5" style={{ color: 'var(--text-muted)' }}>
                          <span style={{ color: 'var(--gold)' }}>
                            {formatTime(item.position)} / {formatTime(item.duration)}
                          </span>
                          <span>{formatRelativeTime(item.updatedAt)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </section>
      )}
    </main>
  );
};
