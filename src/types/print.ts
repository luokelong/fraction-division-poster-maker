export type PaperSize = 'letter' | 'a4';

export interface PaperConfig {
  id: PaperSize;
  shortLabel: string;
  label: string;
  widthPt: number;
  heightPt: number;
  marginPt: number;
}

export type ThemeId =
  | 'ink-saver'
  | 'classroom-rainbow'
  | 'warm-boho'
  | 'classic-navy';

export interface ThemeOption {
  id: ThemeId;
  name: string;
  description: string;
  isPro: boolean;
  swatchClasses: [string, string, string];
}

export type PosterId =
  | 'converting'
  | 'fdp'
  | 'operations'
  | 'rules'
  | 'comparing'
  | 'wall'
  | 'simplifying'
  | 'types';

export type GradePresetId = 'grades-3-4' | 'grades-4-5' | 'grades-5-6';

export type WallDepth = 8 | 10 | 12;

export interface PosterFormState extends Record<string, unknown> {
  classroomLabel: string;
  gradePreset: GradePresetId;
  showDivisionNotes: boolean;
  selectedPosters: PosterId[];
  simplifyNumerator: number;
  simplifyDenominator: number;
  divNumA: number;
  divDenA: number;
  divNumB: number;
  divDenB: number;
  wallMaxDenominator: WallDepth;
  paperSize: PaperSize;
  themeId: ThemeId;
}

export type HostTier = 'free' | 'pro';

export interface HostContext {
  tier: HostTier;
  remainingQuota: number;
}

export interface ExportMeta {
  pageSize: PaperSize;
  widthPt: number;
  heightPt: number;
  filename: string;
  isProTheme: boolean;
  requestId?: string;
}

export interface ExportPayload extends ExportMeta {
  requestId: string;
  svgs: string[];
}

export type ExportMode = 'ios' | 'android' | 'iframe' | 'standalone';

export interface ExportResult {
  mode: ExportMode;
  requestId: string;
  pageCount: number;
  totalBytes: number;
  payload: ExportPayload;
}

export type ExportCompleteStatus = 'success' | 'error' | 'cancelled';

export interface ExportCompleteEvent {
  requestId?: string;
  status: ExportCompleteStatus;
  message?: string;
}

export interface ToastNotice {
  id: number;
  title: string;
  detail: string;
  tone: 'success' | 'info' | 'error';
}
