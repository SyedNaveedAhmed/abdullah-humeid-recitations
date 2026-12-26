import React from 'react';
import { AboutPage } from './components/AboutPage';
import { BottomPlayer } from './components/BottomPlayer';
import { FavouritesPage } from './components/FavouritesPage';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { JuzPage } from './components/JuzPage';
import { Navbar } from './components/Navbar';
import {
  PlaylistPickerModal,
  QueueDrawer,
  QuickSurahPicker,
  Toast,
} from './components/Overlays';
import { SurahsPage } from './components/SurahsPage';
import { VideoModeOverlay } from './components/VideoModeOverlay';
import { AppProvider, useApp } from './context/AppContext';

const AppShell: React.FC = () => {
  const { activePage } = useApp();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <div className="flex-1">
        {activePage === 'home' && <HomePage />}
        {activePage === 'surahs' && <SurahsPage />}
        {activePage === 'juz' && <JuzPage />}
        {activePage === 'favourites' && <FavouritesPage />}
        {activePage === 'about' && <AboutPage />}
      </div>

      <Footer />

      {/* Persistent Audio Player + Overlays */}
      <BottomPlayer />
      <VideoModeOverlay />
      <QuickSurahPicker />
      <PlaylistPickerModal />
      <QueueDrawer />
      <Toast />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}

export default App;
