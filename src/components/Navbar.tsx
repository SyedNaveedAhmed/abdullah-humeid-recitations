import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import type { NavPage } from '../types';
import {
  CloseIcon,
  HeadphonesIcon,
  MenuIcon,
  MoonIcon,
  MosqueEmblemIcon,
  SunIcon,
} from './Icons';

const NAV_ITEMS: { id: NavPage; label: string; href: string }[] = [
  { id: 'home', label: 'Home', href: '/' },
  { id: 'surahs', label: 'Surahs', href: '/surahs' },
  { id: 'juz', label: 'Juz', href: '/juz' },
  { id: 'favourites', label: 'Favourites', href: '/favourites' },
  { id: 'about', label: 'About', href: '/about' },
];

export const Navbar: React.FC = () => {
  const { activePage, navigate, theme, toggleTheme, setQuickPickerOpen, favourites } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    page: NavPage
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigate(page);
    setMobileOpen(false);
  };

  return (
    <header
      className="sticky top-0 z-40 w-full backdrop-blur-xl border-b transition-colors duration-300"
      style={{
        backgroundColor: 'var(--bg-glass)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-[74px] flex items-center justify-between gap-4">
        {/* Atmost Left: Brand Name */}
        <a
          href="/"
          onClick={(e) => handleNavClick(e, 'home')}
          className="flex items-center gap-3 group shrink-0 cursor-pointer focus:outline-none"
          aria-label="Abdullah Humeid Quran Recitations Home"
        >
          <span
            className="w-10 h-10 rounded-xl flex items-center justify-center border transition-transform duration-300 group-hover:scale-105"
            style={{
              backgroundColor: 'var(--emerald-soft)',
              borderColor: 'var(--border-strong)',
              color: 'var(--gold-bright)',
            }}
          >
            <MosqueEmblemIcon className="w-5 h-5" />
          </span>
          <span className="text-left leading-tight">
            <span
              className="block font-display text-[22px] sm:text-[24px] font-semibold tracking-wide"
              style={{ color: 'var(--text-primary)' }}
            >
              Abdullah Humeid
            </span>
          </span>
        </a>

        {/* Middle: Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-1 p-1.5 rounded-full border"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          {NAV_ITEMS.map((item) => {
            const active = activePage === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.id)}
                aria-current={active ? 'page' : undefined}
                className="relative px-5 py-2 rounded-full text-sm font-medium cursor-pointer flex items-center gap-1.5"
                style={{
                  backgroundColor: active ? 'var(--emerald)' : 'transparent',
                  color: active ? '#f5f1e8' : 'var(--text-secondary)',
                  boxShadow: active ? '0 6px 20px -8px rgba(15,82,64,0.85)' : 'none',
                }}
              >
                <span>{item.label}</span>
                {item.id === 'favourites' && favourites.length > 0 && (
                  <span
                    className="text-[10px] font-semibold px-1.5 py-[1px] rounded-full"
                    style={{
                      backgroundColor: active ? 'rgba(229,200,135,0.22)' : 'var(--gold-soft)',
                      color: active ? '#f0d79a' : 'var(--gold)',
                    }}
                  >
                    {favourites.length}
                  </span>
                )}
              </a>
            );
          })}
        </nav>

        {/* Right: Theme Changer + Listen Any Surah */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            className="w-10 h-10 rounded-full flex items-center justify-center border cursor-pointer hover:scale-105"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--gold)',
            }}
          >
            {theme === 'dark' ? <SunIcon className="w-[18px] h-[18px]" /> : <MoonIcon className="w-[18px] h-[18px]" />}
          </button>

          <button
            type="button"
            onClick={() => setQuickPickerOpen(true)}
            className="hidden sm:inline-flex items-center gap-2 px-4 lg:px-5 py-2.5 rounded-full text-sm font-medium cursor-pointer border hover:-translate-y-[1px]"
            style={{
              background: 'linear-gradient(135deg, var(--emerald) 0%, var(--emerald-deep) 100%)',
              borderColor: 'var(--gold)',
              color: '#f7f3ea',
              boxShadow: 'var(--shadow-glow)',
            }}
          >
            <HeadphonesIcon className="w-4 h-4 text-[#e5c887]" />
            <span>Listen Any Surah</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
            className="md:hidden w-10 h-10 rounded-full flex items-center justify-center border cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            {mobileOpen ? <CloseIcon className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="md:hidden border-t px-4 pt-3 pb-5 space-y-2 animate-fade-up"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {NAV_ITEMS.map((item) => {
            const active = activePage === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.id)}
                aria-current={active ? 'page' : undefined}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--emerald)' : 'transparent',
                  color: active ? '#f5f1e8' : 'var(--text-primary)',
                }}
              >
                <span>{item.label}</span>
                {item.id === 'favourites' && favourites.length > 0 && (
                  <span
                    className="text-xs px-2 py-0.5 rounded-full"
                    style={{
                      backgroundColor: active ? 'rgba(229,200,135,0.22)' : 'var(--gold-soft)',
                      color: active ? '#f0d79a' : 'var(--gold)',
                    }}
                  >
                    {favourites.length}
                  </span>
                )}
              </a>
            );
          })}

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              setQuickPickerOpen(true);
            }}
            className="w-full mt-2 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium border cursor-pointer"
            style={{
              background: 'linear-gradient(135deg, var(--emerald) 0%, var(--emerald-deep) 100%)',
              borderColor: 'var(--gold)',
              color: '#f7f3ea',
            }}
          >
            <HeadphonesIcon className="w-4 h-4 text-[#e5c887]" />
            <span>Listen Any Surah</span>
          </button>
        </div>
      )}
    </header>
  );
};
