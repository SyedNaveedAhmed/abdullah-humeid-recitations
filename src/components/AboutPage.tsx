import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CheckIcon, MailIcon, MosqueEmblemIcon, PlayIcon } from './Icons';

const CREATOR_EMAIL = 'syednaveedahmed970@gmail.com';

export const AboutPage: React.FC = () => {
  const { navigate, playSurah, showToast } = useApp();
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CREATOR_EMAIL);
      setCopied(true);
      showToast('Email copied to clipboard');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast(CREATOR_EMAIL);
    }
  };

  return (
    <main className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-10 pt-8 sm:pt-12 pb-16 space-y-10 animate-fade-up">
      {/* Hero Banner */}
      <section
        className="relative rounded-[30px] overflow-hidden border p-8 sm:p-12 lg:p-14"
        style={{
          borderColor: 'var(--border-strong)',
          backgroundColor: '#09110e',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <img
          src="/images/peace-mosque.jpg"
          alt="Peaceful mosque arches illuminated with twilight light"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(125deg, rgba(8,14,12,0.95) 0%, rgba(10,30,24,0.82) 55%, rgba(8,14,12,0.9) 100%)',
          }}
        />

        <div className="relative z-10 max-w-2xl space-y-5">
          <div className="inline-flex items-center gap-2.5 text-[#e5c887]">
            <MosqueEmblemIcon className="w-6 h-6" />
            <span className="text-xs uppercase tracking-[0.22em] font-medium">About This Sanctuary</span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold leading-tight text-hero-gold">
            Created for Peace, Remembrance &amp; Good Deeds
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-[#d4ddd8]/90">
            This website is lovingly crafted to help people listen to the serene Quran recitations
            of <strong className="text-[#f3dfb0] font-semibold">Sheikh Abdullah Humeid</strong> in
            a calm, distraction-free environment — and to seek ongoing good deeds (<em>Sadaqah Jariyah</em>)
            by making the words of Allah easy and peaceful to reach.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => playSurah(12)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold cursor-pointer"
              style={{
                background: 'linear-gradient(135deg, #e5c887, #c19747)',
                color: '#0a1511',
              }}
            >
              <PlayIcon className="w-4 h-4" />
              <span>Listen to Surah Yusuf</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('surahs')}
              className="px-6 py-3 rounded-full text-sm font-medium border border-[#e5c887]/40 text-[#f3eee4] cursor-pointer hover:bg-white/10"
            >
              Explore All 114 Surahs
            </button>
          </div>
        </div>
      </section>

      {/* Info Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="surface-card rounded-3xl p-7 space-y-3">
          <p className="font-arabic text-2xl" style={{ color: 'var(--gold)' }} dir="rtl">
            نِيَّةٌ صَالِحَة
          </p>
          <h2 className="font-display text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
            Pure Intention
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Built without clutter, ads, or noise. Just deep emerald tones, warm gold accents,
            legible Arabic calligraphy, and smooth controls so your focus remains wholly on the
            recitation of the Noble Quran.
          </p>
        </div>

        <div className="surface-card rounded-3xl p-7 space-y-3">
          <p className="font-arabic text-2xl" style={{ color: 'var(--gold)' }} dir="rtl">
            سُكُونٌ وَطُمَأْنِينَة
          </p>
          <h2 className="font-display text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
            Frontend Ready for Audio
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            This initial release is frontend-only. All playback controls, playlists, favourites,
            video ambiance mode, and resume progress work smoothly right in your browser. You can
            attach real MP3 files for any Surah from the Surahs list view or link hosted URLs
            inside <code className="px-1.5 py-0.5 rounded bg-black/20 text-xs">src/data/surahs.ts</code>.
          </p>
        </div>
      </section>

      {/* Keyboard shortcuts & Contact */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 surface-card rounded-3xl p-7 space-y-4">
          <h2 className="font-display text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
            Keyboard Shortcuts
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            {[
              { key: 'Space', desc: 'Play / Pause recitation' },
              { key: '← / →', desc: 'Seek back / forward 10s' },
              { key: 'M', desc: 'Mute / Unmute audio' },
              { key: 'V', desc: 'Toggle Video / Audio mode' },
              { key: 'Ctrl + K', desc: 'Listen Any Surah picker' },
              { key: 'Esc', desc: 'Close modal or Video mode' },
            ].map((item) => (
              <div
                key={item.key}
                className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl border"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                <span style={{ color: 'var(--text-secondary)' }}>{item.desc}</span>
                <kbd
                  className="px-2.5 py-1 rounded-lg text-xs font-medium border shrink-0"
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--gold)',
                  }}
                >
                  {item.key}
                </kbd>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 surface-card rounded-3xl p-7 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-[0.2em] font-medium" style={{ color: 'var(--gold)' }}>
              Creator &amp; Contact
            </p>
            <h2 className="font-display text-3xl font-semibold" style={{ color: 'var(--text-primary)' }}>
              Syed Naveed Ahmed
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              If you have suggestions, recitations to add, feedback, or any queries, feel free to
              reach out anytime. May Allah accept this humble effort and reward everyone who listens
              and shares.
            </p>
          </div>

          <div className="space-y-2.5">
            <a
              href={`mailto:${CREATOR_EMAIL}`}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-sm font-medium border"
              style={{
                backgroundColor: 'var(--emerald)',
                borderColor: 'var(--gold)',
                color: '#f5f1e8',
              }}
            >
              <MailIcon className="w-4 h-4 text-[#e5c887]" />
              <span className="truncate">{CREATOR_EMAIL}</span>
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-medium border cursor-pointer"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              {copied ? <CheckIcon className="w-4 h-4 text-[#e5c887]" /> : null}
              <span>{copied ? 'Email Copied' : 'Copy Email Address'}</span>
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};
