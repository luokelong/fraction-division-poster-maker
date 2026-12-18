import React from 'react';
import { describeSectorPath, getFactorPairs } from '../utils/mathHelpers';

/**
 * Computes exact alphabetic baseline Y for vertically centering text at centerY
 * consistently across browser SVG and svg2pdf.js PDF compilation.
 */
export function centerTextY(centerY: number, fontSize: number): number {
  return centerY + fontSize * 0.35;
}

export interface StackedFractionProps {
  x: number;
  y: number; // vertical center of the fraction bar
  numerator: string | number;
  denominator: string | number;
  fontSize?: number;
  fill?: string;
  barStroke?: string;
  barWidth?: number;
  fontFamily?: string;
  fontWeight?: number;
  whole?: string | number;
}

export function StackedFraction({
  x,
  y,
  numerator,
  denominator,
  fontSize = 14,
  fill = '#111111',
  barStroke,
  barWidth,
  fontFamily = '"Helvetica", Arial, sans-serif',
  fontWeight = 700,
  whole,
}: StackedFractionProps) {
  const numStr = String(numerator);
  const denStr = String(denominator);
  const maxLen = Math.max(numStr.length, denStr.length);
  const computedBarW = barWidth ?? Math.max(fontSize * 1.15, maxLen * fontSize * 0.64 + 6);
  const strokeColor = barStroke ?? fill;
  const strokeW = Math.max(1, fontSize * 0.085);
  const offset = fontSize * 0.68;

  const hasWhole = whole !== undefined && whole !== '';
  const wholeFontSize = fontSize * 1.45;
  const wholeOffset = hasWhole ? computedBarW * 0.5 + wholeFontSize * 0.48 : 0;
  const fracX = hasWhole ? x + wholeFontSize * 0.28 : x;

  return (
    <g>
      {hasWhole ? (
        <text
          x={fracX - wholeOffset}
          y={centerTextY(y, wholeFontSize)}
          fill={fill}
          fontFamily={fontFamily}
          fontSize={wholeFontSize}
          fontWeight={fontWeight}
          textAnchor="middle"
          dominantBaseline="alphabetic"
        >
          {String(whole)}
        </text>
      ) : null}
      <text
        x={fracX}
        y={centerTextY(y - offset, fontSize)}
        fill={fill}
        fontFamily={fontFamily}
        fontSize={fontSize}
        fontWeight={fontWeight}
        textAnchor="middle"
        dominantBaseline="alphabetic"
      >
        {numStr}
      </text>
      <line
        x1={fracX - computedBarW / 2}
        y1={y}
        x2={fracX + computedBarW / 2}
        y2={y}
        stroke={strokeColor}
        strokeWidth={strokeW}
        strokeLinecap="round"
      />
      <text
        x={fracX}
        y={centerTextY(y + offset, fontSize)}
        fill={fill}
        fontFamily={fontFamily}
        fontSize={fontSize}
        fontWeight={fontWeight}
        textAnchor="middle"
        dominantBaseline="alphabetic"
      >
        {denStr}
      </text>
    </g>
  );
}

export interface PieModelProps {
  cx: number;
  cy: number;
  r: number;
  numerator: number;
  denominator: number;
  fillColor: string;
  emptyColor?: string;
  strokeColor?: string;
  strokeWidth?: number;
}

export function PieModel({
  cx,
  cy,
  r,
  numerator,
  denominator,
  fillColor,
  emptyColor = '#FFFFFF',
  strokeColor = '#334155',
  strokeWidth = 1.1,
}: PieModelProps) {
  const den = Math.max(1, Math.trunc(denominator));
  const shaded = Math.max(0, Math.min(den, Math.trunc(numerator)));
  const sliceAngle = 360 / den;

  const dividerLines: React.ReactElement[] = [];
  if (den > 1) {
    for (let i = 0; i < den; i += 1) {
      const rad = ((i * sliceAngle - 90) * Math.PI) / 180;
      const x2 = cx + r * Math.cos(rad);
      const y2 = cy + r * Math.sin(rad);
      dividerLines.push(
        <line
          key={`div-${i}`}
          x1={cx}
          y1={cy}
          x2={x2}
          y2={y2}
          stroke={strokeColor}
          strokeWidth={Math.max(0.7, strokeWidth * 0.78)}
        />
      );
    }
  }

  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill={shaded === den ? fillColor : emptyColor}
        stroke="none"
      />
      {shaded > 0 && shaded < den ? (
        <path
          d={describeSectorPath(cx, cy, r, 0, shaded * sliceAngle)}
          fill={fillColor}
          stroke="none"
        />
      ) : null}
      {dividerLines}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke={strokeColor}
        strokeWidth={strokeWidth}
      />
    </g>
  );
}

export interface StepNumberBadgeProps {
  cx: number;
  cy: number;
  r?: number;
  step: number;
  fill: string;
  textFill: string;
  stroke?: string;
  fontFamily: string;
}

export function StepNumberBadge({
  cx,
  cy,
  r = 7.5,
  step,
  fill,
  textFill,
  stroke,
  fontFamily,
}: StepNumberBadgeProps) {
  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill={fill}
        stroke={stroke ?? 'none'}
        strokeWidth={stroke ? 1 : 0}
      />
      <text
        x={cx}
        y={centerTextY(cy, r * 1.15)}
        fill={textFill}
        fontFamily={fontFamily}
        fontSize={r * 1.15}
        fontWeight={700}
        textAnchor="middle"
        dominantBaseline="alphabetic"
      >
        {String(step)}
      </text>
    </g>
  );
}

export interface FactorTChartProps {
  cx: number;
  topY: number;
  value: number;
  gcf: number;
  colWidth?: number;
  rowHeight?: number;
  inkColor: string;
  accentFill: string;
  accentTextFill: string;
  isInkSaver: boolean;
  fontFamily: string;
}

export function FactorTChart({
  cx,
  topY,
  value,
  gcf,
  colWidth = 34,
  rowHeight = 23,
  inkColor,
  accentFill,
  accentTextFill,
  isInkSaver,
  fontFamily,
}: FactorTChartProps) {
  const pairs = getFactorPairs(value);
  const headerY = topY + 14;
  const lineY = topY + 26;
  const totalHeight = Math.max(3, pairs.length) * rowHeight + 12;

  return (
    <g>
      {/* Top integer heading */}
      <text
        x={cx}
        y={centerTextY(headerY, 20)}
        fill={inkColor}
        fontFamily={fontFamily}
        fontSize={20}
        fontWeight={700}
        textAnchor="middle"
        dominantBaseline="alphabetic"
      >
        {String(value)}
      </text>

      {/* T-chart bars */}
      <line
        x1={cx - colWidth - 6}
        y1={lineY}
        x2={cx + colWidth + 6}
        y2={lineY}
        stroke={inkColor}
        strokeWidth={1.6}
        strokeLinecap="round"
      />
      <line
        x1={cx}
        y1={lineY}
        x2={cx}
        y2={lineY + totalHeight}
        stroke={inkColor}
        strokeWidth={1.6}
        strokeLinecap="round"
      />

      {/* Factor pairs */}
      {pairs.map((pair, idx) => {
        const rowCenterY = lineY + 16 + idx * rowHeight;
        const leftX = cx - colWidth * 0.52;
        const rightX = cx + colWidth * 0.52;
        const leftIsGcf = pair.left === gcf && gcf > 1;
        const rightIsGcf = pair.right === gcf && gcf > 1 && pair.right !== pair.left;

        return (
          <g key={`${value}-pair-${pair.left}-${pair.right}`}>
            {leftIsGcf ? (
              <circle
                cx={leftX}
                cy={rowCenterY}
                r={10.5}
                fill={isInkSaver ? '#E5E5E5' : accentFill}
                stroke={isInkSaver ? '#111111' : 'none'}
                strokeWidth={isInkSaver ? 1.4 : 0}
              />
            ) : null}
            <text
              x={leftX}
              y={centerTextY(rowCenterY, 13.5)}
              fill={leftIsGcf ? (isInkSaver ? '#111111' : accentTextFill) : inkColor}
              fontFamily={fontFamily}
              fontSize={13.5}
              fontWeight={leftIsGcf ? 700 : 600}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              {String(pair.left)}
            </text>

            {rightIsGcf ? (
              <circle
                cx={rightX}
                cy={rowCenterY}
                r={10.5}
                fill={isInkSaver ? '#E5E5E5' : accentFill}
                stroke={isInkSaver ? '#111111' : 'none'}
                strokeWidth={isInkSaver ? 1.4 : 0}
              />
            ) : null}
            <text
              x={rightX}
              y={centerTextY(rowCenterY, 13.5)}
              fill={rightIsGcf ? (isInkSaver ? '#111111' : accentTextFill) : inkColor}
              fontFamily={fontFamily}
              fontSize={13.5}
              fontWeight={rightIsGcf ? 700 : 600}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              {String(pair.right)}
            </text>
          </g>
        );
      })}
    </g>
  );
}
