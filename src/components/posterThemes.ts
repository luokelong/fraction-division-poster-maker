import type { ThemeId, ThemeOption } from '../types/print';

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'ink-saver',
    name: 'Ink Saver',
    description: 'High-contrast monochrome for everyday printing',
    isPro: false,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#111111]', 'bg-[#D1D5DB]'],
  },
  {
    id: 'classroom-rainbow',
    name: 'Classroom Rainbow',
    description: 'Vibrant color-coded bands inspired by wall charts',
    isPro: true,
    swatchClasses: ['bg-[#3B5BDB]', 'bg-[#2B9348]', 'bg-[#E8590C]'],
  },
  {
    id: 'warm-boho',
    name: 'Warm Boho',
    description: 'Soft sand paper with terracotta, sage & ochre tones',
    isPro: true,
    swatchClasses: ['bg-[#FAF5EE]', 'bg-[#C66B4E]', 'bg-[#6D8B74]'],
  },
  {
    id: 'classic-navy',
    name: 'Classic Navy',
    description: 'Academic navy & muted gold with classic serif headings',
    isPro: true,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#1B365D]', 'bg-[#A6864B]'],
  },
];

export interface BandColor {
  solid: string;
  tint: string;
  border: string;
  onSolid: string;
  accentText: string;
}

export interface PosterThemePalette {
  id: ThemeId;
  pageFill: string;
  frameStroke: string;
  frameWidth: number;
  innerFrameStroke: string | null;
  inkPrimary: string;
  inkSecondary: string;
  inkMuted: string;
  pieEmptyFill: string;
  pieStroke: string;
  surfaceNeutral: string;
  surfaceStroke: string;
  titleFont: string;
  bodyFont: string;
  monoFont: string;
  isInkSaver: boolean;
  // Ordered semantic palette for up to 12 fraction wall rows and 7 poster bands:
  // 0: blue/cobalt, 1: emerald/teal, 2: lime/sage, 3: amber/gold, 4: orange/terracotta, 5: rose/crimson, 6: plum/berry
  bands: [
    BandColor,
    BandColor,
    BandColor,
    BandColor,
    BandColor,
    BandColor,
    BandColor,
  ];
  wallColors: string[];
}

export const POSTER_THEMES: Record<ThemeId, PosterThemePalette> = {
  'ink-saver': {
    id: 'ink-saver',
    pageFill: '#FFFFFF',
    frameStroke: '#111111',
    frameWidth: 1,
    innerFrameStroke: null,
    inkPrimary: '#111111',
    inkSecondary: '#333333',
    inkMuted: '#595959',
    pieEmptyFill: '#FFFFFF',
    pieStroke: '#111111',
    surfaceNeutral: '#F5F5F5',
    surfaceStroke: '#BFBFBF',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    monoFont: '"Courier", monospace',
    isInkSaver: true,
    bands: [
      { solid: '#222222', tint: '#F5F5F5', border: '#999999', onSolid: '#FFFFFF', accentText: '#111111' },
      { solid: '#3A3A3A', tint: '#FAFAFA', border: '#A3A3A3', onSolid: '#FFFFFF', accentText: '#111111' },
      { solid: '#4D4D4D', tint: '#F5F5F5', border: '#999999', onSolid: '#FFFFFF', accentText: '#111111' },
      { solid: '#2E2E2E', tint: '#FAFAFA', border: '#A3A3A3', onSolid: '#FFFFFF', accentText: '#111111' },
      { solid: '#404040', tint: '#F5F5F5', border: '#999999', onSolid: '#FFFFFF', accentText: '#111111' },
      { solid: '#1F1F1F', tint: '#FAFAFA', border: '#A3A3A3', onSolid: '#FFFFFF', accentText: '#111111' },
      { solid: '#333333', tint: '#F5F5F5', border: '#999999', onSolid: '#FFFFFF', accentText: '#111111' },
    ],
    wallColors: [
      '#222222',
      '#3B3B3B',
      '#525252',
      '#666666',
      '#474747',
      '#2F2F2F',
      '#5A5A5A',
      '#383838',
      '#4F4F4F',
      '#262626',
      '#616161',
      '#333333',
    ],
  },
  'classroom-rainbow': {
    id: 'classroom-rainbow',
    pageFill: '#FFFFFF',
    frameStroke: '#CBD5E1',
    frameWidth: 1,
    innerFrameStroke: null,
    inkPrimary: '#1E293B',
    inkSecondary: '#334155',
    inkMuted: '#64748B',
    pieEmptyFill: '#FFFFFF',
    pieStroke: '#334155',
    surfaceNeutral: '#F8FAFC',
    surfaceStroke: '#CBD5E1',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    monoFont: '"Courier", monospace',
    isInkSaver: false,
    bands: [
      { solid: '#3B5BDB', tint: '#EEF2FF', border: '#BAC8FF', onSolid: '#FFFFFF', accentText: '#2B44B3' },
      { solid: '#1B8A6B', tint: '#EBFBF5', border: '#A6E3CE', onSolid: '#FFFFFF', accentText: '#136B52' },
      { solid: '#7CB518', tint: '#F4FCE3', border: '#CBE896', onSolid: '#FFFFFF', accentText: '#4D750B' },
      { solid: '#F2A900', tint: '#FFF8E1', border: '#FBE08D', onSolid: '#FFFFFF', accentText: '#9E6B00' },
      { solid: '#E86A24', tint: '#FFF2EA', border: '#FAC7A7', onSolid: '#FFFFFF', accentText: '#B54B11' },
      { solid: '#D63B6B', tint: '#FFF0F5', border: '#F5B5CA', onSolid: '#FFFFFF', accentText: '#A8234D' },
      { solid: '#8E3B7B', tint: '#FBF0F9', border: '#E0B5D6', onSolid: '#FFFFFF', accentText: '#6E285E' },
    ],
    wallColors: [
      '#3B5BDB',
      '#1F6F8B',
      '#1B8A6B',
      '#3CA374',
      '#82B728',
      '#EAB308',
      '#EB7B2D',
      '#DC3545',
      '#B52B65',
      '#7E2E74',
      '#5B3E96',
      '#3B5BDB',
    ],
  },
  'warm-boho': {
    id: 'warm-boho',
    pageFill: '#FAF5EE',
    frameStroke: '#C66B4E',
    frameWidth: 1.25,
    innerFrameStroke: null,
    inkPrimary: '#3A2B24',
    inkSecondary: '#5C463B',
    inkMuted: '#7F685C',
    pieEmptyFill: '#FFFDF9',
    pieStroke: '#6B5347',
    surfaceNeutral: '#F4EBE0',
    surfaceStroke: '#DFCFC0',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    monoFont: '"Courier", monospace',
    isInkSaver: false,
    bands: [
      { solid: '#527382', tint: '#EDF2F4', border: '#C4D3DA', onSolid: '#FAF5EE', accentText: '#3A5663' },
      { solid: '#6D8B74', tint: '#EFF4F0', border: '#C6D7C9', onSolid: '#FAF5EE', accentText: '#496350' },
      { solid: '#9A9B5B', tint: '#F5F5EA', border: '#D9D9B8', onSolid: '#FAF5EE', accentText: '#686939' },
      { solid: '#D19A45', tint: '#FBF4E6', border: '#EBD3AA', onSolid: '#FAF5EE', accentText: '#926720' },
      { solid: '#C66B4E', tint: '#F9EEE9', border: '#E6C2B5', onSolid: '#FAF5EE', accentText: '#964930' },
      { solid: '#B0656E', tint: '#F7ECEE', border: '#DFBCC1', onSolid: '#FAF5EE', accentText: '#85434B' },
      { solid: '#7E5E6E', tint: '#F3EDF0', border: '#D2C0C9', onSolid: '#FAF5EE', accentText: '#5E4250' },
    ],
    wallColors: [
      '#527382',
      '#6D8B74',
      '#8C9B68',
      '#B59F52',
      '#D19A45',
      '#CC7E4E',
      '#C66B4E',
      '#B0656E',
      '#946072',
      '#7E5E6E',
      '#686B7D',
      '#527382',
    ],
  },
  'classic-navy': {
    id: 'classic-navy',
    pageFill: '#FFFFFF',
    frameStroke: '#1B365D',
    frameWidth: 1.4,
    innerFrameStroke: '#A6864B',
    inkPrimary: '#1B365D',
    inkSecondary: '#354D70',
    inkMuted: '#5C708D',
    pieEmptyFill: '#FFFFFF',
    pieStroke: '#1B365D',
    surfaceNeutral: '#F4F6FA',
    surfaceStroke: '#CBD6E6',
    titleFont: '"Times", Georgia, serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    monoFont: '"Courier", monospace',
    isInkSaver: false,
    bands: [
      { solid: '#1B365D', tint: '#EFF3F9', border: '#BFCDE0', onSolid: '#FFFFFF', accentText: '#1B365D' },
      { solid: '#2B547E', tint: '#EFF5FA', border: '#C1D5E6', onSolid: '#FFFFFF', accentText: '#1F4266' },
      { solid: '#3E6B6B', tint: '#EFF6F6', border: '#BFD6D6', onSolid: '#FFFFFF', accentText: '#2B5252' },
      { solid: '#A6864B', tint: '#FAF6EE', border: '#E4D4B4', onSolid: '#FFFFFF', accentText: '#7D6231' },
      { solid: '#7D4E57', tint: '#F8F1F2', border: '#DEC5CA', onSolid: '#FFFFFF', accentText: '#613840' },
      { solid: '#475569', tint: '#F1F5F9', border: '#CBD5E1', onSolid: '#FFFFFF', accentText: '#334155' },
      { solid: '#3A4A73', tint: '#F0F2F8', border: '#C4CCE0', onSolid: '#FFFFFF', accentText: '#2A385C' },
    ],
    wallColors: [
      '#1B365D',
      '#244673',
      '#2E5782',
      '#396782',
      '#3E6B6B',
      '#6E7F5B',
      '#A6864B',
      '#996C4A',
      '#7D4E57',
      '#5C4B6E',
      '#475569',
      '#1B365D',
    ],
  },
};
