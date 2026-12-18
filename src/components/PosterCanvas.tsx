import React from 'react';
import type { HostTier, PaperConfig, PosterFormState } from '../types/print';
import { POSTER_DEFINITIONS, clampText } from '../utils/mathHelpers';
import { POSTER_THEMES, THEME_OPTIONS } from './posterThemes';
import { renderPosterContent } from './posters/PosterPages';
import { centerTextY } from './svgPrimitives';

export interface PosterCanvasProps {
  form: PosterFormState;
  paper: PaperConfig;
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

export function PosterCanvas({
  form,
  paper,
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onRegisterSvg,
}: PosterCanvasProps) {
  const palette = POSTER_THEMES[form.themeId];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === form.themeId) ?? THEME_OPTIONS[0];
  const showFreeWatermark = hostTier !== 'pro' && !activeTheme.isPro;

  const selectedDefs = POSTER_DEFINITIONS.filter((def) =>
    form.selectedPosters.includes(def.id)
  );
  const totalPages = selectedDefs.length;

  const { widthPt, heightPt, marginPt } = paper;
  const innerX = marginPt;
  const innerY = marginPt;
  const innerW = widthPt - marginPt * 2;
  const innerH = heightPt - marginPt * 2;
  const contentPad = 16;
  const contentX = innerX + contentPad;
  const contentW = innerW - contentPad * 2;
  const centerX = widthPt / 2;

  const footerY = innerY + innerH - 12;
  const headerTopY = innerY + 14;
  const titleCenterY = headerTopY + 18;
  const bodyTop = headerTopY + 46;
  const bodyBottom = footerY - 18;
  const bodyH = bodyBottom - bodyTop;

  const leftFooterLabel = clampText(
    form.classroomLabel || `${paper.shortLabel} · Fractions & Division`,
    44
  );

  const aspectClass =
    paper.id === 'a4' ? 'aspect-[595.28/841.89]' : 'aspect-[612/792]';

  return (
    <>
      {selectedDefs.map((posterDef, pageIndex) => {
        const pageNumber = pageIndex + 1;
        const titleFontSize = posterDef.title.length > 28 ? 19.5 : 22;

        return (
          <div
            key={`${paper.id}-${posterDef.id}`}
            className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
          >
            <svg
              ref={(el) => onRegisterSvg(pageIndex, el)}
              xmlns="http://www.w3.org/2000/svg"
              width={widthPt}
              height={heightPt}
              viewBox={`0 0 ${widthPt} ${heightPt}`}
              preserveAspectRatio="xMidYMid meet"
              className="w-full h-auto block"
              role="img"
              aria-label={`${posterDef.shortTitle} — Poster ${pageNumber} of ${totalPages}`}
            >
              {/* Full-bleed flat page background */}
              <rect
                x={0}
                y={0}
                width={widthPt}
                height={heightPt}
                fill={palette.pageFill}
              />

              {/* Subtle Safe-Margin Frame */}
              <rect
                x={innerX}
                y={innerY}
                width={innerW}
                height={innerH}
                rx={6}
                fill="none"
                stroke={palette.frameStroke}
                strokeWidth={palette.frameWidth}
              />

              {/* Classic Navy subtle inner accent rule */}
              {palette.innerFrameStroke ? (
                <rect
                  x={innerX + 4}
                  y={innerY + 4}
                  width={innerW - 8}
                  height={innerH - 8}
                  rx={4}
                  fill="none"
                  stroke={palette.innerFrameStroke}
                  strokeWidth={0.65}
                />
              ) : null}

              {/* Poster Main Heading */}
              <text
                x={centerX}
                y={centerTextY(titleCenterY, titleFontSize)}
                fill={palette.inkPrimary}
                fontFamily={palette.titleFont}
                fontSize={titleFontSize}
                fontWeight={700}
                letterSpacing={0.6}
                textAnchor="middle"
                dominantBaseline="alphabetic"
              >
                {posterDef.title}
              </text>

              {/* Minimalist hairline accent divider under title */}
              <line
                x1={contentX + contentW * 0.25}
                y1={headerTopY + 35}
                x2={contentX + contentW * 0.75}
                y2={headerTopY + 35}
                stroke={palette.innerFrameStroke ?? palette.surfaceStroke}
                strokeWidth={1}
                strokeLinecap="round"
              />

              {/* Poster Body Content */}
              {renderPosterContent(posterDef.id, {
                x: contentX,
                y: bodyTop,
                width: contentW,
                height: bodyH,
                palette,
                form,
              })}

              {/* Footer Metadata & Conditional Centered Free Watermark */}
              <text
                x={contentX}
                y={footerY}
                fill={palette.inkMuted}
                fontFamily={palette.bodyFont}
                fontSize={7.8}
                fontWeight={500}
                dominantBaseline="alphabetic"
              >
                {leftFooterLabel}
              </text>

              {showFreeWatermark ? (
                <text
                  x={centerX}
                  y={footerY}
                  fill="#999999"
                  fontFamily={palette.bodyFont}
                  fontSize={8}
                  fontWeight={400}
                  letterSpacing={0.4}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  PrintReadyTool.com
                </text>
              ) : null}

              <text
                x={contentX + contentW}
                y={footerY}
                fill={palette.inkSecondary}
                fontFamily={palette.monoFont}
                fontSize={7.8}
                fontWeight={700}
                textAnchor="end"
                dominantBaseline="alphabetic"
              >
                {`Poster ${pageNumber} of ${totalPages}`}
              </text>
            </svg>
          </div>
        );
      })}
    </>
  );
}
