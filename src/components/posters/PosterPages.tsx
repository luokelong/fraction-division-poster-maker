import React from 'react';
import type { PosterFormState, PosterId } from '../../types/print';
import type { PosterThemePalette } from '../posterThemes';
import {
  computeFractionDivision,
  reduceFraction,
} from '../../utils/mathHelpers';
import {
  FactorTChart,
  PieModel,
  StackedFraction,
  StepNumberBadge,
  centerTextY,
} from '../svgPrimitives';

export interface PosterBodyProps {
  x: number;
  y: number;
  width: number;
  height: number;
  palette: PosterThemePalette;
  form: PosterFormState;
}

/* ============================================================================
 * POSTER 1: CONVERTING FRACTIONS
 * ========================================================================== */
function ConvertingPoster({ x, y, width, height, palette, form }: PosterBodyProps) {
  const rows = [
    {
      from: 'FRACTION',
      to: 'DECIMAL',
      bandIdx: 0,
      steps: ['Divide the numerator by the denominator', 'Write the exact quotient as a decimal'],
      kind: 'frac-to-dec' as const,
    },
    {
      from: 'DECIMAL',
      to: 'FRACTION',
      bandIdx: 1,
      steps: [
        'Use place value (10, 100, 1000) as denominator',
        'Simplify by dividing both parts by the GCF',
      ],
      kind: 'dec-to-frac' as const,
    },
    {
      from: 'FRACTION',
      to: 'PERCENT',
      bandIdx: 2,
      steps: [
        'Divide the numerator by the denominator',
        'Multiply the decimal by 100 and add %',
      ],
      kind: 'frac-to-pct' as const,
    },
    {
      from: 'PERCENT',
      to: 'FRACTION',
      bandIdx: 3,
      steps: ['Write the percent number over 100', 'Reduce the fraction to simplest form'],
      kind: 'pct-to-frac' as const,
    },
    {
      from: 'PERCENT',
      to: 'DECIMAL',
      bandIdx: 4,
      steps: ['Divide by 100 (shift decimal 2 places left)', 'Remove the "%" percent symbol'],
      kind: 'pct-to-dec' as const,
    },
    {
      from: 'DECIMAL',
      to: 'PERCENT',
      bandIdx: 5,
      steps: ['Multiply by 100 (shift decimal 2 places right)', 'Attach the "%" percent symbol'],
      kind: 'dec-to-pct' as const,
    },
  ];

  const footerNoteReserve = form.showDivisionNotes ? 18 : 0;
  const rowsAvailH = height - footerNoteReserve;
  const gap = 8.5;
  const rowH = (rowsAvailH - gap * (rows.length - 1)) / rows.length;
  const badgeW = Math.min(82, width * 0.165);
  const exampleW = Math.min(148, width * 0.295);
  const stepsX = x + badgeW + 12;
  const exampleCenterX = x + width - exampleW / 2 - 4;
  const dividerX = x + width - exampleW - 8;

  return (
    <g>
      {rows.map((row, idx) => {
        const band = palette.bands[row.bandIdx];
        const rowY = y + idx * (rowH + gap);
        const cy = rowY + rowH / 2;
        const badgeFill = palette.isInkSaver ? '#F2F2F2' : band.solid;
        const badgeText = palette.isInkSaver ? '#111111' : band.onSolid;
        const stepBadgeFill = palette.isInkSaver ? '#FFFFFF' : band.solid;
        const stepBadgeText = palette.isInkSaver ? '#111111' : band.onSolid;
        const stepBadgeStroke = palette.isInkSaver ? '#111111' : undefined;

        return (
          <g key={row.kind}>
            {/* Row soft container */}
            <rect
              x={x}
              y={rowY}
              width={width}
              height={rowH}
              rx={7}
              fill={band.tint}
              stroke={band.border}
              strokeWidth={palette.isInkSaver ? 0.9 : 0.85}
            />

            {/* Left conversion badge */}
            <rect
              x={x}
              y={rowY}
              width={badgeW}
              height={rowH}
              rx={7}
              fill={badgeFill}
              stroke={palette.isInkSaver ? '#111111' : 'none'}
              strokeWidth={palette.isInkSaver ? 0.9 : 0}
            />
            <text
              x={x + badgeW / 2}
              y={centerTextY(rowY + rowH * 0.27, 9.5)}
              fill={badgeText}
              fontFamily={palette.bodyFont}
              fontSize={9.5}
              fontWeight={700}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              {row.from}
            </text>
            {/* Clean downward arrow */}
            <line
              x1={x + badgeW / 2}
              y1={rowY + rowH * 0.39}
              x2={x + badgeW / 2}
              y2={rowY + rowH * 0.56}
              stroke={badgeText}
              strokeWidth={1.6}
              strokeLinecap="round"
            />
            <polygon
              points={`${x + badgeW / 2 - 4},${rowY + rowH * 0.53} ${x + badgeW / 2 + 4},${rowY + rowH * 0.53} ${x + badgeW / 2},${rowY + rowH * 0.62}`}
              fill={badgeText}
            />
            <text
              x={x + badgeW / 2}
              y={centerTextY(rowY + rowH * 0.77, 9.5)}
              fill={badgeText}
              fontFamily={palette.bodyFont}
              fontSize={9.5}
              fontWeight={700}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              {row.to}
            </text>

            {/* Step 1 & Step 2 */}
            {row.steps.map((stepText, stepIdx) => {
              const stepY = rowY + rowH * (stepIdx === 0 ? 0.34 : 0.68);
              return (
                <g key={stepText}>
                  <StepNumberBadge
                    cx={stepsX + 8}
                    cy={stepY}
                    r={7.5}
                    step={stepIdx + 1}
                    fill={stepBadgeFill}
                    textFill={stepBadgeText}
                    stroke={stepBadgeStroke}
                    fontFamily={palette.bodyFont}
                  />
                  <text
                    x={stepsX + 22}
                    y={centerTextY(stepY, 9.8)}
                    fill={palette.inkPrimary}
                    fontFamily={palette.bodyFont}
                    fontSize={9.8}
                    fontWeight={500}
                    dominantBaseline="alphabetic"
                  >
                    {stepText}
                  </text>
                </g>
              );
            })}

            {/* Subtle vertical separator */}
            <line
              x1={dividerX}
              y1={rowY + 11}
              x2={dividerX}
              y2={rowY + rowH - 11}
              stroke={band.border}
              strokeWidth={0.85}
            />

            {/* Right worked example column */}
            {row.kind === 'frac-to-dec' ? (
              <g>
                <StackedFraction
                  x={exampleCenterX}
                  y={rowY + rowH * 0.33}
                  numerator={5}
                  denominator={20}
                  fontSize={11.5}
                  fill={palette.inkPrimary}
                  fontFamily={palette.bodyFont}
                />
                <text
                  x={exampleCenterX}
                  y={centerTextY(rowY + rowH * 0.76, 11.5)}
                  fill={band.accentText}
                  fontFamily={palette.bodyFont}
                  fontSize={11.5}
                  fontWeight={700}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  5 ÷ 20 = 0.25
                </text>
              </g>
            ) : null}

            {row.kind === 'dec-to-frac' ? (
              <g>
                <text
                  x={exampleCenterX - 44}
                  y={centerTextY(cy, 12.5)}
                  fill={palette.inkPrimary}
                  fontFamily={palette.bodyFont}
                  fontSize={12.5}
                  fontWeight={700}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  0.08 =
                </text>
                <StackedFraction
                  x={exampleCenterX + 4}
                  y={cy}
                  numerator={8}
                  denominator={100}
                  fontSize={11}
                  fill={palette.inkPrimary}
                  fontFamily={palette.bodyFont}
                />
                <text
                  x={exampleCenterX + 27}
                  y={centerTextY(cy, 12)}
                  fill={palette.inkPrimary}
                  fontFamily={palette.bodyFont}
                  fontSize={12}
                  fontWeight={700}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  =
                </text>
                <StackedFraction
                  x={exampleCenterX + 49}
                  y={cy}
                  numerator={2}
                  denominator={25}
                  fontSize={11.5}
                  fill={band.accentText}
                  fontFamily={palette.bodyFont}
                />
              </g>
            ) : null}

            {row.kind === 'frac-to-pct' ? (
              <g>
                <StackedFraction
                  x={exampleCenterX - 44}
                  y={cy}
                  numerator={4}
                  denominator={8}
                  fontSize={11.5}
                  fill={palette.inkPrimary}
                  fontFamily={palette.bodyFont}
                />
                <text
                  x={exampleCenterX + 14}
                  y={centerTextY(rowY + rowH * 0.34, 10.5)}
                  fill={palette.inkPrimary}
                  fontFamily={palette.bodyFont}
                  fontSize={10.5}
                  fontWeight={700}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  4 ÷ 8 = 0.5
                </text>
                <text
                  x={exampleCenterX + 14}
                  y={centerTextY(rowY + rowH * 0.69, 10.5)}
                  fill={band.accentText}
                  fontFamily={palette.bodyFont}
                  fontSize={10.5}
                  fontWeight={700}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  0.5 × 100 = 50%
                </text>
              </g>
            ) : null}

            {row.kind === 'pct-to-frac' ? (
              <g>
                <text
                  x={exampleCenterX - 46}
                  y={centerTextY(cy, 12.5)}
                  fill={palette.inkPrimary}
                  fontFamily={palette.bodyFont}
                  fontSize={12.5}
                  fontWeight={700}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  5% =
                </text>
                <StackedFraction
                  x={exampleCenterX + 2}
                  y={cy}
                  numerator={5}
                  denominator={100}
                  fontSize={11}
                  fill={palette.inkPrimary}
                  fontFamily={palette.bodyFont}
                />
                <text
                  x={exampleCenterX + 26}
                  y={centerTextY(cy, 12)}
                  fill={palette.inkPrimary}
                  fontFamily={palette.bodyFont}
                  fontSize={12}
                  fontWeight={700}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  =
                </text>
                <StackedFraction
                  x={exampleCenterX + 49}
                  y={cy}
                  numerator={1}
                  denominator={20}
                  fontSize={11.5}
                  fill={band.accentText}
                  fontFamily={palette.bodyFont}
                />
              </g>
            ) : null}

            {row.kind === 'pct-to-dec' ? (
              <g>
                <text
                  x={exampleCenterX}
                  y={centerTextY(rowY + rowH * 0.32, 11.5)}
                  fill={palette.inkPrimary}
                  fontFamily={palette.bodyFont}
                  fontSize={11.5}
                  fontWeight={700}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  25% → 25 ÷ 100
                </text>
                <text
                  x={exampleCenterX}
                  y={centerTextY(rowY + rowH * 0.69, 12.5)}
                  fill={band.accentText}
                  fontFamily={palette.bodyFont}
                  fontSize={12.5}
                  fontWeight={700}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  = 0.25
                </text>
              </g>
            ) : null}

            {row.kind === 'dec-to-pct' ? (
              <g>
                <text
                  x={exampleCenterX}
                  y={centerTextY(rowY + rowH * 0.32, 11.5)}
                  fill={palette.inkPrimary}
                  fontFamily={palette.bodyFont}
                  fontSize={11.5}
                  fontWeight={700}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  0.4 × 100 = 40
                </text>
                <text
                  x={exampleCenterX}
                  y={centerTextY(rowY + rowH * 0.69, 12.5)}
                  fill={band.accentText}
                  fontFamily={palette.bodyFont}
                  fontSize={12.5}
                  fontWeight={700}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  = 40%
                </text>
              </g>
            ) : null}
          </g>
        );
      })}
      {form.showDivisionNotes ? (
        <text
          x={x + width / 2}
          y={y + height - 3}
          fill={palette.inkMuted}
          fontFamily={palette.bodyFont}
          fontSize={8.5}
          fontWeight={600}
          textAnchor="middle"
          dominantBaseline="alphabetic"
        >
          Division Key: Every fraction bar means division — numerator ÷ denominator (a/b = a ÷ b)
        </text>
      ) : null}
    </g>
  );
}

/* ============================================================================
 * POSTER 2: FRACTIONS, DECIMALS & PERCENTAGES
 * ========================================================================== */
function FractionsDecimalsPercentPoster({
  x,
  y,
  width,
  height,
  palette,
  form,
}: PosterBodyProps) {
  const entries = [
    { den: 1, dec: '1', pct: '100%', word: 'one whole', bandIdx: 0 },
    { den: 2, dec: '0.5', pct: '50%', word: 'one half', bandIdx: 1 },
    { den: 3, dec: '0.33...', pct: '33.3%', word: 'one third', bandIdx: 2 },
    { den: 4, dec: '0.25', pct: '25%', word: 'one quarter', bandIdx: 3 },
    { den: 5, dec: '0.2', pct: '20%', word: 'one fifth', bandIdx: 4 },
    { den: 8, dec: '0.125', pct: '12.5%', word: 'one eighth', bandIdx: 5 },
    { den: 10, dec: '0.1', pct: '10%', word: 'one tenth', bandIdx: 6 },
  ];

  const headerH = 22;
  const rowsTop = y + headerH;
  const availH = height - headerH;
  const gap = 10;
  const rowH = (availH - gap * (entries.length - 1)) / entries.length;

  const pieColW = 66;
  const statsW = 148;
  const barX = x + pieColW + 8;
  const barW = width - pieColW - statsW - 18;
  const decX = barX + barW + 14;
  const wordX = x + width - 10;

  return (
    <g>
      {/* Clean Column Headers */}
      <text
        x={x + pieColW / 2}
        y={centerTextY(y + 9, 8.5)}
        fill={palette.inkMuted}
        fontFamily={palette.bodyFont}
        fontSize={8.5}
        fontWeight={700}
        textAnchor="middle"
        dominantBaseline="alphabetic"
      >
        MODEL
      </text>
      <text
        x={barX + barW / 2}
        y={centerTextY(y + 9, 8.5)}
        fill={palette.inkMuted}
        fontFamily={palette.bodyFont}
        fontSize={8.5}
        fontWeight={700}
        textAnchor="middle"
        dominantBaseline="alphabetic"
      >
        EQUAL FRACTION PARTS
      </text>
      <text
        x={decX + 26}
        y={centerTextY(y + 9, 8.5)}
        fill={palette.inkMuted}
        fontFamily={palette.bodyFont}
        fontSize={8.5}
        fontWeight={700}
        textAnchor="middle"
        dominantBaseline="alphabetic"
      >
        DEC / %
      </text>
      <text
        x={wordX}
        y={centerTextY(y + 9, 8.5)}
        fill={palette.inkMuted}
        fontFamily={palette.bodyFont}
        fontSize={8.5}
        fontWeight={700}
        textAnchor="end"
        dominantBaseline="alphabetic"
      >
        WORD FORM
      </text>

      {entries.map((entry, idx) => {
        const band = palette.bands[entry.bandIdx];
        const rowY = rowsTop + idx * (rowH + gap);
        const cy = rowY + rowH / 2;
        const pieR = Math.min(25, rowH * 0.4);
        const barH = Math.min(44, rowH * 0.68);
        const barY = cy - barH / 2;
        const segGap = entry.den >= 8 ? 2 : 3;
        const segW = (barW - segGap * (entry.den - 1)) / entry.den;
        const fracFontSize = entry.den >= 10 ? 8.2 : entry.den >= 8 ? 9.2 : 11;

        return (
          <g key={entry.den}>
            {/* Row background strip */}
            <rect
              x={x}
              y={rowY}
              width={width}
              height={rowH}
              rx={8}
              fill={band.tint}
              stroke={band.border}
              strokeWidth={0.75}
            />

            {/* Pie Model */}
            <PieModel
              cx={x + pieColW / 2}
              cy={cy}
              r={pieR}
              numerator={1}
              denominator={entry.den}
              fillColor={palette.isInkSaver ? '#D1D5DB' : band.solid}
              emptyColor={palette.pieEmptyFill}
              strokeColor={palette.pieStroke}
              strokeWidth={1.1}
            />

            {/* Segmented Fraction Bar */}
            {Array.from({ length: entry.den }, (_, segIdx) => {
              const sx = barX + segIdx * (segW + segGap);
              const fill = palette.isInkSaver
                ? segIdx === 0
                  ? '#D4D4D4'
                  : '#FFFFFF'
                : band.solid;
              const textFill = palette.isInkSaver ? '#111111' : band.onSolid;

              return (
                <g key={`seg-${entry.den}-${segIdx}`}>
                  <rect
                    x={sx}
                    y={barY}
                    width={segW}
                    height={barH}
                    rx={3.5}
                    fill={fill}
                    stroke={palette.isInkSaver ? '#222222' : 'none'}
                    strokeWidth={palette.isInkSaver ? 0.9 : 0}
                  />
                  <StackedFraction
                    x={sx + segW / 2}
                    y={cy}
                    numerator={1}
                    denominator={entry.den}
                    fontSize={fracFontSize}
                    fill={textFill}
                    barWidth={Math.min(segW - 4, fracFontSize * 1.4)}
                    fontFamily={palette.bodyFont}
                  />
                </g>
              );
            })}

            {/* Decimal & Percentage */}
            <text
              x={decX}
              y={centerTextY(cy - 8.5, 11)}
              fill={palette.inkPrimary}
              fontFamily={palette.bodyFont}
              fontSize={11}
              fontWeight={700}
              dominantBaseline="alphabetic"
            >
              {entry.dec}
            </text>
            <text
              x={decX}
              y={centerTextY(cy + 8.5, 11)}
              fill={band.accentText}
              fontFamily={palette.bodyFont}
              fontSize={11}
              fontWeight={700}
              dominantBaseline="alphabetic"
            >
              {entry.pct}
            </text>

            {/* Word label + optional division note */}
            <text
              x={wordX}
              y={centerTextY(form.showDivisionNotes ? cy - 6 : cy, 10.5)}
              fill={palette.inkPrimary}
              fontFamily={palette.bodyFont}
              fontSize={10.5}
              fontWeight={600}
              textAnchor="end"
              dominantBaseline="alphabetic"
            >
              {entry.word}
            </text>
            {form.showDivisionNotes ? (
              <text
                x={wordX}
                y={centerTextY(cy + 9, 8.5)}
                fill={palette.inkMuted}
                fontFamily={palette.monoFont}
                fontSize={8.5}
                fontWeight={400}
                textAnchor="end"
                dominantBaseline="alphabetic"
              >
                {`1 ÷ ${entry.den}`}
              </text>
            ) : null}
          </g>
        );
      })}
    </g>
  );
}

/* ============================================================================
 * POSTER 3: FRACTION OPERATIONS & DIVISION
 * ========================================================================== */
function FractionOperationsPoster({
  x,
  y,
  width,
  height,
  palette,
  form,
}: PosterBodyProps) {
  const divCalc = computeFractionDivision(
    form.divNumA,
    form.divDenA,
    form.divNumB,
    form.divDenB
  );
  const needsSimplify = divCalc.gcf > 1;
  const hasMixed =
    divCalc.reducedNum > divCalc.reducedDen && divCalc.remNum > 0;

  const gap = 14;
  const cardH = (height - gap * 3) / 4;
  const tileW = Math.min(104, width * 0.21);
  const bodyX = x + tileW + 16;
  const bodyW = width - tileW - 28;
  const bodyCenterX = bodyX + bodyW / 2;

  const cards = [
    {
      id: 'same-den',
      bandIdx: 0,
      heading: 'Adding or Subtracting with Common Denominators',
      rule: 'Keep the same denominator, then add or subtract the numerators. Simplify if possible.',
    },
    {
      id: 'diff-den',
      bandIdx: 1,
      heading: 'Adding or Subtracting with Different Denominators',
      rule: 'Find the Least Common Denominator (LCD), convert to equivalent fractions, then add or subtract.',
    },
    {
      id: 'multiply',
      bandIdx: 3,
      heading: 'Multiplying Fractions',
      rule: 'Multiply numerator × numerator and denominator × denominator. Simplify the result.',
    },
    {
      id: 'divide',
      bandIdx: 5,
      heading: 'Dividing Fractions (Keep · Change · Flip)',
      rule: 'Keep the first fraction, change ÷ to ×, and flip the second fraction to its reciprocal.',
    },
  ] as const;

  return (
    <g>
      {cards.map((card, idx) => {
        const band = palette.bands[card.bandIdx];
        const cardY = y + idx * (cardH + gap);
        const tileFill = palette.isInkSaver ? '#F2F2F2' : band.solid;
        const tileInk = palette.isInkSaver ? '#111111' : band.onSolid;
        const eqY = cardY + cardH * 0.51;

        return (
          <g key={card.id}>
            {/* Card outer container */}
            <rect
              x={x}
              y={cardY}
              width={width}
              height={cardH}
              rx={9}
              fill={band.tint}
              stroke={band.border}
              strokeWidth={1}
            />

            {/* Left Icon Tile */}
            <rect
              x={x}
              y={cardY}
              width={tileW}
              height={cardH}
              rx={9}
              fill={tileFill}
              stroke={palette.isInkSaver ? '#111111' : 'none'}
              strokeWidth={palette.isInkSaver ? 1 : 0}
            />

            {/* Operation Symbols */}
            {card.id === 'same-den' || card.id === 'diff-den' ? (
              <g>
                {/* Diagonal split line for + and - */}
                <line
                  x1={x + tileW * 0.24}
                  y1={cardY + cardH * 0.78}
                  x2={x + tileW * 0.76}
                  y2={cardY + cardH * 0.22}
                  stroke={tileInk}
                  strokeWidth={2}
                  strokeLinecap="round"
                  opacity={0.45}
                />
                {/* Plus symbol top-left */}
                <line
                  x1={x + tileW * 0.32}
                  y1={cardY + cardH * 0.22}
                  x2={x + tileW * 0.32}
                  y2={cardY + cardH * 0.44}
                  stroke={tileInk}
                  strokeWidth={4.5}
                  strokeLinecap="round"
                />
                <line
                  x1={x + tileW * 0.21}
                  y1={cardY + cardH * 0.33}
                  x2={x + tileW * 0.43}
                  y2={cardY + cardH * 0.33}
                  stroke={tileInk}
                  strokeWidth={4.5}
                  strokeLinecap="round"
                />
                {/* Minus symbol bottom-right */}
                <line
                  x1={x + tileW * 0.57}
                  y1={cardY + cardH * 0.67}
                  x2={x + tileW * 0.81}
                  y2={cardY + cardH * 0.67}
                  stroke={tileInk}
                  strokeWidth={4.5}
                  strokeLinecap="round"
                />
              </g>
            ) : null}

            {card.id === 'multiply' ? (
              <g>
                <line
                  x1={x + tileW * 0.33}
                  y1={cardY + cardH * 0.35}
                  x2={x + tileW * 0.67}
                  y2={cardY + cardH * 0.65}
                  stroke={tileInk}
                  strokeWidth={5.5}
                  strokeLinecap="round"
                />
                <line
                  x1={x + tileW * 0.67}
                  y1={cardY + cardH * 0.35}
                  x2={x + tileW * 0.33}
                  y2={cardY + cardH * 0.65}
                  stroke={tileInk}
                  strokeWidth={5.5}
                  strokeLinecap="round"
                />
              </g>
            ) : null}

            {card.id === 'divide' ? (
              <g>
                <line
                  x1={x + tileW * 0.28}
                  y1={cardY + cardH * 0.5}
                  x2={x + tileW * 0.72}
                  y2={cardY + cardH * 0.5}
                  stroke={tileInk}
                  strokeWidth={5.5}
                  strokeLinecap="round"
                />
                <circle
                  cx={x + tileW * 0.5}
                  cy={cardY + cardH * 0.31}
                  r={5.2}
                  fill={tileInk}
                />
                <circle
                  cx={x + tileW * 0.5}
                  cy={cardY + cardH * 0.69}
                  r={5.2}
                  fill={tileInk}
                />
              </g>
            ) : null}

            {/* Card Heading */}
            <text
              x={bodyCenterX}
              y={centerTextY(cardY + 19, 10.8)}
              fill={band.accentText}
              fontFamily={palette.bodyFont}
              fontSize={10.8}
              fontWeight={700}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              {card.heading}
            </text>

            {/* Worked Equation Area */}
            {card.id === 'same-den' ? (
              <g>
                <StackedFraction
                  x={bodyCenterX - 68}
                  y={eqY}
                  numerator={1}
                  denominator={5}
                  fontSize={15}
                  fill={palette.inkPrimary}
                  fontFamily={palette.bodyFont}
                />
                <text
                  x={bodyCenterX - 34}
                  y={centerTextY(eqY, 17)}
                  fill={band.accentText}
                  fontFamily={palette.bodyFont}
                  fontSize={17}
                  fontWeight={700}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  +
                </text>
                <StackedFraction
                  x={bodyCenterX}
                  y={eqY}
                  numerator={2}
                  denominator={5}
                  fontSize={15}
                  fill={palette.inkPrimary}
                  fontFamily={palette.bodyFont}
                />
                <text
                  x={bodyCenterX + 34}
                  y={centerTextY(eqY, 17)}
                  fill={palette.inkPrimary}
                  fontFamily={palette.bodyFont}
                  fontSize={17}
                  fontWeight={700}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  =
                </text>
                <StackedFraction
                  x={bodyCenterX + 68}
                  y={eqY}
                  numerator={3}
                  denominator={5}
                  fontSize={15}
                  fill={band.accentText}
                  fontFamily={palette.bodyFont}
                />
              </g>
            ) : null}

            {card.id === 'diff-den' ? (
              <g>
                <StackedFraction
                  x={bodyCenterX - 122}
                  y={eqY}
                  numerator={3}
                  denominator={4}
                  fontSize={14}
                  fill={palette.inkPrimary}
                  fontFamily={palette.bodyFont}
                />
                <text
                  x={bodyCenterX - 94}
                  y={centerTextY(eqY, 16)}
                  fill={band.accentText}
                  fontFamily={palette.bodyFont}
                  fontSize={16}
                  fontWeight={700}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  −
                </text>
                <StackedFraction
                  x={bodyCenterX - 66}
                  y={eqY}
                  numerator={1}
                  denominator={3}
                  fontSize={14}
                  fill={palette.inkPrimary}
                  fontFamily={palette.bodyFont}
                />
                <text
                  x={bodyCenterX - 36}
                  y={centerTextY(eqY, 16)}
                  fill={palette.inkPrimary}
                  fontFamily={palette.bodyFont}
                  fontSize={16}
                  fontWeight={700}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  =
                </text>
                <StackedFraction
                  x={bodyCenterX - 4}
                  y={eqY}
                  numerator={9}
                  denominator={12}
                  fontSize={14}
                  fill={palette.inkPrimary}
                  fontFamily={palette.bodyFont}
                />
                <text
                  x={bodyCenterX + 27}
                  y={centerTextY(eqY, 16)}
                  fill={band.accentText}
                  fontFamily={palette.bodyFont}
                  fontSize={16}
                  fontWeight={700}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  −
                </text>
                <StackedFraction
                  x={bodyCenterX + 58}
                  y={eqY}
                  numerator={4}
                  denominator={12}
                  fontSize={14}
                  fill={palette.inkPrimary}
                  fontFamily={palette.bodyFont}
                />
                <text
                  x={bodyCenterX + 89}
                  y={centerTextY(eqY, 16)}
                  fill={palette.inkPrimary}
                  fontFamily={palette.bodyFont}
                  fontSize={16}
                  fontWeight={700}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  =
                </text>
                <StackedFraction
                  x={bodyCenterX + 120}
                  y={eqY}
                  numerator={5}
                  denominator={12}
                  fontSize={14}
                  fill={band.accentText}
                  fontFamily={palette.bodyFont}
                />
              </g>
            ) : null}

            {card.id === 'multiply' ? (
              <g>
                <StackedFraction
                  x={bodyCenterX - 104}
                  y={eqY}
                  numerator={2}
                  denominator={3}
                  fontSize={14.5}
                  fill={palette.inkPrimary}
                  fontFamily={palette.bodyFont}
                />
                <text
                  x={bodyCenterX - 71}
                  y={centerTextY(eqY, 16)}
                  fill={band.accentText}
                  fontFamily={palette.bodyFont}
                  fontSize={16}
                  fontWeight={700}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  ×
                </text>
                <StackedFraction
                  x={bodyCenterX - 38}
                  y={eqY}
                  numerator={3}
                  denominator={6}
                  fontSize={14.5}
                  fill={palette.inkPrimary}
                  fontFamily={palette.bodyFont}
                />
                <text
                  x={bodyCenterX - 5}
                  y={centerTextY(eqY, 16)}
                  fill={palette.inkPrimary}
                  fontFamily={palette.bodyFont}
                  fontSize={16}
                  fontWeight={700}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  =
                </text>
                <StackedFraction
                  x={bodyCenterX + 30}
                  y={eqY}
                  numerator={6}
                  denominator={18}
                  fontSize={14.5}
                  fill={palette.inkPrimary}
                  fontFamily={palette.bodyFont}
                />
                <text
                  x={bodyCenterX + 66}
                  y={centerTextY(eqY, 16)}
                  fill={palette.inkPrimary}
                  fontFamily={palette.bodyFont}
                  fontSize={16}
                  fontWeight={700}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  =
                </text>
                <StackedFraction
                  x={bodyCenterX + 100}
                  y={eqY}
                  numerator={1}
                  denominator={3}
                  fontSize={14.5}
                  fill={band.accentText}
                  fontFamily={palette.bodyFont}
                />
              </g>
            ) : null}

            {card.id === 'divide' ? (
              <g>
                {(() => {
                  const compact = needsSimplify || hasMixed;
                  const fSize = compact ? 13 : 14.5;
                  const shiftLeft = compact ? -144 : -118;
                  const step = compact ? 31 : 38;

                  return (
                    <g>
                      {/* Original division */}
                      <StackedFraction
                        x={bodyCenterX + shiftLeft}
                        y={eqY}
                        numerator={divCalc.numA}
                        denominator={divCalc.denA}
                        fontSize={fSize}
                        fill={palette.inkPrimary}
                        fontFamily={palette.bodyFont}
                      />
                      <text
                        x={bodyCenterX + shiftLeft + step}
                        y={centerTextY(eqY, 15.5)}
                        fill={band.accentText}
                        fontFamily={palette.bodyFont}
                        fontSize={15.5}
                        fontWeight={700}
                        textAnchor="middle"
                        dominantBaseline="alphabetic"
                      >
                        ÷
                      </text>
                      <StackedFraction
                        x={bodyCenterX + shiftLeft + step * 2}
                        y={eqY}
                        numerator={divCalc.numB}
                        denominator={divCalc.denB}
                        fontSize={fSize}
                        fill={palette.inkPrimary}
                        fontFamily={palette.bodyFont}
                      />
                      <text
                        x={bodyCenterX + shiftLeft + step * 3}
                        y={centerTextY(eqY, 15.5)}
                        fill={palette.inkPrimary}
                        fontFamily={palette.bodyFont}
                        fontSize={15.5}
                        fontWeight={700}
                        textAnchor="middle"
                        dominantBaseline="alphabetic"
                      >
                        =
                      </text>

                      {/* Keep · Change · Flip */}
                      <StackedFraction
                        x={bodyCenterX + shiftLeft + step * 4}
                        y={eqY}
                        numerator={divCalc.numA}
                        denominator={divCalc.denA}
                        fontSize={fSize}
                        fill={palette.inkPrimary}
                        fontFamily={palette.bodyFont}
                      />
                      <text
                        x={bodyCenterX + shiftLeft + step * 5}
                        y={centerTextY(eqY, 15.5)}
                        fill={band.accentText}
                        fontFamily={palette.bodyFont}
                        fontSize={15.5}
                        fontWeight={700}
                        textAnchor="middle"
                        dominantBaseline="alphabetic"
                      >
                        ×
                      </text>
                      <StackedFraction
                        x={bodyCenterX + shiftLeft + step * 6}
                        y={eqY}
                        numerator={divCalc.flipNum}
                        denominator={divCalc.flipDen}
                        fontSize={fSize}
                        fill={band.accentText}
                        fontFamily={palette.bodyFont}
                      />
                      <text
                        x={bodyCenterX + shiftLeft + step * 7}
                        y={centerTextY(eqY, 15.5)}
                        fill={palette.inkPrimary}
                        fontFamily={palette.bodyFont}
                        fontSize={15.5}
                        fontWeight={700}
                        textAnchor="middle"
                        dominantBaseline="alphabetic"
                      >
                        =
                      </text>

                      {/* Raw or Simplified Product */}
                      <StackedFraction
                        x={bodyCenterX + shiftLeft + step * 8 + 4}
                        y={eqY}
                        numerator={divCalc.rawNum}
                        denominator={divCalc.rawDen}
                        fontSize={fSize}
                        fill={needsSimplify ? palette.inkPrimary : band.accentText}
                        fontFamily={palette.bodyFont}
                      />

                      {needsSimplify ? (
                        <g>
                          <text
                            x={bodyCenterX + shiftLeft + step * 9 + 6}
                            y={centerTextY(eqY, 15.5)}
                            fill={palette.inkPrimary}
                            fontFamily={palette.bodyFont}
                            fontSize={15.5}
                            fontWeight={700}
                            textAnchor="middle"
                            dominantBaseline="alphabetic"
                          >
                            =
                          </text>
                          <StackedFraction
                            x={bodyCenterX + shiftLeft + step * 10 + 8}
                            y={eqY}
                            numerator={divCalc.reducedNum}
                            denominator={divCalc.reducedDen}
                            fontSize={fSize}
                            fill={band.accentText}
                            fontFamily={palette.bodyFont}
                          />
                        </g>
                      ) : hasMixed ? (
                        <g>
                          <text
                            x={bodyCenterX + shiftLeft + step * 9 + 6}
                            y={centerTextY(eqY, 15.5)}
                            fill={palette.inkPrimary}
                            fontFamily={palette.bodyFont}
                            fontSize={15.5}
                            fontWeight={700}
                            textAnchor="middle"
                            dominantBaseline="alphabetic"
                          >
                            =
                          </text>
                          <StackedFraction
                            x={bodyCenterX + shiftLeft + step * 10 + 10}
                            y={eqY}
                            whole={divCalc.wholePart}
                            numerator={divCalc.remNum}
                            denominator={divCalc.reducedDen}
                            fontSize={fSize - 1}
                            fill={band.accentText}
                            fontFamily={palette.bodyFont}
                          />
                        </g>
                      ) : null}

                      {/* Micro KEEP / CHANGE / FLIP labels */}
                      {form.showDivisionNotes ? (
                        <g>
                          <text
                            x={bodyCenterX + shiftLeft + step * 4}
                            y={centerTextY(eqY - 25, 7.2)}
                            fill={palette.inkMuted}
                            fontFamily={palette.bodyFont}
                            fontSize={7.2}
                            fontWeight={700}
                            textAnchor="middle"
                            dominantBaseline="alphabetic"
                          >
                            KEEP
                          </text>
                          <text
                            x={bodyCenterX + shiftLeft + step * 5}
                            y={centerTextY(eqY - 25, 7.2)}
                            fill={band.accentText}
                            fontFamily={palette.bodyFont}
                            fontSize={7.2}
                            fontWeight={700}
                            textAnchor="middle"
                            dominantBaseline="alphabetic"
                          >
                            CHANGE
                          </text>
                          <text
                            x={bodyCenterX + shiftLeft + step * 6}
                            y={centerTextY(eqY - 25, 7.2)}
                            fill={band.accentText}
                            fontFamily={palette.bodyFont}
                            fontSize={7.2}
                            fontWeight={700}
                            textAnchor="middle"
                            dominantBaseline="alphabetic"
                          >
                            FLIP
                          </text>
                        </g>
                      ) : null}
                    </g>
                  );
                })()}
              </g>
            ) : null}

            {/* Bottom rule explanation */}
            <text
              x={bodyCenterX}
              y={centerTextY(cardY + cardH - 16, 8.6)}
              fill={palette.inkSecondary}
              fontFamily={palette.bodyFont}
              fontSize={8.6}
              fontWeight={500}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              {card.rule}
            </text>
          </g>
        );
      })}
    </g>
  );
}

/* ============================================================================
 * POSTER 4: FRACTIONS & DIVISION RULES
 * ========================================================================== */
function FractionsRulesPoster({
  x,
  y,
  width,
  height,
  palette,
  form,
}: PosterBodyProps) {
  const anatomyH = Math.min(122, height * 0.21);
  const sectionGap = 11;
  const bandsTop = y + anatomyH + sectionGap;
  const bandsAvailH = height - anatomyH - sectionGap;

  const addH = bandsAvailH * 0.27;
  const subH = bandsAvailH * 0.27;
  const mulH = bandsAvailH * 0.19;
  const divH = bandsAvailH - addH - subH - mulH - sectionGap * 3;

  const pieCx = x + 64;
  const pieCy = y + anatomyH * 0.48;
  const pieR = Math.min(36, anatomyH * 0.34);
  const fracX = x + 150;
  const labelX = x + 224;

  const bandAdd = palette.bands[2];
  const bandSub = palette.bands[3];
  const bandMul = palette.bands[5];
  const bandDiv = palette.bands[6];

  const headerBarH = 22;

  return (
    <g>
      {/* Top Anatomy Box */}
      <rect
        x={x}
        y={y}
        width={width}
        height={anatomyH}
        rx={8}
        fill={palette.surfaceNeutral}
        stroke={palette.surfaceStroke}
        strokeWidth={0.9}
      />

      <PieModel
        cx={pieCx}
        cy={pieCy}
        r={pieR}
        numerator={3}
        denominator={4}
        fillColor={palette.isInkSaver ? '#C8C8C8' : palette.bands[0].solid}
        emptyColor={palette.pieEmptyFill}
        strokeColor={palette.pieStroke}
        strokeWidth={1.3}
      />

      <StackedFraction
        x={fracX}
        y={pieCy}
        numerator={3}
        denominator={4}
        fontSize={26}
        barWidth={36}
        fill={palette.inkPrimary}
        fontFamily={palette.bodyFont}
      />

      {/* Pointer lines to Numerator & Denominator */}
      <line
        x1={fracX + 24}
        y1={pieCy - 18}
        x2={labelX - 10}
        y2={y + anatomyH * 0.27}
        stroke={palette.inkMuted}
        strokeWidth={1}
      />
      <circle cx={fracX + 24} cy={pieCy - 18} r={2.2} fill={palette.inkPrimary} />
      <text
        x={labelX}
        y={centerTextY(y + anatomyH * 0.23, 11.5)}
        fill={palette.bands[0].accentText}
        fontFamily={palette.bodyFont}
        fontSize={11.5}
        fontWeight={700}
        dominantBaseline="alphabetic"
      >
        NUMERATOR {form.showDivisionNotes ? '(Dividend)' : ''}
      </text>
      <text
        x={labelX}
        y={centerTextY(y + anatomyH * 0.37, 9)}
        fill={palette.inkSecondary}
        fontFamily={palette.bodyFont}
        fontSize={9}
        fontWeight={500}
        dominantBaseline="alphabetic"
      >
        Counts how many equal parts are shaded or shared
      </text>

      <line
        x1={fracX + 24}
        y1={pieCy + 18}
        x2={labelX - 10}
        y2={y + anatomyH * 0.67}
        stroke={palette.inkMuted}
        strokeWidth={1}
      />
      <circle cx={fracX + 24} cy={pieCy + 18} r={2.2} fill={palette.inkPrimary} />
      <text
        x={labelX}
        y={centerTextY(y + anatomyH * 0.63, 11.5)}
        fill={palette.bands[0].accentText}
        fontFamily={palette.bodyFont}
        fontSize={11.5}
        fontWeight={700}
        dominantBaseline="alphabetic"
      >
        DENOMINATOR {form.showDivisionNotes ? '(Divisor)' : ''}
      </text>
      <text
        x={labelX}
        y={centerTextY(y + anatomyH * 0.77, 9)}
        fill={palette.inkSecondary}
        fontFamily={palette.bodyFont}
        fontSize={9}
        fontWeight={500}
        dominantBaseline="alphabetic"
      >
        Total number of equal parts that make 1 whole (never 0)
      </text>

      {form.showDivisionNotes ? (
        <text
          x={x + width / 2}
          y={centerTextY(y + anatomyH - 11, 8.8)}
          fill={palette.inkPrimary}
          fontFamily={palette.monoFont}
          fontSize={8.8}
          fontWeight={700}
          textAnchor="middle"
          dominantBaseline="alphabetic"
        >
          Fraction Bar Rule:  a / b  =  a ÷ b   (Example: 3 / 4 = 3 ÷ 4 = 0.75)
        </text>
      ) : null}

      {/* BAND 1: ADDITION */}
      <g>
        <rect
          x={x}
          y={bandsTop}
          width={width}
          height={addH}
          rx={8}
          fill={bandAdd.tint}
          stroke={bandAdd.border}
          strokeWidth={0.9}
        />
        <rect
          x={x}
          y={bandsTop}
          width={width}
          height={headerBarH}
          rx={8}
          fill={palette.isInkSaver ? '#EDEDED' : bandAdd.solid}
          stroke={palette.isInkSaver ? '#111111' : 'none'}
          strokeWidth={palette.isInkSaver ? 0.8 : 0}
        />
        <text
          x={x + width / 2}
          y={centerTextY(bandsTop + headerBarH / 2, 10.5)}
          fill={palette.isInkSaver ? '#111111' : bandAdd.onSolid}
          fontFamily={palette.bodyFont}
          fontSize={10.5}
          fontWeight={700}
          textAnchor="middle"
          dominantBaseline="alphabetic"
        >
          ADDITION
        </text>

        {/* Left: same denominators */}
        <text
          x={x + width * 0.25}
          y={centerTextY(bandsTop + headerBarH + 17, 9.5)}
          fill={bandAdd.accentText}
          fontFamily={palette.bodyFont}
          fontSize={9.5}
          fontWeight={700}
          textAnchor="middle"
          dominantBaseline="alphabetic"
        >
          Same Denominators
        </text>
        <g>
          <StackedFraction x={x + width * 0.13} y={bandsTop + headerBarH + 54} numerator="a" denominator="c" fontSize={13} fill={palette.inkPrimary} fontFamily={palette.bodyFont} />
          <text x={x + width * 0.19} y={centerTextY(bandsTop + headerBarH + 54, 14)} fill={palette.inkPrimary} fontFamily={palette.bodyFont} fontSize={14} fontWeight={700} textAnchor="middle" dominantBaseline="alphabetic">+</text>
          <StackedFraction x={x + width * 0.25} y={bandsTop + headerBarH + 54} numerator="b" denominator="c" fontSize={13} fill={palette.inkPrimary} fontFamily={palette.bodyFont} />
          <text x={x + width * 0.31} y={centerTextY(bandsTop + headerBarH + 54, 14)} fill={palette.inkPrimary} fontFamily={palette.bodyFont} fontSize={14} fontWeight={700} textAnchor="middle" dominantBaseline="alphabetic">=</text>
          <StackedFraction x={x + width * 0.39} y={bandsTop + headerBarH + 54} numerator="a + b" denominator="c" fontSize={13} barWidth={44} fill={bandAdd.accentText} fontFamily={palette.bodyFont} />
        </g>

        <line
          x1={x + width * 0.5}
          y1={bandsTop + headerBarH + 10}
          x2={x + width * 0.5}
          y2={bandsTop + addH - 10}
          stroke={bandAdd.border}
          strokeWidth={0.85}
        />

        {/* Right: different denominators */}
        <text
          x={x + width * 0.75}
          y={centerTextY(bandsTop + headerBarH + 17, 9.5)}
          fill={bandAdd.accentText}
          fontFamily={palette.bodyFont}
          fontSize={9.5}
          fontWeight={700}
          textAnchor="middle"
          dominantBaseline="alphabetic"
        >
          Different Denominators
        </text>
        <g>
          <StackedFraction x={x + width * 0.58} y={bandsTop + headerBarH + 49} numerator="a" denominator="b" fontSize={12.5} fill={palette.inkPrimary} fontFamily={palette.bodyFont} />
          <text x={x + width * 0.635} y={centerTextY(bandsTop + headerBarH + 49, 13.5)} fill={palette.inkPrimary} fontFamily={palette.bodyFont} fontSize={13.5} fontWeight={700} textAnchor="middle" dominantBaseline="alphabetic">+</text>
          <StackedFraction x={x + width * 0.69} y={bandsTop + headerBarH + 49} numerator="c" denominator="d" fontSize={12.5} fill={palette.inkPrimary} fontFamily={palette.bodyFont} />
          <text x={x + width * 0.745} y={centerTextY(bandsTop + headerBarH + 49, 13.5)} fill={palette.inkPrimary} fontFamily={palette.bodyFont} fontSize={13.5} fontWeight={700} textAnchor="middle" dominantBaseline="alphabetic">=</text>
          <StackedFraction x={x + width * 0.865} y={bandsTop + headerBarH + 49} numerator="(a×d) + (b×c)" denominator="b × d" fontSize={11.5} barWidth={82} fill={bandAdd.accentText} fontFamily={palette.bodyFont} />
        </g>
        <text
          x={x + width * 0.75}
          y={centerTextY(bandsTop + addH - 14, 8.2)}
          fill={palette.inkSecondary}
          fontFamily={palette.bodyFont}
          fontSize={8.2}
          fontWeight={600}
          textAnchor="middle"
          dominantBaseline="alphabetic"
        >
          Make sure denominators match before adding
        </text>
      </g>

      {/* BAND 2: SUBTRACTION */}
      {(() => {
        const subTop = bandsTop + addH + sectionGap;
        return (
          <g>
            <rect
              x={x}
              y={subTop}
              width={width}
              height={subH}
              rx={8}
              fill={bandSub.tint}
              stroke={bandSub.border}
              strokeWidth={0.9}
            />
            <rect
              x={x}
              y={subTop}
              width={width}
              height={headerBarH}
              rx={8}
              fill={palette.isInkSaver ? '#EDEDED' : bandSub.solid}
              stroke={palette.isInkSaver ? '#111111' : 'none'}
              strokeWidth={palette.isInkSaver ? 0.8 : 0}
            />
            <text
              x={x + width / 2}
              y={centerTextY(subTop + headerBarH / 2, 10.5)}
              fill={palette.isInkSaver ? '#111111' : bandSub.onSolid}
              fontFamily={palette.bodyFont}
              fontSize={10.5}
              fontWeight={700}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              SUBTRACTION
            </text>

            <text
              x={x + width * 0.25}
              y={centerTextY(subTop + headerBarH + 17, 9.5)}
              fill={bandSub.accentText}
              fontFamily={palette.bodyFont}
              fontSize={9.5}
              fontWeight={700}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              Same Denominators
            </text>
            <g>
              <StackedFraction x={x + width * 0.13} y={subTop + headerBarH + 54} numerator="a" denominator="c" fontSize={13} fill={palette.inkPrimary} fontFamily={palette.bodyFont} />
              <text x={x + width * 0.19} y={centerTextY(subTop + headerBarH + 54, 14)} fill={palette.inkPrimary} fontFamily={palette.bodyFont} fontSize={14} fontWeight={700} textAnchor="middle" dominantBaseline="alphabetic">−</text>
              <StackedFraction x={x + width * 0.25} y={subTop + headerBarH + 54} numerator="b" denominator="c" fontSize={13} fill={palette.inkPrimary} fontFamily={palette.bodyFont} />
              <text x={x + width * 0.31} y={centerTextY(subTop + headerBarH + 54, 14)} fill={palette.inkPrimary} fontFamily={palette.bodyFont} fontSize={14} fontWeight={700} textAnchor="middle" dominantBaseline="alphabetic">=</text>
              <StackedFraction x={x + width * 0.39} y={subTop + headerBarH + 54} numerator="a − b" denominator="c" fontSize={13} barWidth={44} fill={bandSub.accentText} fontFamily={palette.bodyFont} />
            </g>

            <line
              x1={x + width * 0.5}
              y1={subTop + headerBarH + 10}
              x2={x + width * 0.5}
              y2={subTop + subH - 10}
              stroke={bandSub.border}
              strokeWidth={0.85}
            />

            <text
              x={x + width * 0.75}
              y={centerTextY(subTop + headerBarH + 17, 9.5)}
              fill={bandSub.accentText}
              fontFamily={palette.bodyFont}
              fontSize={9.5}
              fontWeight={700}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              Different Denominators
            </text>
            <g>
              <StackedFraction x={x + width * 0.58} y={subTop + headerBarH + 49} numerator="a" denominator="b" fontSize={12.5} fill={palette.inkPrimary} fontFamily={palette.bodyFont} />
              <text x={x + width * 0.635} y={centerTextY(subTop + headerBarH + 49, 13.5)} fill={palette.inkPrimary} fontFamily={palette.bodyFont} fontSize={13.5} fontWeight={700} textAnchor="middle" dominantBaseline="alphabetic">−</text>
              <StackedFraction x={x + width * 0.69} y={subTop + headerBarH + 49} numerator="c" denominator="d" fontSize={12.5} fill={palette.inkPrimary} fontFamily={palette.bodyFont} />
              <text x={x + width * 0.745} y={centerTextY(subTop + headerBarH + 49, 13.5)} fill={palette.inkPrimary} fontFamily={palette.bodyFont} fontSize={13.5} fontWeight={700} textAnchor="middle" dominantBaseline="alphabetic">=</text>
              <StackedFraction x={x + width * 0.865} y={subTop + headerBarH + 49} numerator="(a×d) − (b×c)" denominator="b × d" fontSize={11.5} barWidth={82} fill={bandSub.accentText} fontFamily={palette.bodyFont} />
            </g>
            <text
              x={x + width * 0.75}
              y={centerTextY(subTop + subH - 14, 8.2)}
              fill={palette.inkSecondary}
              fontFamily={palette.bodyFont}
              fontSize={8.2}
              fontWeight={600}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              Convert to a common denominator first
            </text>
          </g>
        );
      })()}

      {/* BAND 3: MULTIPLICATION */}
      {(() => {
        const mulTop = bandsTop + addH + subH + sectionGap * 2;
        const eqCy = mulTop + headerBarH + (mulH - headerBarH) / 2;
        return (
          <g>
            <rect
              x={x}
              y={mulTop}
              width={width}
              height={mulH}
              rx={8}
              fill={bandMul.tint}
              stroke={bandMul.border}
              strokeWidth={0.9}
            />
            <rect
              x={x}
              y={mulTop}
              width={width}
              height={headerBarH}
              rx={8}
              fill={palette.isInkSaver ? '#EDEDED' : bandMul.solid}
              stroke={palette.isInkSaver ? '#111111' : 'none'}
              strokeWidth={palette.isInkSaver ? 0.8 : 0}
            />
            <text
              x={x + width / 2}
              y={centerTextY(mulTop + headerBarH / 2, 10.5)}
              fill={palette.isInkSaver ? '#111111' : bandMul.onSolid}
              fontFamily={palette.bodyFont}
              fontSize={10.5}
              fontWeight={700}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              MULTIPLICATION
            </text>

            <StackedFraction x={x + 60} y={eqCy} numerator="a" denominator="b" fontSize={13.5} fill={palette.inkPrimary} fontFamily={palette.bodyFont} />
            <text x={x + 92} y={centerTextY(eqCy, 15)} fill={palette.inkPrimary} fontFamily={palette.bodyFont} fontSize={15} fontWeight={700} textAnchor="middle" dominantBaseline="alphabetic">×</text>
            <StackedFraction x={x + 124} y={eqCy} numerator="c" denominator="d" fontSize={13.5} fill={palette.inkPrimary} fontFamily={palette.bodyFont} />
            <text x={x + 158} y={centerTextY(eqCy, 15)} fill={palette.inkPrimary} fontFamily={palette.bodyFont} fontSize={15} fontWeight={700} textAnchor="middle" dominantBaseline="alphabetic">=</text>
            <StackedFraction x={x + 206} y={eqCy} numerator="a × c" denominator="b × d" fontSize={13.5} barWidth={48} fill={bandMul.accentText} fontFamily={palette.bodyFont} />

            {/* Right rule callout */}
            <rect
              x={x + width - 226}
              y={mulTop + headerBarH + 10}
              width={212}
              height={mulH - headerBarH - 20}
              rx={6}
              fill={palette.isInkSaver ? '#FFFFFF' : bandMul.solid}
              stroke={palette.isInkSaver ? '#111111' : 'none'}
              strokeWidth={palette.isInkSaver ? 0.9 : 0}
            />
            <text
              x={x + width - 120}
              y={centerTextY(eqCy - 7, 8.8)}
              fill={palette.isInkSaver ? '#111111' : bandMul.onSolid}
              fontFamily={palette.bodyFont}
              fontSize={8.8}
              fontWeight={700}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              Multiply straight across
            </text>
            <text
              x={x + width - 120}
              y={centerTextY(eqCy + 8, 8.3)}
              fill={palette.isInkSaver ? '#333333' : bandMul.onSolid}
              fontFamily={palette.bodyFont}
              fontSize={8.3}
              fontWeight={400}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              Simplify final fraction when possible
            </text>
          </g>
        );
      })()}

      {/* BAND 4: DIVISION */}
      {(() => {
        const divTop = bandsTop + addH + subH + mulH + sectionGap * 3;
        const eqCy = divTop + headerBarH + (divH - headerBarH) / 2;
        return (
          <g>
            <rect
              x={x}
              y={divTop}
              width={width}
              height={divH}
              rx={8}
              fill={bandDiv.tint}
              stroke={bandDiv.border}
              strokeWidth={0.9}
            />
            <rect
              x={x}
              y={divTop}
              width={width}
              height={headerBarH}
              rx={8}
              fill={palette.isInkSaver ? '#EDEDED' : bandDiv.solid}
              stroke={palette.isInkSaver ? '#111111' : 'none'}
              strokeWidth={palette.isInkSaver ? 0.8 : 0}
            />
            <text
              x={x + width / 2}
              y={centerTextY(divTop + headerBarH / 2, 10.5)}
              fill={palette.isInkSaver ? '#111111' : bandDiv.onSolid}
              fontFamily={palette.bodyFont}
              fontSize={10.5}
              fontWeight={700}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              DIVISION (MULTIPLY BY RECIPROCAL)
            </text>

            <StackedFraction x={x + 36} y={eqCy} numerator="a" denominator="b" fontSize={13} fill={palette.inkPrimary} fontFamily={palette.bodyFont} />
            <text x={x + 62} y={centerTextY(eqCy, 14.5)} fill={bandDiv.accentText} fontFamily={palette.bodyFont} fontSize={14.5} fontWeight={700} textAnchor="middle" dominantBaseline="alphabetic">÷</text>
            <StackedFraction x={x + 88} y={eqCy} numerator="c" denominator="d" fontSize={13} fill={palette.inkPrimary} fontFamily={palette.bodyFont} />
            <text x={x + 114} y={centerTextY(eqCy, 14.5)} fill={palette.inkPrimary} fontFamily={palette.bodyFont} fontSize={14.5} fontWeight={700} textAnchor="middle" dominantBaseline="alphabetic">=</text>
            <StackedFraction x={x + 140} y={eqCy} numerator="a" denominator="b" fontSize={13} fill={palette.inkPrimary} fontFamily={palette.bodyFont} />
            <text x={x + 166} y={centerTextY(eqCy, 14.5)} fill={bandDiv.accentText} fontFamily={palette.bodyFont} fontSize={14.5} fontWeight={700} textAnchor="middle" dominantBaseline="alphabetic">×</text>
            <StackedFraction x={x + 192} y={eqCy} numerator="d" denominator="c" fontSize={13} fill={bandDiv.accentText} fontFamily={palette.bodyFont} />
            <text x={x + 218} y={centerTextY(eqCy, 14.5)} fill={palette.inkPrimary} fontFamily={palette.bodyFont} fontSize={14.5} fontWeight={700} textAnchor="middle" dominantBaseline="alphabetic">=</text>
            <StackedFraction x={x + 258} y={eqCy} numerator="a × d" denominator="b × c" fontSize={13} barWidth={44} fill={bandDiv.accentText} fontFamily={palette.bodyFont} />

            {/* Right reciprocal rule callout */}
            <rect
              x={x + width - 204}
              y={divTop + headerBarH + 10}
              width={190}
              height={divH - headerBarH - 20}
              rx={6}
              fill={palette.isInkSaver ? '#FFFFFF' : bandDiv.solid}
              stroke={palette.isInkSaver ? '#111111' : 'none'}
              strokeWidth={palette.isInkSaver ? 0.9 : 0}
            />
            <text
              x={x + width - 109}
              y={centerTextY(eqCy - 14, 8.8)}
              fill={palette.isInkSaver ? '#111111' : bandDiv.onSolid}
              fontFamily={palette.bodyFont}
              fontSize={8.8}
              fontWeight={700}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              Keep · Change · Flip
            </text>
            <text
              x={x + width - 109}
              y={centerTextY(eqCy + 1, 8.1)}
              fill={palette.isInkSaver ? '#333333' : bandDiv.onSolid}
              fontFamily={palette.bodyFont}
              fontSize={8.1}
              fontWeight={400}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              Turn the second fraction upside
            </text>
            <text
              x={x + width - 109}
              y={centerTextY(eqCy + 14, 8.1)}
              fill={palette.isInkSaver ? '#333333' : bandDiv.onSolid}
              fontFamily={palette.bodyFont}
              fontSize={8.1}
              fontWeight={400}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              down (reciprocal), then multiply.
            </text>
          </g>
        );
      })()}
    </g>
  );
}

/* ============================================================================
 * POSTER 5: COMPARING FRACTIONS
 * ========================================================================== */
function ComparingPoster({ x, y, width, height, palette }: PosterBodyProps) {
  const gap = 14;
  const cardH = (height - gap * 3) / 4;
  const headerH = 24;

  const cards = [
    { id: 'common-den', title: 'COMMON DENOMINATORS', bandIdx: 0, badge: 'COMPARE NUMERATORS' },
    { id: 'common-num', title: 'COMMON NUMERATORS', bandIdx: 2, badge: 'COMPARE DENOMINATORS' },
    { id: 'find-cd', title: 'FIND A COMMON DENOMINATOR', bandIdx: 3, badge: 'CONVERT TO EQUIVALENT' },
    { id: 'benchmark', title: 'USE A BENCHMARK (1/2)', bandIdx: 5, badge: 'COMPARE TO ONE HALF' },
  ] as const;

  return (
    <g>
      {cards.map((card, idx) => {
        const band = palette.bands[card.bandIdx];
        const cardY = y + idx * (cardH + gap);
        const bodyCy = cardY + headerH + (cardH - headerH) / 2;
        const pieR = Math.min(28, (cardH - headerH) * 0.34);

        return (
          <g key={card.id}>
            <rect
              x={x}
              y={cardY}
              width={width}
              height={cardH}
              rx={9}
              fill={band.tint}
              stroke={band.border}
              strokeWidth={0.95}
            />
            <rect
              x={x}
              y={cardY}
              width={width}
              height={headerH}
              rx={9}
              fill={palette.isInkSaver ? '#EDEDED' : band.solid}
              stroke={palette.isInkSaver ? '#111111' : 'none'}
              strokeWidth={palette.isInkSaver ? 0.85 : 0}
            />
            <text
              x={x + width / 2}
              y={centerTextY(cardY + headerH / 2, 10.8)}
              fill={palette.isInkSaver ? '#111111' : band.onSolid}
              fontFamily={palette.bodyFont}
              fontSize={10.8}
              fontWeight={700}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              {card.title}
            </text>

            {/* Right-bottom strategy tag */}
            <rect
              x={x + width - 144}
              y={cardY + cardH - 28}
              width={132}
              height={19}
              rx={4}
              fill={palette.isInkSaver ? '#FFFFFF' : band.solid}
              stroke={palette.isInkSaver ? '#111111' : 'none'}
              strokeWidth={palette.isInkSaver ? 0.85 : 0}
            />
            <text
              x={x + width - 78}
              y={centerTextY(cardY + cardH - 18.5, 7.8)}
              fill={palette.isInkSaver ? '#111111' : band.onSolid}
              fontFamily={palette.bodyFont}
              fontSize={7.8}
              fontWeight={700}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              {card.badge}
            </text>

            {/* Card 1: Common Denominators */}
            {card.id === 'common-den' ? (
              <g>
                <text
                  x={x + 20}
                  y={centerTextY(bodyCy - 8, 10.5)}
                  fill={palette.inkPrimary}
                  fontFamily={palette.bodyFont}
                  fontSize={10.5}
                  fontWeight={700}
                  dominantBaseline="alphabetic"
                >
                  More pieces =
                </text>
                <text
                  x={x + 20}
                  y={centerTextY(bodyCy + 9, 10)}
                  fill={palette.inkSecondary}
                  fontFamily={palette.bodyFont}
                  fontSize={10}
                  fontWeight={500}
                  dominantBaseline="alphabetic"
                >
                  larger fraction
                </text>

                <PieModel
                  cx={x + 158}
                  cy={bodyCy}
                  r={pieR}
                  numerator={2}
                  denominator={3}
                  fillColor={palette.isInkSaver ? '#C8C8C8' : band.solid}
                  emptyColor={palette.pieEmptyFill}
                  strokeColor={palette.pieStroke}
                />
                <StackedFraction x={x + 212} y={bodyCy} numerator={2} denominator={3} fontSize={16} fill={band.accentText} fontFamily={palette.bodyFont} />
                <text x={x + 250} y={centerTextY(bodyCy, 22)} fill={palette.inkPrimary} fontFamily={palette.bodyFont} fontSize={22} fontWeight={700} textAnchor="middle" dominantBaseline="alphabetic">&gt;</text>
                <StackedFraction x={x + 288} y={bodyCy} numerator={1} denominator={3} fontSize={16} fill={palette.inkPrimary} fontFamily={palette.bodyFont} />
                <PieModel
                  cx={x + 342}
                  cy={bodyCy}
                  r={pieR}
                  numerator={1}
                  denominator={3}
                  fillColor={palette.isInkSaver ? '#C8C8C8' : band.solid}
                  emptyColor={palette.pieEmptyFill}
                  strokeColor={palette.pieStroke}
                />
              </g>
            ) : null}

            {/* Card 2: Common Numerators */}
            {card.id === 'common-num' ? (
              <g>
                <text
                  x={x + 20}
                  y={centerTextY(bodyCy - 8, 10.5)}
                  fill={palette.inkPrimary}
                  fontFamily={palette.bodyFont}
                  fontSize={10.5}
                  fontWeight={700}
                  dominantBaseline="alphabetic"
                >
                  Smaller bottom =
                </text>
                <text
                  x={x + 20}
                  y={centerTextY(bodyCy + 9, 10)}
                  fill={palette.inkSecondary}
                  fontFamily={palette.bodyFont}
                  fontSize={10}
                  fontWeight={500}
                  dominantBaseline="alphabetic"
                >
                  bigger slices
                </text>

                <PieModel
                  cx={x + 158}
                  cy={bodyCy}
                  r={pieR}
                  numerator={5}
                  denominator={6}
                  fillColor={palette.isInkSaver ? '#C8C8C8' : band.solid}
                  emptyColor={palette.pieEmptyFill}
                  strokeColor={palette.pieStroke}
                />
                <StackedFraction x={x + 212} y={bodyCy} numerator={5} denominator={6} fontSize={16} fill={band.accentText} fontFamily={palette.bodyFont} />
                <text x={x + 250} y={centerTextY(bodyCy, 22)} fill={palette.inkPrimary} fontFamily={palette.bodyFont} fontSize={22} fontWeight={700} textAnchor="middle" dominantBaseline="alphabetic">&gt;</text>
                <StackedFraction x={x + 288} y={bodyCy} numerator={5} denominator={9} fontSize={16} fill={palette.inkPrimary} fontFamily={palette.bodyFont} />
                <PieModel
                  cx={x + 342}
                  cy={bodyCy}
                  r={pieR}
                  numerator={5}
                  denominator={9}
                  fillColor={palette.isInkSaver ? '#C8C8C8' : band.solid}
                  emptyColor={palette.pieEmptyFill}
                  strokeColor={palette.pieStroke}
                />
              </g>
            ) : null}

            {/* Card 3: Find a Common Denominator */}
            {card.id === 'find-cd' ? (
              <g>
                <StackedFraction x={x + 76} y={bodyCy} numerator={2} denominator={4} fontSize={17} fill={palette.inkPrimary} fontFamily={palette.bodyFont} />
                <text x={x + 114} y={centerTextY(bodyCy, 22)} fill={band.accentText} fontFamily={palette.bodyFont} fontSize={22} fontWeight={700} textAnchor="middle" dominantBaseline="alphabetic">&lt;</text>
                <StackedFraction x={x + 152} y={bodyCy} numerator={4} denominator={6} fontSize={17} fill={palette.inkPrimary} fontFamily={palette.bodyFont} />

                {/* Conversion arrow */}
                <text
                  x={x + 214}
                  y={centerTextY(bodyCy - 12, 8.8)}
                  fill={palette.inkMuted}
                  fontFamily={palette.bodyFont}
                  fontSize={8.8}
                  fontWeight={700}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  LCD = 12
                </text>
                <line
                  x1={x + 188}
                  y1={bodyCy + 2}
                  x2={x + 236}
                  y2={bodyCy + 2}
                  stroke={band.accentText}
                  strokeWidth={1.6}
                />
                <polygon
                  points={`${x + 234},${bodyCy - 2.5} ${x + 234},${bodyCy + 6.5} ${x + 242},${bodyCy + 2}`}
                  fill={band.accentText}
                />

                {/* Equivalent comparison */}
                <StackedFraction x={x + 278} y={bodyCy} numerator={6} denominator={12} fontSize={16} fill={palette.inkPrimary} fontFamily={palette.bodyFont} />
                <text x={x + 314} y={centerTextY(bodyCy, 20)} fill={band.accentText} fontFamily={palette.bodyFont} fontSize={20} fontWeight={700} textAnchor="middle" dominantBaseline="alphabetic">&lt;</text>
                <StackedFraction x={x + 350} y={bodyCy} numerator={8} denominator={12} fontSize={16} fill={band.accentText} fontFamily={palette.bodyFont} />
              </g>
            ) : null}

            {/* Card 4: Benchmark 1/2 */}
            {card.id === 'benchmark' ? (
              <g>
                {/* Visual bar strips against 1/2 dashed line */}
                {(() => {
                  const stripX = x + 22;
                  const stripW = 148;
                  const barH = 18;
                  const topBarY = bodyCy - 24;
                  const botBarY = bodyCy + 8;
                  const halfX = stripX + stripW / 2;

                  return (
                    <g>
                      {/* 2/5 strip */}
                      {Array.from({ length: 5 }, (_, i) => (
                        <rect
                          key={`b5-${i}`}
                          x={stripX + i * (stripW / 5)}
                          y={topBarY}
                          width={stripW / 5 - 1.5}
                          height={barH}
                          rx={2}
                          fill={
                            i < 2
                              ? palette.isInkSaver
                                ? '#BFBFBF'
                                : band.solid
                              : '#FFFFFF'
                          }
                          stroke={palette.pieStroke}
                          strokeWidth={0.85}
                        />
                      ))}

                      {/* 5/8 strip */}
                      {Array.from({ length: 8 }, (_, i) => (
                        <rect
                          key={`b8-${i}`}
                          x={stripX + i * (stripW / 8)}
                          y={botBarY}
                          width={stripW / 8 - 1.5}
                          height={barH}
                          rx={2}
                          fill={
                            i < 5
                              ? palette.isInkSaver
                                ? '#BFBFBF'
                                : band.solid
                              : '#FFFFFF'
                          }
                          stroke={palette.pieStroke}
                          strokeWidth={0.85}
                        />
                      ))}

                      {/* Benchmark 1/2 vertical dashed line */}
                      <line
                        x1={halfX}
                        y1={topBarY - 6}
                        x2={halfX}
                        y2={botBarY + barH + 14}
                        stroke={palette.inkPrimary}
                        strokeWidth={1.3}
                        strokeDasharray="3 2.5"
                      />
                      <text
                        x={halfX}
                        y={centerTextY(botBarY + barH + 22, 8.5)}
                        fill={palette.inkPrimary}
                        fontFamily={palette.bodyFont}
                        fontSize={8.5}
                        fontWeight={700}
                        textAnchor="middle"
                        dominantBaseline="alphabetic"
                      >
                        1/2 Benchmark
                      </text>
                    </g>
                  );
                })()}

                {/* Inequality */}
                <StackedFraction x={x + 222} y={bodyCy - 4} numerator={2} denominator={5} fontSize={17} fill={palette.inkPrimary} fontFamily={palette.bodyFont} />
                <text x={x + 260} y={centerTextY(bodyCy - 4, 22)} fill={band.accentText} fontFamily={palette.bodyFont} fontSize={22} fontWeight={700} textAnchor="middle" dominantBaseline="alphabetic">&lt;</text>
                <StackedFraction x={x + 298} y={bodyCy - 4} numerator={5} denominator={8} fontSize={17} fill={band.accentText} fontFamily={palette.bodyFont} />

                <text
                  x={x + 260}
                  y={centerTextY(bodyCy + 28, 8.5)}
                  fill={palette.inkSecondary}
                  fontFamily={palette.bodyFont}
                  fontSize={8.5}
                  fontWeight={600}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  2/5 is less than 1/2 · 5/8 is greater than 1/2
                </text>
              </g>
            ) : null}
          </g>
        );
      })}
    </g>
  );
}

/* ============================================================================
 * POSTER 6: FRACTION WALL
 * ========================================================================== */
function FractionWallPoster({ x, y, width, height, palette, form }: PosterBodyProps) {
  const maxDen = form.wallMaxDenominator;
  const denominators = Array.from({ length: maxDen }, (_, idx) => idx + 1);
  const gapY = maxDen >= 12 ? 6 : 8;
  const showDivCol = form.showDivisionNotes;
  const divColW = showDivCol ? 44 : 0;
  const wallW = width - divColW;
  const rowH = (height - gapY * (denominators.length - 1)) / denominators.length;

  return (
    <g>
      {denominators.map((den, rowIdx) => {
        const rowY = y + rowIdx * (rowH + gapY);
        const cy = rowY + rowH / 2;
        const gapX = den >= 10 ? 2.2 : 3.2;
        const cellW = (wallW - gapX * (den - 1)) / den;
        const rowColor = palette.wallColors[rowIdx % palette.wallColors.length];
        const fontSize =
          den >= 11 ? 8.6 : den >= 9 ? 9.5 : den >= 7 ? 10.5 : 12;

        return (
          <g key={`wall-${den}`}>
            {Array.from({ length: den }, (_, segIdx) => {
              const cellX = x + segIdx * (cellW + gapX);
              const fill = palette.isInkSaver
                ? rowIdx % 2 === 0
                  ? '#F3F3F3'
                  : '#FFFFFF'
                : rowColor;
              const textFill = palette.isInkSaver ? '#111111' : '#FFFFFF';

              return (
                <g key={`wall-${den}-${segIdx}`}>
                  <rect
                    x={cellX}
                    y={rowY}
                    width={cellW}
                    height={rowH}
                    rx={3.5}
                    fill={fill}
                    stroke={palette.isInkSaver ? '#222222' : 'none'}
                    strokeWidth={palette.isInkSaver ? 0.9 : 0}
                  />
                  <StackedFraction
                    x={cellX + cellW / 2}
                    y={cy}
                    numerator={1}
                    denominator={den}
                    fontSize={fontSize}
                    fill={textFill}
                    barWidth={Math.min(cellW - 5, fontSize * 1.45)}
                    fontFamily={palette.bodyFont}
                  />
                </g>
              );
            })}

            {showDivCol ? (
              <text
                x={x + width - 2}
                y={centerTextY(cy, 8.8)}
                fill={palette.inkMuted}
                fontFamily={palette.monoFont}
                fontSize={8.8}
                fontWeight={600}
                textAnchor="end"
                dominantBaseline="alphabetic"
              >
                {`1÷${den}`}
              </text>
            ) : null}
          </g>
        );
      })}
    </g>
  );
}

/* ============================================================================
 * POSTER 7: SIMPLIFYING FRACTIONS (GCF & DIVISION)
 * ========================================================================== */
function SimplifyingPoster({ x, y, width, height, palette, form }: PosterBodyProps) {
  const num = form.simplifyNumerator;
  const den = form.simplifyDenominator;
  const reduced = reduceFraction(num, den);
  const gcf = reduced.gcf;

  const gap = 16;
  const step1H = height * 0.54;
  const step2H = height - step1H - gap;
  const headerH = 26;

  const band1 = palette.bands[0];
  const band2 = palette.bands[5];

  const step1Y = y;
  const step2Y = y + step1H + gap;

  const leftFracX = x + width * 0.21;
  const tChart1X = x + width * 0.56;
  const tChart2X = x + width * 0.83;
  const tChartTopY = step1Y + headerH + 34;

  const step2Cy = step2Y + headerH + (step2H - headerH) * 0.5;

  return (
    <g>
      {/* STEP 1 CARD */}
      <rect
        x={x}
        y={step1Y}
        width={width}
        height={step1H}
        rx={10}
        fill={band1.tint}
        stroke={band1.border}
        strokeWidth={1}
      />
      <rect
        x={x}
        y={step1Y}
        width={width}
        height={headerH}
        rx={10}
        fill={palette.isInkSaver ? '#EDEDED' : band1.solid}
        stroke={palette.isInkSaver ? '#111111' : 'none'}
        strokeWidth={palette.isInkSaver ? 0.9 : 0}
      />
      <text
        x={x + width / 2}
        y={centerTextY(step1Y + headerH / 2, 11.5)}
        fill={palette.isInkSaver ? '#111111' : band1.onSolid}
        fontFamily={palette.bodyFont}
        fontSize={11.5}
        fontWeight={700}
        textAnchor="middle"
        dominantBaseline="alphabetic"
      >
        STEP 1 · FIND THE GREATEST COMMON FACTOR (GCF)
      </text>

      <text
        x={x + width / 2}
        y={centerTextY(step1Y + headerH + 18, 9.8)}
        fill={palette.inkSecondary}
        fontFamily={palette.bodyFont}
        fontSize={9.8}
        fontWeight={500}
        textAnchor="middle"
        dominantBaseline="alphabetic"
      >
        List all factor pairs for both the numerator and denominator, then find the largest factor they share.
      </text>

      {/* Large Starting Fraction */}
      <StackedFraction
        x={leftFracX}
        y={step1Y + headerH + (step1H - headerH) * 0.52}
        numerator={num}
        denominator={den}
        fontSize={44}
        barWidth={80}
        fill={palette.inkPrimary}
        fontFamily={palette.bodyFont}
      />
      <text
        x={leftFracX}
        y={centerTextY(step1Y + step1H - 22, 9.5)}
        fill={band1.accentText}
        fontFamily={palette.bodyFont}
        fontSize={9.5}
        fontWeight={700}
        textAnchor="middle"
        dominantBaseline="alphabetic"
      >
        {gcf > 1 ? `Shared GCF = ${gcf}` : 'GCF = 1 (Already Simplest)'}
      </text>

      {/* Dual Factor T-Charts */}
      <FactorTChart
        cx={tChart1X}
        topY={tChartTopY}
        value={num}
        gcf={gcf}
        colWidth={34}
        rowHeight={22}
        inkColor={palette.inkPrimary}
        accentFill={band1.solid}
        accentTextFill={band1.onSolid}
        isInkSaver={palette.isInkSaver}
        fontFamily={palette.bodyFont}
      />
      <FactorTChart
        cx={tChart2X}
        topY={tChartTopY}
        value={den}
        gcf={gcf}
        colWidth={34}
        rowHeight={22}
        inkColor={palette.inkPrimary}
        accentFill={band1.solid}
        accentTextFill={band1.onSolid}
        isInkSaver={palette.isInkSaver}
        fontFamily={palette.bodyFont}
      />

      {/* STEP 2 CARD */}
      <rect
        x={x}
        y={step2Y}
        width={width}
        height={step2H}
        rx={10}
        fill={band2.tint}
        stroke={band2.border}
        strokeWidth={1}
      />
      <rect
        x={x}
        y={step2Y}
        width={width}
        height={headerH}
        rx={10}
        fill={palette.isInkSaver ? '#EDEDED' : band2.solid}
        stroke={palette.isInkSaver ? '#111111' : 'none'}
        strokeWidth={palette.isInkSaver ? 0.9 : 0}
      />
      <text
        x={x + width / 2}
        y={centerTextY(step2Y + headerH / 2, 11.5)}
        fill={palette.isInkSaver ? '#111111' : band2.onSolid}
        fontFamily={palette.bodyFont}
        fontSize={11.5}
        fontWeight={700}
        textAnchor="middle"
        dominantBaseline="alphabetic"
      >
        STEP 2 · DIVIDE NUMERATOR &amp; DENOMINATOR BY THE GCF
      </text>

      <text
        x={x + width / 2}
        y={centerTextY(step2Y + headerH + 18, 9.8)}
        fill={palette.inkSecondary}
        fontFamily={palette.bodyFont}
        fontSize={9.8}
        fontWeight={500}
        textAnchor="middle"
        dominantBaseline="alphabetic"
      >
        Dividing top and bottom by the same number keeps the fraction value equal while reducing to simplest form.
      </text>

      {/* Big Division Reduction Equation */}
      <StackedFraction
        x={x + width * 0.21}
        y={step2Cy + 8}
        numerator={num}
        denominator={den}
        fontSize={34}
        barWidth={64}
        fill={palette.inkPrimary}
        fontFamily={palette.bodyFont}
      />

      {/* ÷ GCF on top and bottom */}
      <text
        x={x + width * 0.37}
        y={centerTextY(step2Cy - 14, 18)}
        fill={band2.accentText}
        fontFamily={palette.bodyFont}
        fontSize={18}
        fontWeight={700}
        textAnchor="middle"
        dominantBaseline="alphabetic"
      >
        {`÷ ${gcf}`}
      </text>
      <text
        x={x + width * 0.37}
        y={centerTextY(step2Cy + 30, 18)}
        fill={band2.accentText}
        fontFamily={palette.bodyFont}
        fontSize={18}
        fontWeight={700}
        textAnchor="middle"
        dominantBaseline="alphabetic"
      >
        {`÷ ${gcf}`}
      </text>

      {/* Equals */}
      <text
        x={x + width * 0.51}
        y={centerTextY(step2Cy + 8, 36)}
        fill={palette.inkPrimary}
        fontFamily={palette.bodyFont}
        fontSize={36}
        fontWeight={700}
        textAnchor="middle"
        dominantBaseline="alphabetic"
      >
        =
      </text>

      {/* Simplest Form Result */}
      <StackedFraction
        x={x + width * 0.67}
        y={step2Cy + 8}
        numerator={reduced.numerator}
        denominator={reduced.denominator}
        fontSize={36}
        barWidth={64}
        fill={band2.accentText}
        fontFamily={palette.bodyFont}
      />

      {/* Visual Pie Confirmation on Right */}
      <PieModel
        cx={x + width * 0.86}
        cy={step2Cy + 6}
        r={32}
        numerator={reduced.numerator}
        denominator={reduced.denominator}
        fillColor={palette.isInkSaver ? '#C8C8C8' : band2.solid}
        emptyColor={palette.pieEmptyFill}
        strokeColor={palette.pieStroke}
        strokeWidth={1.2}
      />
      <text
        x={x + width * 0.67}
        y={centerTextY(step2Y + step2H - 18, 9.5)}
        fill={band2.accentText}
        fontFamily={palette.bodyFont}
        fontSize={9.5}
        fontWeight={700}
        textAnchor="middle"
        dominantBaseline="alphabetic"
      >
        SIMPLEST FORM
      </text>
    </g>
  );
}

/* ============================================================================
 * POSTER 8: TYPES OF FRACTIONS
 * ========================================================================== */
function TypesOfFractionsPoster({
  x,
  y,
  width,
  height,
  palette,
  form,
}: PosterBodyProps) {
  const gap = 14;
  const colW = (width - gap) / 2;
  const rowH = (height - gap) / 2;
  const headerH = 26;

  const bandProper = palette.bands[0];
  const bandImproper = palette.bands[2];
  const bandMixed = palette.bands[3];
  const bandEquiv = palette.bands[5];

  const q1X = x;
  const q1Y = y;
  const q2X = x + colW + gap;
  const q2Y = y;
  const q3X = x;
  const q3Y = y + rowH + gap;
  const q4X = x + colW + gap;
  const q4Y = y + rowH + gap;

  return (
    <g>
      {/* QUADRANT 1: PROPER FRACTION */}
      <g>
        <rect x={q1X} y={q1Y} width={colW} height={rowH} rx={9} fill={bandProper.tint} stroke={bandProper.border} strokeWidth={0.95} />
        <rect x={q1X} y={q1Y} width={colW} height={headerH} rx={9} fill={palette.isInkSaver ? '#EDEDED' : bandProper.solid} stroke={palette.isInkSaver ? '#111111' : 'none'} strokeWidth={palette.isInkSaver ? 0.85 : 0} />
        <text x={q1X + colW / 2} y={centerTextY(q1Y + headerH / 2, 10.5)} fill={palette.isInkSaver ? '#111111' : bandProper.onSolid} fontFamily={palette.bodyFont} fontSize={10.5} fontWeight={700} textAnchor="middle" dominantBaseline="alphabetic">
          PROPER FRACTION
        </text>
        <text x={q1X + colW / 2} y={centerTextY(q1Y + headerH + 17, 9)} fill={palette.inkSecondary} fontFamily={palette.bodyFont} fontSize={9} fontWeight={600} textAnchor="middle" dominantBaseline="alphabetic">
          The numerator is smaller than the
        </text>
        <text x={q1X + colW / 2} y={centerTextY(q1Y + headerH + 29, 9)} fill={palette.inkSecondary} fontFamily={palette.bodyFont} fontSize={9} fontWeight={600} textAnchor="middle" dominantBaseline="alphabetic">
          denominator (value is less than 1).
        </text>

        {[
          { n: 1, d: 2 },
          { n: 3, d: 4 },
          { n: 5, d: 8 },
        ].map((ex, i) => {
          const itemY = q1Y + headerH + 66 + i * ((rowH - headerH - 70) / 3);
          return (
            <g key={`prop-${ex.n}-${ex.d}`}>
              <StackedFraction
                x={q1X + colW * 0.32}
                y={itemY}
                numerator={ex.n}
                denominator={ex.d}
                fontSize={16}
                fill={bandProper.accentText}
                fontFamily={palette.bodyFont}
              />
              <PieModel
                cx={q1X + colW * 0.65}
                cy={itemY}
                r={24}
                numerator={ex.n}
                denominator={ex.d}
                fillColor={palette.isInkSaver ? '#C8C8C8' : bandProper.solid}
                emptyColor={palette.pieEmptyFill}
                strokeColor={palette.pieStroke}
              />
            </g>
          );
        })}
      </g>

      {/* QUADRANT 2: IMPROPER FRACTION */}
      <g>
        <rect x={q2X} y={q2Y} width={colW} height={rowH} rx={9} fill={bandImproper.tint} stroke={bandImproper.border} strokeWidth={0.95} />
        <rect x={q2X} y={q2Y} width={colW} height={headerH} rx={9} fill={palette.isInkSaver ? '#EDEDED' : bandImproper.solid} stroke={palette.isInkSaver ? '#111111' : 'none'} strokeWidth={palette.isInkSaver ? 0.85 : 0} />
        <text x={q2X + colW / 2} y={centerTextY(q2Y + headerH / 2, 10.5)} fill={palette.isInkSaver ? '#111111' : bandImproper.onSolid} fontFamily={palette.bodyFont} fontSize={10.5} fontWeight={700} textAnchor="middle" dominantBaseline="alphabetic">
          IMPROPER FRACTION
        </text>
        <text x={q2X + colW / 2} y={centerTextY(q2Y + headerH + 17, 9)} fill={palette.inkSecondary} fontFamily={palette.bodyFont} fontSize={9} fontWeight={600} textAnchor="middle" dominantBaseline="alphabetic">
          The numerator is greater than or
        </text>
        <text x={q2X + colW / 2} y={centerTextY(q2Y + headerH + 29, 9)} fill={palette.inkSecondary} fontFamily={palette.bodyFont} fontSize={9} fontWeight={600} textAnchor="middle" dominantBaseline="alphabetic">
          equal to the denominator (value ≥ 1).
        </text>

        {[
          { n: 9, d: 5, pies: [5, 4] },
          { n: 3, d: 2, pies: [2, 1] },
          { n: 9, d: 4, pies: [4, 4, 1] },
        ].map((ex, i) => {
          const itemY = q2Y + headerH + 66 + i * ((rowH - headerH - 70) / 3);
          const pieR = ex.pies.length === 3 ? 19 : 22;
          return (
            <g key={`imp-${ex.n}-${ex.d}`}>
              <StackedFraction
                x={q2X + 36}
                y={itemY}
                numerator={ex.n}
                denominator={ex.d}
                fontSize={16}
                fill={bandImproper.accentText}
                fontFamily={palette.bodyFont}
              />
              {ex.pies.map((shaded, pIdx) => (
                <PieModel
                  key={`imp-p-${i}-${pIdx}`}
                  cx={q2X + 94 + pIdx * (pieR * 2 + 7)}
                  cy={itemY}
                  r={pieR}
                  numerator={shaded}
                  denominator={ex.d}
                  fillColor={palette.isInkSaver ? '#C8C8C8' : bandImproper.solid}
                  emptyColor={palette.pieEmptyFill}
                  strokeColor={palette.pieStroke}
                />
              ))}
            </g>
          );
        })}
      </g>

      {/* QUADRANT 3: MIXED NUMBER */}
      <g>
        <rect x={q3X} y={q3Y} width={colW} height={rowH} rx={9} fill={bandMixed.tint} stroke={bandMixed.border} strokeWidth={0.95} />
        <rect x={q3X} y={q3Y} width={colW} height={headerH} rx={9} fill={palette.isInkSaver ? '#EDEDED' : bandMixed.solid} stroke={palette.isInkSaver ? '#111111' : 'none'} strokeWidth={palette.isInkSaver ? 0.85 : 0} />
        <text x={q3X + colW / 2} y={centerTextY(q3Y + headerH / 2, 10.5)} fill={palette.isInkSaver ? '#111111' : bandMixed.onSolid} fontFamily={palette.bodyFont} fontSize={10.5} fontWeight={700} textAnchor="middle" dominantBaseline="alphabetic">
          MIXED NUMBER
        </text>
        <text x={q3X + colW / 2} y={centerTextY(q3Y + headerH + 17, 9)} fill={palette.inkSecondary} fontFamily={palette.bodyFont} fontSize={9} fontWeight={600} textAnchor="middle" dominantBaseline="alphabetic">
          A combination of a whole number
        </text>
        <text x={q3X + colW / 2} y={centerTextY(q3Y + headerH + 29, 9)} fill={palette.inkSecondary} fontFamily={palette.bodyFont} fontSize={9} fontWeight={600} textAnchor="middle" dominantBaseline="alphabetic">
          and a proper fraction.
        </text>

        {/* Example 1: 2 2/3 */}
        {(() => {
          const r1Y = q3Y + headerH + 74;
          const r2Y = q3Y + headerH + 166;
          return (
            <g>
              <StackedFraction
                x={q3X + colW / 2}
                y={r1Y - 12}
                whole={2}
                numerator={2}
                denominator={3}
                fontSize={14}
                fill={bandMixed.accentText}
                fontFamily={palette.bodyFont}
              />
              {[3, 3, 2].map((shaded, idx) => (
                <PieModel
                  key={`mix1-${idx}`}
                  cx={q3X + colW / 2 - 48 + idx * 48}
                  cy={r1Y + 26}
                  r={19}
                  numerator={shaded}
                  denominator={3}
                  fillColor={palette.isInkSaver ? '#C8C8C8' : bandMixed.solid}
                  emptyColor={palette.pieEmptyFill}
                  strokeColor={palette.pieStroke}
                />
              ))}

              <StackedFraction
                x={q3X + colW / 2}
                y={r2Y - 12}
                whole={3}
                numerator={1}
                denominator={2}
                fontSize={14}
                fill={bandMixed.accentText}
                fontFamily={palette.bodyFont}
              />
              {[2, 2, 2, 1].map((shaded, idx) => (
                <PieModel
                  key={`mix2-${idx}`}
                  cx={q3X + colW / 2 - 66 + idx * 44}
                  cy={r2Y + 26}
                  r={17}
                  numerator={shaded}
                  denominator={2}
                  fillColor={palette.isInkSaver ? '#C8C8C8' : bandMixed.solid}
                  emptyColor={palette.pieEmptyFill}
                  strokeColor={palette.pieStroke}
                />
              ))}

              {form.showDivisionNotes ? (
                <text
                  x={q3X + colW / 2}
                  y={centerTextY(q3Y + rowH - 13, 8.2)}
                  fill={palette.inkMuted}
                  fontFamily={palette.monoFont}
                  fontSize={8.2}
                  fontWeight={600}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  Divide to convert: 8 ÷ 3 = 2 R 2 → 2 2/3
                </text>
              ) : null}
            </g>
          );
        })()}
      </g>

      {/* QUADRANT 4: EQUIVALENT FRACTIONS */}
      <g>
        <rect x={q4X} y={q4Y} width={colW} height={rowH} rx={9} fill={bandEquiv.tint} stroke={bandEquiv.border} strokeWidth={0.95} />
        <rect x={q4X} y={q4Y} width={colW} height={headerH} rx={9} fill={palette.isInkSaver ? '#EDEDED' : bandEquiv.solid} stroke={palette.isInkSaver ? '#111111' : 'none'} strokeWidth={palette.isInkSaver ? 0.85 : 0} />
        <text x={q4X + colW / 2} y={centerTextY(q4Y + headerH / 2, 10.5)} fill={palette.isInkSaver ? '#111111' : bandEquiv.onSolid} fontFamily={palette.bodyFont} fontSize={10.5} fontWeight={700} textAnchor="middle" dominantBaseline="alphabetic">
          EQUIVALENT FRACTIONS
        </text>
        <text x={q4X + colW / 2} y={centerTextY(q4Y + headerH + 17, 9)} fill={palette.inkSecondary} fontFamily={palette.bodyFont} fontSize={9} fontWeight={600} textAnchor="middle" dominantBaseline="alphabetic">
          Different fractions that represent
        </text>
        <text x={q4X + colW / 2} y={centerTextY(q4Y + headerH + 29, 9)} fill={palette.inkSecondary} fontFamily={palette.bodyFont} fontSize={9} fontWeight={600} textAnchor="middle" dominantBaseline="alphabetic">
          the exact same amount of a whole.
        </text>

        {[
          { n1: 1, d1: 2, n2: 2, d2: 4 },
          { n1: 1, d1: 3, n2: 2, d2: 6 },
        ].map((pair, idx) => {
          const itemY = q4Y + headerH + 86 + idx * 96;
          return (
            <g key={`eq-${pair.d1}-${pair.d2}`}>
              <PieModel
                cx={q4X + colW * 0.28}
                cy={itemY - 12}
                r={22}
                numerator={pair.n1}
                denominator={pair.d1}
                fillColor={palette.isInkSaver ? '#C8C8C8' : bandEquiv.solid}
                emptyColor={palette.pieEmptyFill}
                strokeColor={palette.pieStroke}
              />
              <StackedFraction
                x={q4X + colW * 0.28}
                y={itemY + 28}
                numerator={pair.n1}
                denominator={pair.d1}
                fontSize={13}
                fill={palette.inkPrimary}
                fontFamily={palette.bodyFont}
              />

              <text
                x={q4X + colW * 0.5}
                y={centerTextY(itemY - 12, 20)}
                fill={bandEquiv.accentText}
                fontFamily={palette.bodyFont}
                fontSize={20}
                fontWeight={700}
                textAnchor="middle"
                dominantBaseline="alphabetic"
              >
                =
              </text>

              <PieModel
                cx={q4X + colW * 0.72}
                cy={itemY - 12}
                r={22}
                numerator={pair.n2}
                denominator={pair.d2}
                fillColor={palette.isInkSaver ? '#C8C8C8' : bandEquiv.solid}
                emptyColor={palette.pieEmptyFill}
                strokeColor={palette.pieStroke}
              />
              <StackedFraction
                x={q4X + colW * 0.72}
                y={itemY + 28}
                numerator={pair.n2}
                denominator={pair.d2}
                fontSize={13}
                fill={bandEquiv.accentText}
                fontFamily={palette.bodyFont}
              />
            </g>
          );
        })}
      </g>
    </g>
  );
}

/* ============================================================================
 * DISPATCHER
 * ========================================================================== */
export function renderPosterContent(
  posterId: PosterId,
  props: PosterBodyProps
): React.ReactElement {
  switch (posterId) {
    case 'converting':
      return <ConvertingPoster {...props} />;
    case 'fdp':
      return <FractionsDecimalsPercentPoster {...props} />;
    case 'operations':
      return <FractionOperationsPoster {...props} />;
    case 'rules':
      return <FractionsRulesPoster {...props} />;
    case 'comparing':
      return <ComparingPoster {...props} />;
    case 'wall':
      return <FractionWallPoster {...props} />;
    case 'simplifying':
      return <SimplifyingPoster {...props} />;
    case 'types':
      return <TypesOfFractionsPoster {...props} />;
  }
}
