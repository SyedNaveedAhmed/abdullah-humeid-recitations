import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CheckIcon, MailIcon, MosqueEmblemIcon, PlayIcon } from './Icons';

const CONTACT_EMAIL = 'abdullahhumeidrecitations@gmail.com';

export const AboutPage: React.FC = () => {
  const { navigate, playSurah, showToast } = useApp();
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      showToast('Email copied to clipboard');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast(CONTACT_EMAIL);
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
          width={1248}
          height={832}
          loading="lazy"
          decoding="async"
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
            <span className="text-xs uppercase tracking-[0.22em] font-medium">About This Project</span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold leading-tight text-hero-gold">
            A Peaceful Sanctuary for Quran Recitations
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-[#d4ddd8]/90">
            This is an independent, unofficial project put together by an individual to help people
            discover and listen to the serene Quran recitations of{' '}
            <strong className="text-[#f3dfb0] font-semibold">Sheikh Abdullah Humeid</strong> in a
            calm, distraction-free space. Sheikh Abdullah Humeid is not affiliated with or aware of
            this website.
          </p>
          <p className="text-sm leading-relaxed text-[#e5c887]/90">
            Please remember the admin and Sheikh Abdullah Humeid in your duas.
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
            Designed without clutter, ads, or noise — just deep emerald tones, warm gold accents,
            legible Arabic calligraphy, and smooth controls so your focus remains wholly on the
            recitation of the Noble Quran.
          </p>
        </div>

        <div className="surface-card rounded-3xl p-7 space-y-3">
          <p className="font-arabic text-2xl" style={{ color: 'var(--gold)' }} dir="rtl">
            سُكُونٌ وَطُمَأْنِينَة
          </p>
          <h2 className="font-display text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
            Complete 114-Surah &amp; 30-Juz Library
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Stream all 114 Surahs (110 full recordings and 4 clearly marked partial recordings:
            Al-An&apos;am 1–36, Al-A&apos;raf 1–155, Al-Anfal 1–58, and At-Tawbah 1–74) with both
            Audio and Video modes, Juz sequential queues, playlists, and automatic resume progress
            saved locally in your browser.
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
              Feedback &amp; Contact
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold" style={{ color: 'var(--text-primary)' }}>
              Have a suggestion or found an issue?
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              We welcome feedback to improve this listening experience. May Allah accept this
              humble effort and keep the admin and Sheikh Abdullah Humeid under His mercy.
            </p>
          </div>

          <div className="space-y-2.5">
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-sm font-medium border"
              style={{
                backgroundColor: 'var(--emerald)',
                borderColor: 'var(--gold)',
                color: '#f5f1e8',
              }}
            >
              <MailIcon className="w-4 h-4 text-[#e5c887] shrink-0" />
              <span className="truncate">{CONTACT_EMAIL}</span>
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
