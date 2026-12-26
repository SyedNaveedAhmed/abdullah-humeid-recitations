import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { SURAHS, getSurahByNumber } from '../data/surahs';
import { formatDurationLabel, normalizeSearch } from '../utils/format';
import {
  CheckIcon,
  CloseIcon,
  EqualizerBars,
  PlayIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
} from './Icons';

export const QuickSurahPicker: React.FC = () => {
  const { quickPickerOpen, setQuickPickerOpen, playSurah, currentSurahNumber, isPlaying } = useApp();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  const closeAndReset = () => {
    setQuery('');
    setQuickPickerOpen(false);
  };

  useEffect(() => {
    if (quickPickerOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [quickPickerOpen]);

  const results = useMemo(() => {
    const q = normalizeSearch(query);
    if (!q) return SURAHS.slice(0, 12).concat([SURAHS[11], SURAHS[35], SURAHS[17], SURAHS[18]]).filter((v, i, a) => a.findIndex((x) => x.number === v.number) === i);
    return SURAHS.filter(
      (s) =>
        normalizeSearch(s.englishName).includes(q) ||
        normalizeSearch(s.meaning).includes(q) ||
        normalizeSearch(s.arabicName).includes(q) ||
        String(s.number) === q
    );
  }, [query]);

  if (!quickPickerOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-md flex items-start justify-center p-4 pt-16 sm:pt-24"
      onClick={closeAndReset}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Listen Any Surah"
        className="w-full max-w-2xl rounded-3xl border overflow-hidden animate-fade-up"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-strong)',
          boxShadow: '0 30px 90px rgba(0,0,0,0.75)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center gap-3 px-5 py-4 border-b"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <SearchIcon className="w-5 h-5 text-[#c9a45c] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Listen to any Surah — search Yusuf, Yaseen, يس, or number..."
            className="flex-1 bg-transparent text-sm sm:text-base focus:outline-none"
            style={{ color: 'var(--text-primary)' }}
          />
          <button
            type="button"
            onClick={closeAndReset}
            aria-label="Close"
            className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
            style={{ color: 'var(--text-muted)' }}
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto divide-y" style={{ borderColor: 'var(--border-hairline)' }}>
          {results.length === 0 ? (
            <p className="p-8 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
              No Surah found matching &ldquo;{query}&rdquo;.
            </p>
          ) : (
            results.map((surah) => {
              const active = currentSurahNumber === surah.number;
              return (
                <button
                  key={surah.number}
                  type="button"
                  onClick={() => {
                    playSurah(surah.number);
                    closeAndReset();
                  }}
                  className="w-full px-5 py-3.5 flex items-center gap-4 text-left cursor-pointer transition-colors hover:bg-white/[0.04]"
                  style={{
                    backgroundColor: active ? 'var(--emerald-soft)' : 'transparent',
                  }}
                >
                  <span
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border font-display text-sm font-semibold"
                    style={{
                      backgroundColor: active ? 'var(--emerald)' : 'var(--bg-surface)',
                      borderColor: active ? 'var(--gold)' : 'var(--border-subtle)',
                      color: active ? '#f3dfb0' : 'var(--gold)',
                    }}
                  >
                    {active && isPlaying ? <EqualizerBars active className="text-[#e5c887]" /> : String(surah.number).padStart(2, '0')}
                  </span>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                        Surah {surah.englishName}
                      </p>
                      {surah.isPartial && (
                        <span
                          className="shrink-0 text-[10px] px-1.5 py-[1px] rounded-full font-medium border"
                          style={{
                            backgroundColor: 'rgba(201,164,92,0.16)',
                            borderColor: 'rgba(201,164,92,0.45)',
                            color: 'var(--gold-bright)',
                          }}
                        >
                          Partial • {surah.recitedAyahRange}
                        </span>
                      )}
                    </div>
                    <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                      {surah.meaning} • {surah.revelationType} • {surah.isPartial ? surah.recitedAyahRange : `${surah.ayahCount} Ayat`} • {formatDurationLabel(surah.durationSeconds)}
                    </p>
                  </div>

                  <p className="font-arabic text-xl shrink-0" style={{ color: 'var(--gold)' }} dir="rtl">
                    {surah.arabicName}
                  </p>
                  <PlayIcon className="w-4 h-4 text-[#c9a45c] shrink-0" />
                </button>
              );
            })
          )}
        </div>

        <div
          className="px-5 py-3 border-t flex items-center justify-between text-[11px]"
          style={{
            borderColor: 'var(--border-hairline)',
            backgroundColor: 'var(--bg-surface)',
            color: 'var(--text-muted)',
          }}
        >
          <span>Press Enter or click any Surah to begin listening</span>
          <span>Shortcut: Ctrl + K</span>
        </div>
      </div>
    </div>
  );
};

export const PlaylistPickerModal: React.FC = () => {
  const {
    playlistModalSurah,
    setPlaylistModalSurah,
    playlists,
    addSurahToPlaylist,
    removeSurahFromPlaylist,
    createPlaylist,
  } = useApp();
  const [newName, setNewName] = useState('');

  if (playlistModalSurah === null) return null;
  const surah = getSurahByNumber(playlistModalSurah);
  if (!surah) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const pl = createPlaylist(newName);
    addSurahToPlaylist(pl.id, surah.number);
    setNewName('');
  };

  return (
    <div
      className="fixed inset-0 z-[85] bg-black/70 backdrop-blur-md flex items-center justify-center p-4"
      onClick={() => setPlaylistModalSurah(null)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Add to playlist"
        className="w-full max-w-md rounded-3xl border overflow-hidden animate-fade-up"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-strong)',
          boxShadow: '0 28px 80px rgba(0,0,0,0.75)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="px-6 py-4 border-b flex items-center justify-between"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em]" style={{ color: 'var(--gold)' }}>
              Add to Playlist
            </p>
            <h3 className="font-display text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
              Surah {surah.englishName}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setPlaylistModalSurah(null)}
            aria-label="Close"
            className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
            style={{ color: 'var(--text-muted)' }}
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-64 overflow-y-auto p-4 space-y-2">
          {playlists.map((pl) => {
            const included = pl.surahNumbers.includes(surah.number);
            return (
              <button
                key={pl.id}
                type="button"
                onClick={() =>
                  included
                    ? removeSurahFromPlaylist(pl.id, surah.number)
                    : addSurahToPlaylist(pl.id, surah.number)
                }
                className="w-full flex items-center justify-between px-4 py-3 rounded-2xl border text-left cursor-pointer"
                style={{
                  backgroundColor: included ? 'var(--emerald-soft)' : 'var(--bg-surface)',
                  borderColor: included ? 'var(--gold)' : 'var(--border-hairline)',
                }}
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                    {pl.name}
                  </p>
                  <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {pl.surahNumbers.length} Surahs
                  </p>
                </div>
                <span
                  className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: included ? 'var(--emerald)' : 'transparent',
                    border: '1px solid var(--border-strong)',
                    color: included ? '#f3dfb0' : 'var(--text-muted)',
                  }}
                >
                  {included ? <CheckIcon className="w-3.5 h-3.5" /> : <PlusIcon className="w-3.5 h-3.5" />}
                </span>
              </button>
            );
          })}
        </div>

        <form
          onSubmit={handleCreate}
          className="p-4 border-t flex items-center gap-2"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
        >
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New playlist name..."
            className="flex-1 px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none"
            style={{
              backgroundColor: 'var(--bg-input)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
            style={{
              background: 'linear-gradient(135deg, #e5c887, #c19747)',
              color: '#0a1511',
            }}
          >
            Create
          </button>
        </form>
      </div>
    </div>
  );
};

export const QueueDrawer: React.FC = () => {
  const {
    queueOpen,
    setQueueOpen,
    queue,
    currentSurahNumber,
    isPlaying,
    playSurah,
    removeFromQueue,
  } = useApp();

  if (!queueOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[75] bg-black/50 backdrop-blur-sm flex justify-end"
      onClick={() => setQueueOpen(false)}
    >
      <aside
        aria-label="Playback Queue"
        className="w-full max-w-sm h-full border-l flex flex-col animate-fade-up"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-strong)',
          boxShadow: '-20px 0 60px rgba(0,0,0,0.5)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="px-5 py-4 border-b flex items-center justify-between"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em]" style={{ color: 'var(--gold)' }}>
              Up Next
            </p>
            <h3 className="font-display text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
              Listening Queue ({queue.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setQueueOpen(false)}
            aria-label="Close queue"
            className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
            style={{ color: 'var(--text-muted)' }}
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto divide-y pb-28" style={{ borderColor: 'var(--border-hairline)' }}>
          {queue.length === 0 ? (
            <p className="p-8 text-sm text-center" style={{ color: 'var(--text-muted)' }}>
              Your queue is empty. Play any Surah or playlist to fill it.
            </p>
          ) : (
            queue.map((num) => {
              const surah = getSurahByNumber(num);
              if (!surah) return null;
              const active = currentSurahNumber === num;
              return (
                <div
                  key={num}
                  className="px-5 py-3 flex items-center gap-3"
                  style={{ backgroundColor: active ? 'var(--emerald-soft)' : 'transparent' }}
                >
                  <button
                    type="button"
                    onClick={() => playSurah(num)}
                    className="flex-1 min-w-0 flex items-center gap-3 text-left cursor-pointer"
                  >
                    <span
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-xs shrink-0 border"
                      style={{
                        borderColor: active ? 'var(--gold)' : 'var(--border-subtle)',
                        color: 'var(--gold)',
                      }}
                    >
                      {active && isPlaying ? <EqualizerBars active className="text-[#e5c887]" /> : num}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <span className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                          Surah {surah.englishName}
                        </span>
                        {surah.isPartial && (
                          <span
                            className="shrink-0 text-[9px] px-1.5 py-[1px] rounded-full border"
                            style={{
                              borderColor: 'rgba(201,164,92,0.45)',
                              color: 'var(--gold-bright)',
                            }}
                          >
                            {surah.recitedAyahRange}
                          </span>
                        )}
                      </span>
                      <span className="block text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        {formatDurationLabel(surah.durationSeconds)}
                      </span>
                    </span>
                    <span className="font-arabic text-lg shrink-0" style={{ color: 'var(--gold)' }} dir="rtl">
                      {surah.arabicName}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => removeFromQueue(num)}
                    aria-label={`Remove Surah ${surah.englishName} from queue`}
                    className="p-1.5 rounded-full cursor-pointer"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
};

export const Toast: React.FC = () => {
  const { toast, isPlayerVisible } = useApp();
  if (!toast) return null;

  return (
    <div
      key={toast.id}
      role="status"
      aria-live="polite"
      className={`fixed left-1/2 -translate-x-1/2 z-[90] px-5 py-2.5 rounded-full border text-xs sm:text-sm font-medium backdrop-blur-xl animate-fade-up pointer-events-none ${
        isPlayerVisible ? 'bottom-24 md:bottom-28' : 'bottom-6'
      }`}
      style={{
        backgroundColor: 'rgba(10, 34, 27, 0.92)',
        borderColor: 'rgba(229, 200, 135, 0.45)',
        color: '#f5ecd7',
        boxShadow: '0 12px 32px rgba(0,0,0,0.45)',
      }}
    >
      {toast.text}
    </div>
  );
};
