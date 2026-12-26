# Abdullah Humeid Quran Recitations

A peaceful place to listen to the beautiful Quran recitations of **Sheikh Abdullah Humeid**, featuring all **114 Surahs** (`6,236 Ayat`, `25.08 hours`), all **30 Juz**, Arabic and English names, Audio & Video modes, playlists, favourites, and automatic resume progress.

An independent, unofficial project put together by an individual to make Quran recitations easier to discover and listen to. This website is not affiliated with, endorsed by, or known to Sheikh Abdullah Humeid.

Please remember the admin and Sheikh Abdullah Humeid in your duas.

*جزاكم الله خيراً*

## Features

- **Responsive Homepage** — Atmospheric mosque hero banner, Featured Recitations carousel (`Surah Yusuf`, `Surah Yaseen`, `Surah Kahf`, `Surah Maryam`, and more), live Surah search card, and reflection showcase.
- **Full 114-Surah Library** — Search by English name, Arabic name (diacritic-normalized), meaning, or number. Filter by **Makki**, **Madani**, **Juz**, or **Partial Only (4)**. Toggle Grid/List views and sort by order, name, or duration.
- **Browse by Juz (1–30)** — Canonical Juz grouping with Arabic/English Juz names and **Play Juz** sequential queueing.
- **Audio & Video Modes** — Powered by the official YouTube IFrame Player API using a single persistent player instance for seamless switching without audio interruption.
- **Persistent Bottom Player** — Play/pause, prev/next, seek bar, shuffle, repeat (`off` / `all` / `one`), speed (`0.75×`–`1.5×`), volume/mute, queue drawer, keyboard shortcuts, and expandable mobile player sheet.
- **Favourites, Playlists & Continue Listening** — Saved locally in `localStorage`.
- **Dark / Light Theme** — Charcoal black, deep emerald, and subtle gold palette with an alabaster light mode.
- **Partial Recitation Notices** — Clearly marked wherever displayed:
  - Surah 6 — Al-An'am (`Ayah 1–36`)
  - Surah 7 — Al-A'raf (`Ayah 1–155`)
  - Surah 8 — Al-Anfal (`Ayah 1–58`)
  - Surah 9 — At-Tawbah (`Ayah 1–74`)

## Tech Stack

- React 19
- TypeScript
- Vite
- Tailwind CSS v4
- HTML5 `<audio>` + Media Session API + YouTube IFrame Player API
- Custom inline SVG icons (zero extra runtime UI/icon/state libraries)

## Mobile Background Audio & Limitations

- **Audio engine priority**:
  - **Audio Mode**: Local uploaded audio → authorized direct `audioUrl` → YouTube fallback → preview timer.
  - **Video Mode**: YouTube `videoUrl` (with seamless timestamp handoff when switching between Audio and Video modes — strictly one active engine at a time).
- **Media Session API**: Displays Surah title, Arabic name, artist (`Sheikh Abdullah Humeid`), artwork, playback position, and lock-screen / notification / headset controls on supported browsers (including Android Chrome) when using HTML5 Audio (`Local Audio` or authorized `Direct Audio`).
- **Authorized direct audio**: No unlicensed or invented MP3 URLs are bundled. All 114 existing YouTube links remain intact. Once you have authorized HTTPS audio URLs, add them to `audioUrl` in `src/data/surahs.ts`.
- **Android Chrome limitations**:
  - **Minimized browser / locked screen**: Works reliably with HTML5 Audio (`Local Audio` / authorized `Direct Audio`). YouTube IFrame playback is typically paused by mobile browsers when backgrounded or locked.
  - **Browser swiped away / forcibly closed**: Android terminates the browser process and stops **all** web playback (both HTML5 Audio and YouTube). Progress is saved on `pause`, `visibilitychange`, `pagehide`, and periodically during playback so you can resume quickly when reopening.

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run lint
npm run build
npm run preview
```

## Live Deployment

Hosted on Vercel: **https://abdullah-humeid-recitations.vercel.app/**

Configured via [`vercel.json`](./vercel.json):
- **Framework**: Vite
- **Install Command**: `npm install`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`

## Feedback & Contact

Have a suggestion or found an issue? We welcome feedback to improve this listening experience:
- **Email**: [abdullahhumeidrecitations@gmail.com](mailto:abdullahhumeidrecitations@gmail.com)
