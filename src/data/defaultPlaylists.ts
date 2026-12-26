import type { Playlist } from '../types';

export const DEFAULT_PLAYLISTS: Playlist[] = [
  {
    id: 'evening-tranquility',
    name: 'Evening Tranquility',
    description: 'Calming recitations to wind down the night with reflection and rest.',
    surahNumbers: [67, 56, 36, 93, 94],
    createdAt: 1700000000001,
    isDefault: true,
  },
  {
    id: 'friday-blessings',
    name: 'Friday Blessings',
    description: 'Timeless Surahs cherished on Jumu\'ah for light and remembrance.',
    surahNumbers: [18, 62, 55, 112, 113, 114],
    createdAt: 1700000000002,
    isDefault: true,
  },
  {
    id: 'comfort-for-the-heart',
    name: 'Comfort for the Heart',
    description: 'Moving stories of patience, mercy, and hope when you need stillness.',
    surahNumbers: [12, 19, 20, 13, 93],
    createdAt: 1700000000003,
    isDefault: true,
  },
];
