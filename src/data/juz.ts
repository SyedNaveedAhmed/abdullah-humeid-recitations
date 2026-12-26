export interface JuzSurahSegment {
  surahNumber: number;
  ayahRange: string;
  isContinuation?: boolean;
}

export interface JuzInfo {
  number: number;
  name: string;
  arabicName: string;
  rangeLabel: string;
  segments: JuzSurahSegment[];
}

function fullRange(surahNumber: number, endAyah: number): JuzSurahSegment {
  return { surahNumber, ayahRange: `1–${endAyah}` };
}

export const JUZ_LIST: JuzInfo[] = [
  {
    number: 1,
    name: 'Alif Lam Mim',
    arabicName: 'آلم',
    rangeLabel: 'Al-Fatihah 1:1 – Al-Baqarah 2:141',
    segments: [
      fullRange(1, 7),
      { surahNumber: 2, ayahRange: '1–141' },
    ],
  },
  {
    number: 2,
    name: 'Sayaqul',
    arabicName: 'سَيَقُولُ',
    rangeLabel: 'Al-Baqarah 2:142 – 2:252',
    segments: [
      { surahNumber: 2, ayahRange: '142–252', isContinuation: true },
    ],
  },
  {
    number: 3,
    name: 'Tilka Ar-Rusul',
    arabicName: 'تِلْكَ الرُّسُلُ',
    rangeLabel: 'Al-Baqarah 2:253 – Ali \'Imran 3:92',
    segments: [
      { surahNumber: 2, ayahRange: '253–286', isContinuation: true },
      { surahNumber: 3, ayahRange: '1–92' },
    ],
  },
  {
    number: 4,
    name: 'Lan Tanalu',
    arabicName: 'لَنْ تَنَالُوا',
    rangeLabel: 'Ali \'Imran 3:93 – An-Nisa 4:23',
    segments: [
      { surahNumber: 3, ayahRange: '93–200', isContinuation: true },
      { surahNumber: 4, ayahRange: '1–23' },
    ],
  },
  {
    number: 5,
    name: 'Wal-Muhsanat',
    arabicName: 'وَالْمُحْصَنَاتُ',
    rangeLabel: 'An-Nisa 4:24 – 4:147',
    segments: [
      { surahNumber: 4, ayahRange: '24–147', isContinuation: true },
    ],
  },
  {
    number: 6,
    name: 'La Yuhibbullah',
    arabicName: 'لَا يُحِبُّ اللَّهُ',
    rangeLabel: 'An-Nisa 4:148 – Al-Ma\'idah 5:81',
    segments: [
      { surahNumber: 4, ayahRange: '148–176', isContinuation: true },
      { surahNumber: 5, ayahRange: '1–81' },
    ],
  },
  {
    number: 7,
    name: 'Wa Idha Sami\'u',
    arabicName: 'وَإِذَا سَمِعُوا',
    rangeLabel: 'Al-Ma\'idah 5:82 – Al-An\'am 6:110',
    segments: [
      { surahNumber: 5, ayahRange: '82–120', isContinuation: true },
      { surahNumber: 6, ayahRange: '1–110' },
    ],
  },
  {
    number: 8,
    name: 'Wa Law Annana',
    arabicName: 'وَلَوْ أَنَّنَا',
    rangeLabel: 'Al-An\'am 6:111 – Al-A\'raf 7:87',
    segments: [
      { surahNumber: 6, ayahRange: '111–165', isContinuation: true },
      { surahNumber: 7, ayahRange: '1–87' },
    ],
  },
  {
    number: 9,
    name: 'Qala Al-Mala\'',
    arabicName: 'قَالَ الْمَلَأُ',
    rangeLabel: 'Al-A\'raf 7:88 – Al-Anfal 8:40',
    segments: [
      { surahNumber: 7, ayahRange: '88–206', isContinuation: true },
      { surahNumber: 8, ayahRange: '1–40' },
    ],
  },
  {
    number: 10,
    name: 'Wa\'lamu',
    arabicName: 'وَاعْلَمُوا',
    rangeLabel: 'Al-Anfal 8:41 – At-Tawbah 9:92',
    segments: [
      { surahNumber: 8, ayahRange: '41–75', isContinuation: true },
      { surahNumber: 9, ayahRange: '1–92' },
    ],
  },
  {
    number: 11,
    name: 'Ya\'tadhirun',
    arabicName: 'يَعْتَذِرُونَ',
    rangeLabel: 'At-Tawbah 9:93 – Hud 11:5',
    segments: [
      { surahNumber: 9, ayahRange: '93–129', isContinuation: true },
      fullRange(10, 109),
      { surahNumber: 11, ayahRange: '1–5' },
    ],
  },
  {
    number: 12,
    name: 'Wa Ma Min Dabbah',
    arabicName: 'وَمَا مِنْ دَابَّةٍ',
    rangeLabel: 'Hud 11:6 – Yusuf 12:52',
    segments: [
      { surahNumber: 11, ayahRange: '6–123', isContinuation: true },
      { surahNumber: 12, ayahRange: '1–52' },
    ],
  },
  {
    number: 13,
    name: 'Wa Ma Ubarri\'',
    arabicName: 'وَمَا أُبَرِّئُ',
    rangeLabel: 'Yusuf 12:53 – Ibrahim 14:52',
    segments: [
      { surahNumber: 12, ayahRange: '53–111', isContinuation: true },
      fullRange(13, 43),
      fullRange(14, 52),
    ],
  },
  {
    number: 14,
    name: 'Rubama',
    arabicName: 'رُبَمَا',
    rangeLabel: 'Al-Hijr 15:1 – An-Nahl 16:128',
    segments: [
      fullRange(15, 99),
      fullRange(16, 128),
    ],
  },
  {
    number: 15,
    name: 'Subhana Alladhi',
    arabicName: 'سُبْحَانَ الَّذِي',
    rangeLabel: 'Al-Isra 17:1 – Al-Kahf 18:74',
    segments: [
      fullRange(17, 111),
      { surahNumber: 18, ayahRange: '1–74' },
    ],
  },
  {
    number: 16,
    name: 'Qala Alam',
    arabicName: 'قَالَ أَلَمْ',
    rangeLabel: 'Al-Kahf 18:75 – Taha 20:135',
    segments: [
      { surahNumber: 18, ayahRange: '75–110', isContinuation: true },
      fullRange(19, 98),
      fullRange(20, 135),
    ],
  },
  {
    number: 17,
    name: 'Iqtaraba',
    arabicName: 'اقْتَرَبَ',
    rangeLabel: 'Al-Anbya 21:1 – Al-Hajj 22:78',
    segments: [
      fullRange(21, 112),
      fullRange(22, 78),
    ],
  },
  {
    number: 18,
    name: 'Qad Aflaha',
    arabicName: 'قَدْ أَفْلَحَ',
    rangeLabel: 'Al-Mu\'minun 23:1 – Al-Furqan 25:20',
    segments: [
      fullRange(23, 118),
      fullRange(24, 64),
      { surahNumber: 25, ayahRange: '1–20' },
    ],
  },
  {
    number: 19,
    name: 'Wa Qala Alladhina',
    arabicName: 'وَقَالَ الَّذِينَ',
    rangeLabel: 'Al-Furqan 25:21 – An-Naml 27:55',
    segments: [
      { surahNumber: 25, ayahRange: '21–77', isContinuation: true },
      fullRange(26, 227),
      { surahNumber: 27, ayahRange: '1–55' },
    ],
  },
  {
    number: 20,
    name: 'Amman Khalaqa',
    arabicName: 'أَمَّنْ خَلَقَ',
    rangeLabel: 'An-Naml 27:56 – Al-\'Ankabut 29:45',
    segments: [
      { surahNumber: 27, ayahRange: '56–93', isContinuation: true },
      fullRange(28, 88),
      { surahNumber: 29, ayahRange: '1–45' },
    ],
  },
  {
    number: 21,
    name: 'Utlu Ma Uhiya',
    arabicName: 'اتْلُ مَا أُوحِيَ',
    rangeLabel: 'Al-\'Ankabut 29:46 – Al-Ahzab 33:30',
    segments: [
      { surahNumber: 29, ayahRange: '46–69', isContinuation: true },
      fullRange(30, 60),
      fullRange(31, 34),
      fullRange(32, 30),
      { surahNumber: 33, ayahRange: '1–30' },
    ],
  },
  {
    number: 22,
    name: 'Wa Man Yaqnut',
    arabicName: 'وَمَنْ يَقْنُتْ',
    rangeLabel: 'Al-Ahzab 33:31 – Yaseen 36:27',
    segments: [
      { surahNumber: 33, ayahRange: '31–73', isContinuation: true },
      fullRange(34, 54),
      fullRange(35, 45),
      { surahNumber: 36, ayahRange: '1–27' },
    ],
  },
  {
    number: 23,
    name: 'Wa Ma Liya',
    arabicName: 'وَمَا لِيَ',
    rangeLabel: 'Yaseen 36:28 – Az-Zumar 39:31',
    segments: [
      { surahNumber: 36, ayahRange: '28–83', isContinuation: true },
      fullRange(37, 182),
      fullRange(38, 88),
      { surahNumber: 39, ayahRange: '1–31' },
    ],
  },
  {
    number: 24,
    name: 'Faman Azlam',
    arabicName: 'فَمَنْ أَظْلَمُ',
    rangeLabel: 'Az-Zumar 39:32 – Fussilat 41:46',
    segments: [
      { surahNumber: 39, ayahRange: '32–75', isContinuation: true },
      fullRange(40, 85),
      { surahNumber: 41, ayahRange: '1–46' },
    ],
  },
  {
    number: 25,
    name: 'Ilayhi Yuraddu',
    arabicName: 'إِلَيْهِ يُرَدُّ',
    rangeLabel: 'Fussilat 41:47 – Al-Jathiyah 45:37',
    segments: [
      { surahNumber: 41, ayahRange: '47–54', isContinuation: true },
      fullRange(42, 53),
      fullRange(43, 89),
      fullRange(44, 59),
      fullRange(45, 37),
    ],
  },
  {
    number: 26,
    name: 'Ha Mim',
    arabicName: 'حم',
    rangeLabel: 'Al-Ahqaf 46:1 – Adh-Dhariyat 51:30',
    segments: [
      fullRange(46, 35),
      fullRange(47, 38),
      fullRange(48, 29),
      fullRange(49, 18),
      fullRange(50, 45),
      { surahNumber: 51, ayahRange: '1–30' },
    ],
  },
  {
    number: 27,
    name: 'Qala Fama Khatbukum',
    arabicName: 'قَالَ فَمَا خَطْبُكُمْ',
    rangeLabel: 'Adh-Dhariyat 51:31 – Al-Hadid 57:29',
    segments: [
      { surahNumber: 51, ayahRange: '31–60', isContinuation: true },
      fullRange(52, 49),
      fullRange(53, 62),
      fullRange(54, 55),
      fullRange(55, 78),
      fullRange(56, 96),
      fullRange(57, 29),
    ],
  },
  {
    number: 28,
    name: 'Qad Sami\'a Allah',
    arabicName: 'قَدْ سَمِعَ اللَّهُ',
    rangeLabel: 'Al-Mujadila 58:1 – At-Tahrim 66:12',
    segments: [
      fullRange(58, 22),
      fullRange(59, 24),
      fullRange(60, 13),
      fullRange(61, 14),
      fullRange(62, 11),
      fullRange(63, 11),
      fullRange(64, 18),
      fullRange(65, 12),
      fullRange(66, 12),
    ],
  },
  {
    number: 29,
    name: 'Tabaraka Alladhi',
    arabicName: 'تَبَارَكَ الَّذِي',
    rangeLabel: 'Al-Mulk 67:1 – Al-Mursalat 77:50',
    segments: [
      fullRange(67, 30),
      fullRange(68, 52),
      fullRange(69, 52),
      fullRange(70, 44),
      fullRange(71, 28),
      fullRange(72, 28),
      fullRange(73, 20),
      fullRange(74, 56),
      fullRange(75, 40),
      fullRange(76, 31),
      fullRange(77, 50),
    ],
  },
  {
    number: 30,
    name: 'Amma',
    arabicName: 'عَمَّ',
    rangeLabel: 'An-Naba 78:1 – An-Nas 114:6',
    segments: [
      fullRange(78, 40),
      fullRange(79, 46),
      fullRange(80, 42),
      fullRange(81, 29),
      fullRange(82, 19),
      fullRange(83, 36),
      fullRange(84, 25),
      fullRange(85, 22),
      fullRange(86, 17),
      fullRange(87, 19),
      fullRange(88, 26),
      fullRange(89, 30),
      fullRange(90, 20),
      fullRange(91, 15),
      fullRange(92, 21),
      fullRange(93, 11),
      fullRange(94, 8),
      fullRange(95, 8),
      fullRange(96, 19),
      fullRange(97, 5),
      fullRange(98, 8),
      fullRange(99, 8),
      fullRange(100, 11),
      fullRange(101, 11),
      fullRange(102, 8),
      fullRange(103, 3),
      fullRange(104, 9),
      fullRange(105, 5),
      fullRange(106, 4),
      fullRange(107, 7),
      fullRange(108, 3),
      fullRange(109, 6),
      fullRange(110, 3),
      fullRange(111, 5),
      fullRange(112, 4),
      fullRange(113, 5),
      fullRange(114, 6),
    ],
  },
];
