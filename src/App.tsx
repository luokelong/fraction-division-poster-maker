import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Download, Loader2, Lock } from 'lucide-react';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import { PosterCanvas } from './components/PosterCanvas';
import { THEME_OPTIONS } from './components/posterThemes';
import type {
  GradePresetId,
  HostContext,
  HostTier,
  PaperSize,
  PosterFormState,
  PosterId,
  ThemeId,
  ToastNotice,
  WallDepth,
} from './types/print';
import {
  ALL_POSTER_IDS,
  DIVISION_CORE_POSTER_IDS,
  GRADE_PRESETS,
  POSTER_DEFINITIONS,
  clampInt,
  computeFractionDivision,
  reduceFraction,
} from './utils/mathHelpers';
import {
  DEFAULT_HOST_CONTEXT,
  EXPORT_FALLBACK_TIMEOUT_MS,
  PAPER_CONFIGS,
  createExportRequestId,
  exportSvgStream,
  formatBytes,
  hasReceivedHostInit,
  isStandaloneWindow,
  subscribeExportComplete,
  subscribeHostInit,
} from './utils/printBridge';
import { buildStorageKey, usePersistedFormState } from './utils/formStorage';

const TOOL_SLUG = 'fraction-division-poster-maker';
const FORM_STORAGE_KEY = buildStorageKey(TOOL_SLUG, 1);

const DEFAULT_FORM_STATE: PosterFormState = {
  classroomLabel: GRADE_PRESETS['grades-4-5'].classroomLabel,
  gradePreset: 'grades-4-5',
  showDivisionNotes: true,
  selectedPosters: [...ALL_POSTER_IDS],
  simplifyNumerator: GRADE_PRESETS['grades-4-5'].simplifyNumerator,
  simplifyDenominator: GRADE_PRESETS['grades-4-5'].simplifyDenominator,
  divNumA: GRADE_PRESETS['grades-4-5'].divNumA,
  divDenA: GRADE_PRESETS['grades-4-5'].divDenA,
  divNumB: GRADE_PRESETS['grades-4-5'].divNumB,
  divDenB: GRADE_PRESETS['grades-4-5'].divDenB,
  wallMaxDenominator: GRADE_PRESETS['grades-4-5'].wallMaxDenominator,
  paperSize: 'letter',
  themeId: 'ink-saver',
};

const VALID_THEME_IDS = new Set<ThemeId>(THEME_OPTIONS.map((option) => option.id));
const VALID_POSTER_IDS = new Set<PosterId>(ALL_POSTER_IDS);
const VALID_PRESETS = new Set<GradePresetId>(['grades-3-4', 'grades-4-5', 'grades-5-6']);

function sanitizeFormState(
  raw: Record<string, unknown>,
  defaults: PosterFormState
): PosterFormState {
  const classroomLabel =
    typeof raw.classroomLabel === 'string'
      ? raw.classroomLabel.slice(0, 64)
      : defaults.classroomLabel;

  const gradePreset: GradePresetId =
    typeof raw.gradePreset === 'string' && VALID_PRESETS.has(raw.gradePreset as GradePresetId)
      ? (raw.gradePreset as GradePresetId)
      : defaults.gradePreset;

  const showDivisionNotes =
    typeof raw.showDivisionNotes === 'boolean'
      ? raw.showDivisionNotes
      : defaults.showDivisionNotes;

  let selectedPosters = defaults.selectedPosters;
  if (Array.isArray(raw.selectedPosters)) {
    const validSet = new Set<PosterId>();
    for (const item of raw.selectedPosters) {
      if (typeof item === 'string' && VALID_POSTER_IDS.has(item as PosterId)) {
        validSet.add(item as PosterId);
      }
    }
    const ordered = ALL_POSTER_IDS.filter((id) => validSet.has(id));
    if (ordered.length > 0) {
      selectedPosters = ordered;
    }
  }

  let simplifyNumerator = clampInt(raw.simplifyNumerator, 2, 48, defaults.simplifyNumerator);
  const simplifyDenominator = clampInt(
    raw.simplifyDenominator,
    4,
    60,
    defaults.simplifyDenominator
  );
  if (simplifyNumerator >= simplifyDenominator) {
    simplifyNumerator = Math.max(2, simplifyDenominator - 1);
  }

  const divNumA = clampInt(raw.divNumA, 1, 12, defaults.divNumA);
  const divDenA = clampInt(raw.divDenA, 2, 12, defaults.divDenA);
  const divNumB = clampInt(raw.divNumB, 1, 12, defaults.divNumB);
  const divDenB = clampInt(raw.divDenB, 2, 12, defaults.divDenB);

  const wallMaxDenominator: WallDepth =
    raw.wallMaxDenominator === 8 ||
    raw.wallMaxDenominator === 10 ||
    raw.wallMaxDenominator === 12
      ? raw.wallMaxDenominator
      : defaults.wallMaxDenominator;

  const paperSize: PaperSize =
    raw.paperSize === 'letter' || raw.paperSize === 'a4'
      ? raw.paperSize
      : defaults.paperSize;

  const themeId: ThemeId =
    typeof raw.themeId === 'string' && VALID_THEME_IDS.has(raw.themeId as ThemeId)
      ? (raw.themeId as ThemeId)
      : defaults.themeId;

  return {
    classroomLabel,
    gradePreset,
    showDivisionNotes,
    selectedPosters,
    simplifyNumerator,
    simplifyDenominator,
    divNumA,
    divDenA,
    divNumB,
    divDenB,
    wallMaxDenominator,
    paperSize,
    themeId,
  };
}

function toSafeFilename(rawLabel: string): string {
  const slug = rawLabel
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `${slug || TOOL_SLUG}.pdf`;
}

export default function App() {
  const [formState, setFormState] = usePersistedFormState(
    FORM_STORAGE_KEY,
    DEFAULT_FORM_STATE,
    sanitizeFormState
  );

  const {
    classroomLabel,
    gradePreset,
    showDivisionNotes,
    selectedPosters,
    simplifyNumerator,
    simplifyDenominator,
    divNumA,
    divDenA,
    divNumB,
    divDenB,
    wallMaxDenominator,
    paperSize,
    themeId,
  } = formState;

  const pageCount = selectedPosters.length;

  const updateFormField = useCallback(
    <K extends keyof PosterFormState>(field: K, value: PosterFormState[K]) => {
      setFormState((prev) =>
        prev[field] === value ? prev : { ...prev, [field]: value }
      );
    },
    [setFormState]
  );

  const [hostContext, setHostContext] = useState<HostContext>(DEFAULT_HOST_CONTEXT);
  const showDevTierToggle = useMemo(
    () => import.meta.env.DEV && isStandaloneWindow(),
    []
  );
  const [devTierOverride, setDevTierOverride] = useState<HostTier | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const svgRefs = useRef<(SVGSVGElement | null)[]>([]);
  const toastTimerRef = useRef<number | null>(null);
  const isExportingRef = useRef(false);
  const activeExportRef = useRef<{
    requestId: string;
    filename: string;
    pageCount: number;
    paperLabel: string;
  } | null>(null);
  const exportTimerRef = useRef<number | null>(null);
  const exportRafRef = useRef<number | null>(null);
  const afterPrintCleanupRef = useRef<(() => void) | null>(null);

  const clearExportPending = useCallback(() => {
    if (exportTimerRef.current !== null) {
      window.clearTimeout(exportTimerRef.current);
      exportTimerRef.current = null;
    }
    if (exportRafRef.current !== null) {
      window.cancelAnimationFrame(exportRafRef.current);
      exportRafRef.current = null;
    }
    if (afterPrintCleanupRef.current) {
      afterPrintCleanupRef.current();
      afterPrintCleanupRef.current = null;
    }
  }, []);

  useEffect(() => {
    return subscribeHostInit((incoming) => {
      setHostContext(incoming);
    });
  }, []);

  useEffect(() => {
    svgRefs.current.length = pageCount;
  }, [pageCount]);

  useEffect(() => {
    return () => {
      clearExportPending();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [clearExportPending]);

  const showToast = useCallback((notice: Omit<ToastNotice, 'id'>) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), ...notice });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const finishExport = useCallback(
    (notice?: Omit<ToastNotice, 'id'>) => {
      clearExportPending();
      activeExportRef.current = null;
      isExportingRef.current = false;
      setIsExporting(false);
      if (notice) {
        showToast(notice);
      }
    },
    [clearExportPending, showToast]
  );

  useEffect(() => {
    return subscribeExportComplete((event) => {
      if (!isExportingRef.current) {
        return;
      }
      const active = activeExportRef.current;
      if (event.requestId && active?.requestId && event.requestId !== active.requestId) {
        return;
      }

      if (event.status === 'error') {
        finishExport({
          tone: 'error',
          title: 'PDF export failed',
          detail:
            event.message ?? 'Unable to generate your vector PDF. Please try again.',
        });
        return;
      }

      if (event.status === 'cancelled') {
        finishExport(
          event.message
            ? {
                tone: 'info',
                title: 'Export cancelled',
                detail: event.message,
              }
            : undefined
        );
        return;
      }

      const pageWord = active?.pageCount === 1 ? 'poster' : 'posters';
      finishExport({
        tone: 'success',
        title: 'Vector PDF downloaded',
        detail:
          event.message ??
          (active
            ? `${active.filename} · ${active.pageCount} ${pageWord} · ${active.paperLabel}`
            : 'Your vector PDF is ready.'),
      });
    });
  }, [finishExport]);

  const handleRegisterSvg = useCallback((pageIndex: number, el: SVGSVGElement | null) => {
    svgRefs.current[pageIndex] = el;
  }, []);

  const handleReset = useCallback(() => {
    setFormState(DEFAULT_FORM_STATE);
    showToast({
      tone: 'info',
      title: 'Workspace reset',
      detail: 'Restored all 8 posters, Grades 4–5 examples, US Letter size, and Ink Saver theme.',
    });
  }, [setFormState, showToast]);

  const handleSelectGradePreset = useCallback(
    (presetId: GradePresetId) => {
      const preset = GRADE_PRESETS[presetId];
      setFormState((prev) => ({
        ...prev,
        gradePreset: presetId,
        classroomLabel: preset.classroomLabel,
        simplifyNumerator: preset.simplifyNumerator,
        simplifyDenominator: preset.simplifyDenominator,
        divNumA: preset.divNumA,
        divDenA: preset.divDenA,
        divNumB: preset.divNumB,
        divDenB: preset.divDenB,
        wallMaxDenominator: preset.wallMaxDenominator,
      }));
    },
    [setFormState]
  );

  const handleTogglePoster = useCallback(
    (posterId: PosterId) => {
      setFormState((prev) => {
        const exists = prev.selectedPosters.includes(posterId);
        if (exists) {
          if (prev.selectedPosters.length <= 1) {
            showToast({
              tone: 'info',
              title: 'At least one poster required',
              detail: 'Keep at least 1 poster selected to preview and export.',
            });
            return prev;
          }
          return {
            ...prev,
            selectedPosters: prev.selectedPosters.filter((id) => id !== posterId),
          };
        }
        const nextSet = new Set<PosterId>([...prev.selectedPosters, posterId]);
        return {
          ...prev,
          selectedPosters: ALL_POSTER_IDS.filter((id) => nextSet.has(id)),
        };
      });
    },
    [setFormState, showToast]
  );

  const handleSelectAllPosters = useCallback(() => {
    updateFormField('selectedPosters', [...ALL_POSTER_IDS]);
  }, [updateFormField]);

  const handleSelectDivisionCore = useCallback(() => {
    updateFormField('selectedPosters', [...DIVISION_CORE_POSTER_IDS]);
  }, [updateFormField]);

  const handleSimplifyNumeratorChange = useCallback(
    (rawVal: string) => {
      const parsed = Number.parseInt(rawVal, 10);
      if (Number.isNaN(parsed)) return;
      setFormState((prev) => {
        const safeNum = clampInt(parsed, 2, 48, prev.simplifyNumerator);
        const safeDen =
          safeNum >= prev.simplifyDenominator
            ? Math.min(60, safeNum + 2)
            : prev.simplifyDenominator;
        return {
          ...prev,
          simplifyNumerator: Math.min(safeNum, safeDen - 1),
          simplifyDenominator: safeDen,
        };
      });
    },
    [setFormState]
  );

  const handleSimplifyDenominatorChange = useCallback(
    (rawVal: string) => {
      const parsed = Number.parseInt(rawVal, 10);
      if (Number.isNaN(parsed)) return;
      setFormState((prev) => {
        const safeDen = clampInt(parsed, 4, 60, prev.simplifyDenominator);
        const safeNum =
          prev.simplifyNumerator >= safeDen
            ? Math.max(2, safeDen - 1)
            : prev.simplifyNumerator;
        return {
          ...prev,
          simplifyNumerator: safeNum,
          simplifyDenominator: safeDen,
        };
      });
    },
    [setFormState]
  );

  const paper = PAPER_CONFIGS[paperSize];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const effectiveTier: HostTier =
    showDevTierToggle && devTierOverride !== null ? devTierOverride : hostContext.tier;
  const showProLock = activeTheme.isPro && effectiveTier === 'free';

  const liveSimplifySummary = useMemo(() => {
    const reduced = reduceFraction(simplifyNumerator, simplifyDenominator);
    return reduced.gcf > 1
      ? `GCF = ${reduced.gcf} · ${simplifyNumerator}/${simplifyDenominator} = ${reduced.numerator}/${reduced.denominator}`
      : `GCF = 1 · ${simplifyNumerator}/${simplifyDenominator} is already in simplest form`;
  }, [simplifyNumerator, simplifyDenominator]);

  const liveDivisionSummary = useMemo(() => {
    const calc = computeFractionDivision(divNumA, divDenA, divNumB, divDenB);
    return `${calc.numA}/${calc.denA} × ${calc.flipNum}/${calc.flipDen} = ${calc.reducedNum}/${calc.reducedDen}`;
  }, [divNumA, divDenA, divNumB, divDenB]);

  const handleExport = () => {
    if (isExportingRef.current) {
      return;
    }

    const requestId = createExportRequestId();
    const filename = toSafeFilename(classroomLabel);
    const activePaper = paper;
    const isProTheme = activeTheme.isPro;

    isExportingRef.current = true;
    setIsExporting(true);
    activeExportRef.current = {
      requestId,
      filename,
      pageCount,
      paperLabel: activePaper.shortLabel,
    };

    exportRafRef.current = window.requestAnimationFrame(() => {
      exportRafRef.current = window.requestAnimationFrame(() => {
        exportRafRef.current = null;
        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        let result;
        try {
          const activeRefs = svgRefs.current.slice(0, pageCount);
          result = exportSvgStream(activeRefs, {
            pageSize: activePaper.id,
            widthPt: activePaper.widthPt,
            heightPt: activePaper.heightPt,
            filename,
            isProTheme,
            requestId,
          });
        } catch {
          finishExport({
            tone: 'error',
            title: 'PDF export failed',
            detail: 'Unable to serialize vector posters for export. Please try again.',
          });
          return;
        }

        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        if (result.pageCount === 0) {
          finishExport({
            tone: 'error',
            title: 'No printable posters found',
            detail: 'Unable to serialize SVG stream from the preview stage.',
          });
          return;
        }

        const sizeLabel = formatBytes(result.totalBytes);
        const proFlag = isProTheme ? 'Pro theme' : 'Free theme';
        const pageWord = result.pageCount === 1 ? 'poster' : 'posters';

        const shouldUseDevPdfDownload =
          import.meta.env.DEV &&
          (result.mode === 'standalone' ||
            (result.mode === 'iframe' && !hasReceivedHostInit()));

        if (import.meta.env.DEV && shouldUseDevPdfDownload) {
          void (async () => {
            try {
              const { exportDevVectorPdf } = await import('./utils/devPdfExport');
              const pdfResult = await exportDevVectorPdf(result.payload);
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'success',
                title: 'Vector PDF downloaded',
                detail: `${pdfResult.filename} · ${pdfResult.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${formatBytes(pdfResult.pdfBytes)}`,
              });
            } catch {
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'error',
                title: 'PDF export failed',
                detail: 'Unable to compile your vector PDF in dev mode. Please try again.',
              });
            }
          })();
          return;
        }

        if (result.mode === 'standalone') {
          const completeStandalone = () => {
            finishExport({
              tone: 'success',
              title: 'Vector SVG stream generated',
              detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${proFlag} · ${sizeLabel}`,
            });
          };

          const handleAfterPrint = () => {
            completeStandalone();
          };
          window.addEventListener('afterprint', handleAfterPrint, { once: true });
          afterPrintCleanupRef.current = () => {
            window.removeEventListener('afterprint', handleAfterPrint);
          };

          if (typeof window.print === 'function') {
            window.print();
          }

          exportTimerRef.current = window.setTimeout(() => {
            completeStandalone();
          }, 500);
          return;
        }

        const bridgeTitle =
          result.mode === 'iframe'
            ? 'Sent to PrintReady host'
            : result.mode === 'android'
              ? 'Sent to Android print bridge'
              : 'Sent to iOS print bridge';

        exportTimerRef.current = window.setTimeout(() => {
          finishExport({
            tone: 'info',
            title: bridgeTitle,
            detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${sizeLabel}`,
          });
        }, EXPORT_FALLBACK_TIMEOUT_MS);
      });
    });
  };

  const headerActions = (
    <>
      <span className="text-xs font-medium text-slate-500 sm:hidden">Paper Size</span>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {showDevTierToggle ? (
          <div
            role="group"
            aria-label="Simulate host tier"
            className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
          >
            {(['free', 'pro'] as const).map((tierValue) => {
              const active = effectiveTier === tierValue;
              return (
                <button
                  key={tierValue}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDevTierOverride(tierValue)}
                  className={`min-h-[28px] sm:min-h-[30px] px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tierValue}
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Paper Size Selector */}
        <div
          role="group"
          aria-label="Paper size"
          className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
        >
          {(['letter', 'a4'] as PaperSize[]).map((sizeKey) => {
            const cfg = PAPER_CONFIGS[sizeKey];
            const isSelected = paperSize === sizeKey;
            return (
              <button
                key={sizeKey}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateFormField('paperSize', sizeKey)}
                className={`min-h-[28px] sm:min-h-[30px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cfg.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  const primaryAction = (
    <button
      type="button"
      onClick={handleExport}
      disabled={isExporting}
      aria-busy={isExporting}
      className="w-full lg:w-auto lg:min-w-[204px] min-h-[42px] lg:min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:bg-slate-950 disabled:bg-slate-900/75 disabled:text-white/90 disabled:hover:bg-slate-900/75 disabled:cursor-not-allowed shadow-xs transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
    >
      {isExporting ? (
        <Loader2 className="w-4 h-4 text-slate-200 shrink-0 animate-spin" aria-hidden="true" />
      ) : showProLock ? (
        <Lock className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
      ) : (
        <Download className="w-4 h-4 text-slate-200 shrink-0" aria-hidden="true" />
      )}
      <span className="truncate">
        {isExporting ? 'Generating PDF...' : 'Download Vector PDF'}
      </span>
    </button>
  );

  const controls = (
    <>
      {/* 1. Poster Set & Presets */}
      <section aria-labelledby="section-presets" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-presets" className="text-xs font-semibold text-slate-900">
            1. Poster Set &amp; Presets
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-medium text-slate-400 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
          >
            Reset
          </button>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="classroom-label" className="text-xs font-medium text-slate-700">
              Classroom / Footer Label
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {classroomLabel.length}/64
            </span>
          </div>
          <input
            id="classroom-label"
            type="text"
            value={classroomLabel}
            maxLength={64}
            onChange={(e) => updateFormField('classroomLabel', e.target.value)}
            placeholder="Grades 4–5 Math Reference · Fractions & Division"
            className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
          />
        </div>

        {/* Grade Level Presets */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">
            Grade Level Preset
          </span>
          <div
            role="group"
            aria-label="Grade level preset"
            className="grid grid-cols-3 gap-1 p-1 bg-slate-100 border border-slate-200/80 rounded-xl"
          >
            {(['grades-3-4', 'grades-4-5', 'grades-5-6'] as GradePresetId[]).map(
              (presetKey) => {
                const preset = GRADE_PRESETS[presetKey];
                const isSelected = gradePreset === presetKey;
                return (
                  <button
                    key={presetKey}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectGradePreset(presetKey)}
                    className={`min-h-[34px] px-2 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                      isSelected
                        ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {preset.shortLabel}
                  </button>
                );
              }
            )}
          </div>
        </div>

        {/* Division Callout Toggle */}
        <label className="flex items-start gap-2.5 pt-0.5 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={showDivisionNotes}
            onChange={(e) => updateFormField('showDivisionNotes', e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-slate-900 accent-slate-900 cursor-pointer"
          />
          <span className="text-xs text-slate-700 leading-snug">
            <span className="font-medium text-slate-900">Show division callouts</span>
            <span className="block text-[11px] text-slate-500 mt-0.5">
              Adds <span className="font-mono">a/b = a ÷ b</span>, Keep–Change–Flip tags, and unit division labels.
            </span>
          </span>
        </label>
      </section>

      <div className="border-t border-slate-100" />

      {/* 2. Posters Included (1–8 Pages) */}
      <section aria-labelledby="section-posters" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-posters" className="text-xs font-semibold text-slate-900">
            2. Posters Included{' '}
            <span className="font-normal text-slate-500 font-tabular">
              ({selectedPosters.length} of {POSTER_DEFINITIONS.length})
            </span>
          </h2>
          <div className="flex items-center gap-2 text-[11px]">
            <button
              type="button"
              onClick={handleSelectAllPosters}
              className="font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
            >
              All 8
            </button>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <button
              type="button"
              onClick={handleSelectDivisionCore}
              className="font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
            >
              Division 4
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          {POSTER_DEFINITIONS.map((poster) => {
            const checked = selectedPosters.includes(poster.id);
            return (
              <button
                key={poster.id}
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => handleTogglePoster(poster.id)}
                className={`w-full px-3 py-2 rounded-xl border text-left transition-colors flex items-center gap-2.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  checked
                    ? 'border-slate-900 bg-slate-50/90'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/40'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border transition-colors ${
                    checked
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-white border-slate-300 text-transparent'
                  }`}
                >
                  <Check className="w-3 h-3 stroke-[2.75]" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold text-slate-900 leading-tight truncate">
                    {poster.shortTitle}
                  </span>
                  <span className="block text-[11px] text-slate-500 leading-snug truncate mt-0.5">
                    {poster.summary}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 3. Custom Worked Examples */}
      <section aria-labelledby="section-examples" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-examples" className="text-xs font-semibold text-slate-900">
            3. Custom Worked Examples
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Auto-solved
          </span>
        </div>

        {/* Simplifying Fractions (GCF) Example */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-700">
              Simplifying Example (GCF Poster)
            </span>
          </div>
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            <div>
              <label htmlFor="simplify-num" className="sr-only">
                Simplifying numerator
              </label>
              <input
                id="simplify-num"
                type="number"
                min={2}
                max={48}
                value={simplifyNumerator}
                onChange={(e) => handleSimplifyNumeratorChange(e.target.value)}
                className="w-full min-h-[40px] px-3 py-1.5 text-center font-mono font-tabular text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
              />
            </div>
            <span className="text-sm font-bold text-slate-400 select-none">/</span>
            <div>
              <label htmlFor="simplify-den" className="sr-only">
                Simplifying denominator
              </label>
              <input
                id="simplify-den"
                type="number"
                min={4}
                max={60}
                value={simplifyDenominator}
                onChange={(e) => handleSimplifyDenominatorChange(e.target.value)}
                className="w-full min-h-[40px] px-3 py-1.5 text-center font-mono font-tabular text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
              />
            </div>
          </div>
          <p className="text-[11px] text-slate-500 font-mono font-tabular">
            {liveSimplifySummary}
          </p>
        </div>

        {/* Fraction Division Example */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">
            Division Example (Operations Poster)
          </span>
          <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] items-center gap-1.5">
            <input
              aria-label="First fraction numerator"
              type="number"
              min={1}
              max={12}
              value={divNumA}
              onChange={(e) =>
                updateFormField('divNumA', clampInt(e.target.value, 1, 12, divNumA))
              }
              className="w-full min-h-[38px] px-1.5 py-1.5 text-center font-mono font-tabular text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl focus:bg-white focus:border-slate-900 focus:outline-none"
            />
            <span className="text-xs font-bold text-slate-400 text-center">/</span>
            <input
              aria-label="First fraction denominator"
              type="number"
              min={2}
              max={12}
              value={divDenA}
              onChange={(e) =>
                updateFormField('divDenA', clampInt(e.target.value, 2, 12, divDenA))
              }
              className="w-full min-h-[38px] px-1.5 py-1.5 text-center font-mono font-tabular text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl focus:bg-white focus:border-slate-900 focus:outline-none"
            />
            <span className="text-sm font-bold text-slate-700 text-center px-0.5">÷</span>
            <input
              aria-label="Second fraction numerator"
              type="number"
              min={1}
              max={12}
              value={divNumB}
              onChange={(e) =>
                updateFormField('divNumB', clampInt(e.target.value, 1, 12, divNumB))
              }
              className="w-full min-h-[38px] px-1.5 py-1.5 text-center font-mono font-tabular text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl focus:bg-white focus:border-slate-900 focus:outline-none"
            />
            <span className="text-xs font-bold text-slate-400 text-center">/</span>
            <input
              aria-label="Second fraction denominator"
              type="number"
              min={2}
              max={12}
              value={divDenB}
              onChange={(e) =>
                updateFormField('divDenB', clampInt(e.target.value, 2, 12, divDenB))
              }
              className="w-full min-h-[38px] px-1.5 py-1.5 text-center font-mono font-tabular text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl focus:bg-white focus:border-slate-900 focus:outline-none"
            />
          </div>
          <p className="text-[11px] text-slate-500 font-mono font-tabular">
            {liveDivisionSummary}
          </p>
        </div>

        {/* Fraction Wall Depth */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">
            Fraction Wall Depth
          </span>
          <div
            role="group"
            aria-label="Fraction wall depth"
            className="grid grid-cols-3 gap-1 p-1 bg-slate-100 border border-slate-200/80 rounded-xl"
          >
            {([8, 10, 12] as WallDepth[]).map((depth) => {
              const active = wallMaxDenominator === depth;
              return (
                <button
                  key={depth}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateFormField('wallMaxDenominator', depth)}
                  className={`min-h-[34px] px-2 py-1 rounded-lg text-xs font-medium font-tabular whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {`Up to 1/${depth}`}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 4. Print Themes */}
      <section aria-labelledby="section-theme" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-theme" className="text-xs font-semibold text-slate-900">
            4. Print Themes
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Live preview
          </span>
        </div>

        <div role="radiogroup" aria-label="Print theme" className="space-y-2.5">
          {THEME_OPTIONS.map((option) => {
            const isSelected = themeId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateFormField('themeId', option.id)}
                className={`w-full p-3 rounded-xl border-2 text-left transition-colors flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                {/* Left Swatch Preview Tile */}
                <div
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <div className="flex items-center gap-1">
                    {option.swatchClasses.map((bgClass, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-5 rounded-xs border border-slate-900/10 block ${bgClass}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 whitespace-nowrap">
                      {option.name}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span
                      className={`text-[11px] font-medium whitespace-nowrap ${
                        option.isPro ? 'text-slate-700' : 'text-slate-500'
                      }`}
                    >
                      {option.isPro ? 'Pro' : 'Free'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );

  const proNotice = showProLock ? (
    <div className="bg-amber-50/90 border-b border-amber-200/90 px-4 sm:px-6 py-2 flex items-center gap-2 text-xs text-amber-950">
      <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
      <p className="leading-snug min-w-0">
        <span className="font-semibold">Pro Theme</span>
        <span aria-hidden="true" className="mx-1.5 text-amber-400">
          ·
        </span>
        <span>Free to preview, Pro required to download.</span>
      </p>
    </div>
  ) : undefined;

  const printGuide = (
    <section
      aria-labelledby="print-guide-heading"
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 text-xs text-slate-600"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
        <h2 id="print-guide-heading" className="text-sm font-semibold text-slate-900">
          Classroom Print &amp; Paper Guide
        </h2>
        <span className="text-[11px] text-slate-500 font-tabular">
          Recommended · 65–110 lb (176–298 gsm) cardstock for wall display
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 leading-relaxed">
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            1. Print at 100% / Actual Size
          </strong>
          Disable &ldquo;Fit to Page&rdquo; in your PDF viewer so fraction wall proportions,
          pie slices, and 36 pt safe margins stay exact.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            2. Laminate or Binder Insert
          </strong>
          Print Pro color themes on matte cardstock and laminate for bulletin boards, or use Ink
          Saver on standard paper for student math folders.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            3. Enlarge Crisp at Any Size
          </strong>
          Because every pie chart, bar, and equation is 100% vector SVG, you can scale PDFs up to
          11×17 or 18×24 classroom posters with zero blur.
        </div>
      </div>
    </section>
  );

  return (
    <WorkspaceLayout
      toolTitle="Fraction & Division Poster Maker"
      toolSubtitle="Customizable 8-poster classroom math pack"
      paper={paper}
      pageCount={pageCount}
      controls={controls}
      headerActions={headerActions}
      primaryAction={primaryAction}
      proNotice={proNotice}
      printGuide={printGuide}
      toast={toast}
      onDismissToast={dismissToast}
      renderPreview={(sheetWidthClass) => (
        <PosterCanvas
          form={formState}
          paper={paper}
          hostTier={effectiveTier}
          sheetWidthClass={sheetWidthClass}
          onRegisterSvg={handleRegisterSvg}
        />
      )}
    />
  );
}
