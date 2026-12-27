import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CheckIcon, MailIcon, MosqueEmblemIcon } from './Icons';

const CONTACT_EMAIL = 'abdullahhumeidrecitations@gmail.com';
const CURRENT_YEAR = new Date().getFullYear();

export const Footer: React.FC = () => {
  const { navigate, isPlayerVisible, showToast } = useApp();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      showToast('Contact email copied');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast(CONTACT_EMAIL);
    }
  };

  return (
    <footer
      className={`border-t mt-8 relative overflow-hidden ${
        isPlayerVisible ? 'pb-28 md:pb-32' : 'pb-10'
      }`}
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="pointer-events-none absolute inset-0 pattern-lattice opacity-25" />

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-12 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Brand, Unofficial Note & Dua */}
          <div className="md:col-span-6 space-y-4">
            <div className="flex items-center gap-3">
              <span
                className="w-10 h-10 rounded-xl flex items-center justify-center border"
                style={{
                  backgroundColor: 'var(--emerald-soft)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--gold)',
                }}
              >
                <MosqueEmblemIcon className="w-5 h-5" />
              </span>
              <span className="font-display text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
                Abdullah Humeid Quran Recitations
              </span>
            </div>

            <p className="text-sm leading-relaxed max-w-xl" style={{ color: 'var(--text-secondary)' }}>
              A peaceful place to listen to the beautiful Quran recitations of Sheikh Abdullah Humeid.
            </p>

            <p className="text-sm leading-relaxed max-w-xl" style={{ color: 'var(--text-muted)' }}>
              An independent, unofficial project put together by an individual to make Quran
              recitations easier to discover and listen to. This website is not affiliated with,
              endorsed by, or known to Sheikh Abdullah Humeid.
            </p>

            <p className="text-sm leading-relaxed max-w-xl" style={{ color: 'var(--text-secondary)' }}>
              Please remember the admin and Sheikh Abdullah Humeid in your duas.
            </p>

            <p className="font-arabic text-xl" style={{ color: 'var(--gold)' }} dir="rtl">
              جَزَاكُمُ اللَّهُ خَيْرًا
            </p>
          </div>

          {/* Quick Navigation */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs uppercase tracking-[0.2em] font-semibold" style={{ color: 'var(--gold)' }}>
              Explore
            </h3>
            <ul className="space-y-2 text-sm">
              {(
                [
                  { id: 'home', label: 'Home', href: '/' },
                  { id: 'surahs', label: 'All 114 Surahs', href: '/surahs' },
                  { id: 'juz', label: 'Browse by Juz', href: '/juz' },
                  { id: 'favourites', label: 'Favourites & Playlists', href: '/favourites' },
                  { id: 'about', label: 'About', href: '/about' },
                ] as const
              ).map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      navigate(item.id);
                    }}
                    className="cursor-pointer hover:opacity-80"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Feedback & Contact */}
          <div className="md:col-span-4 space-y-3">
            <h3 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
              Have a suggestion or found an issue?
            </h3>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              We welcome feedback to improve this listening experience.
            </p>

            <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
              <a
                href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Contact - Abdullah Humeid Quran Recitations')}`}
                className="hover:underline"
                style={{ color: 'var(--gold-bright)' }}
              >
                Contact the Developer
              </a>
              <span style={{ color: 'var(--text-muted)' }}>·</span>
              <a
                href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Suggestion - Abdullah Humeid Quran Recitations')}`}
                className="hover:underline"
                style={{ color: 'var(--gold-bright)' }}
              >
                Suggest an Improvement
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-medium border hover:opacity-90"
                style={{
                  backgroundColor: 'var(--emerald-soft)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                <MailIcon className="w-4 h-4 text-[#c9a45c] shrink-0" />
                <span className="break-all">{CONTACT_EMAIL}</span>
              </a>
              <button
                type="button"
                onClick={handleCopy}
                aria-label="Copy contact email"
                className="inline-flex items-center gap-1 px-3 py-2 rounded-full text-xs border cursor-pointer"
                style={{
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--gold)',
                }}
              >
                {copied ? <CheckIcon className="w-3.5 h-3.5" /> : null}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>
        </div>

        <div
          className="pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-2 text-xs"
          style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-muted)' }}
        >
          <p>© {CURRENT_YEAR} Abdullah Humeid Quran Recitations</p>
          <p>Independent, unofficial listening project • Keep us in your duas</p>
        </div>
      </div>
    </footer>
  );
};
