import type { GradePresetId, PosterId, WallDepth } from '../types/print';

export interface PosterDefinition {
  id: PosterId;
  title: string;
  shortTitle: string;
  summary: string;
  divisionCore: boolean;
}

export const POSTER_DEFINITIONS: PosterDefinition[] = [
  {
    id: 'converting',
    title: 'CONVERTING FRACTIONS',
    shortTitle: 'Converting Fractions',
    summary: 'Fraction, decimal & percent step conversions',
    divisionCore: true,
  },
  {
    id: 'fdp',
    title: 'FRACTIONS, DECIMALS & PERCENTAGES',
    shortTitle: 'Fractions, Decimals & %',
    summary: 'Visual pies, bars, decimals & percent equivalents',
    divisionCore: false,
  },
  {
    id: 'operations',
    title: 'FRACTION OPERATIONS',
    shortTitle: 'Fraction Operations & Division',
    summary: 'Add, subtract, multiply & Keep–Change–Flip divide',
    divisionCore: true,
  },
  {
    id: 'rules',
    title: 'FRACTIONS & DIVISION RULES',
    shortTitle: 'Fractions & Division Rules',
    summary: 'Numerator/denominator anatomy & formula reference',
    divisionCore: true,
  },
  {
    id: 'comparing',
    title: 'COMPARING FRACTIONS',
    shortTitle: 'Comparing Fractions',
    summary: 'Common denominators, numerators & 1/2 benchmark',
    divisionCore: false,
  },
  {
    id: 'wall',
    title: 'FRACTION WALL',
    shortTitle: 'Fraction Wall',
    summary: 'Equivalent unit fraction strips from 1 whole down',
    divisionCore: false,
  },
  {
    id: 'simplifying',
    title: 'SIMPLIFYING FRACTIONS',
    shortTitle: 'Simplifying Fractions (GCF)',
    summary: 'Factor T-charts & dividing by the Greatest Common Factor',
    divisionCore: true,
  },
  {
    id: 'types',
    title: 'TYPES OF FRACTIONS',
    shortTitle: 'Types of Fractions',
    summary: 'Proper, improper, mixed numbers & equivalents',
    divisionCore: false,
  },
];

export const ALL_POSTER_IDS: PosterId[] = POSTER_DEFINITIONS.map((p) => p.id);

export const DIVISION_CORE_POSTER_IDS: PosterId[] = POSTER_DEFINITIONS.filter(
  (p) => p.divisionCore
).map((p) => p.id);

export interface GradePresetConfig {
  id: GradePresetId;
  label: string;
  shortLabel: string;
  classroomLabel: string;
  simplifyNumerator: number;
  simplifyDenominator: number;
  divNumA: number;
  divDenA: number;
  divNumB: number;
  divDenB: number;
  wallMaxDenominator: WallDepth;
}

export const GRADE_PRESETS: Record<GradePresetId, GradePresetConfig> = {
  'grades-3-4': {
    id: 'grades-3-4',
    label: 'Grades 3–4 (Intro)',
    shortLabel: 'Grades 3–4',
    classroomLabel: 'Grades 3–4 Math Reference · Fractions & Division',
    simplifyNumerator: 6,
    simplifyDenominator: 8,
    divNumA: 1,
    divDenA: 2,
    divNumB: 1,
    divDenB: 4,
    wallMaxDenominator: 8,
  },
  'grades-4-5': {
    id: 'grades-4-5',
    label: 'Grades 4–5 (Core)',
    shortLabel: 'Grades 4–5',
    classroomLabel: 'Grades 4–5 Math Reference · Fractions & Division',
    simplifyNumerator: 12,
    simplifyDenominator: 16,
    divNumA: 3,
    divDenA: 5,
    divNumB: 2,
    divDenB: 3,
    wallMaxDenominator: 10,
  },
  'grades-5-6': {
    id: 'grades-5-6',
    label: 'Grades 5–6 (Extended)',
    shortLabel: 'Grades 5–6',
    classroomLabel: 'Grades 5–6 Math Reference · Fractions & Division',
    simplifyNumerator: 18,
    simplifyDenominator: 24,
    divNumA: 4,
    divDenA: 7,
    divNumB: 2,
    divDenB: 5,
    wallMaxDenominator: 12,
  },
};

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function lcm(a: number, b: number): number {
  const x = Math.abs(Math.trunc(a));
  const y = Math.abs(Math.trunc(b));
  if (!x || !y) return 1;
  return (x / gcd(x, y)) * y;
}

export interface ReducedFraction {
  numerator: number;
  denominator: number;
  gcf: number;
}

export function reduceFraction(num: number, den: number): ReducedFraction {
  const safeDen = Math.max(1, Math.trunc(den));
  const safeNum = Math.max(0, Math.trunc(num));
  const g = gcd(safeNum, safeDen);
  return {
    numerator: safeNum / g,
    denominator: safeDen / g,
    gcf: g,
  };
}

export interface FactorPair {
  left: number;
  right: number;
}

export function getFactorPairs(n: number): FactorPair[] {
  const value = Math.max(1, Math.trunc(n));
  const pairs: FactorPair[] = [];
  const limit = Math.floor(Math.sqrt(value));
  for (let i = 1; i <= limit; i += 1) {
    if (value % i === 0) {
      pairs.push({ left: i, right: value / i });
    }
  }
  return pairs;
}

export function getAllFactors(n: number): number[] {
  const pairs = getFactorPairs(n);
  const factors = new Set<number>();
  for (const pair of pairs) {
    factors.add(pair.left);
    factors.add(pair.right);
  }
  return Array.from(factors).sort((a, b) => a - b);
}

export interface DivisionCalculation {
  numA: number;
  denA: number;
  numB: number;
  denB: number;
  flipNum: number;
  flipDen: number;
  rawNum: number;
  rawDen: number;
  reducedNum: number;
  reducedDen: number;
  gcf: number;
  wholePart: number;
  remNum: number;
}

export function computeFractionDivision(
  numA: number,
  denA: number,
  numB: number,
  denB: number
): DivisionCalculation {
  const safeNumA = Math.max(1, Math.trunc(numA));
  const safeDenA = Math.max(1, Math.trunc(denA));
  const safeNumB = Math.max(1, Math.trunc(numB));
  const safeDenB = Math.max(1, Math.trunc(denB));

  const flipNum = safeDenB;
  const flipDen = safeNumB;
  const rawNum = safeNumA * flipNum;
  const rawDen = safeDenA * flipDen;
  const reduced = reduceFraction(rawNum, rawDen);
  const wholePart = Math.floor(reduced.numerator / reduced.denominator);
  const remNum = reduced.numerator % reduced.denominator;

  return {
    numA: safeNumA,
    denA: safeDenA,
    numB: safeNumB,
    denB: safeDenB,
    flipNum,
    flipDen,
    rawNum,
    rawDen,
    reducedNum: reduced.numerator,
    reducedDen: reduced.denominator,
    gcf: reduced.gcf,
    wholePart,
    remNum,
  };
}

/**
 * Generates an SVG arc path for a circular sector starting at 12 o'clock (-90 deg)
 * moving clockwise from startDeg to endDeg.
 */
export function describeSectorPath(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number
): string {
  const sweep = endDeg - startDeg;
  const startRad = ((startDeg - 90) * Math.PI) / 180;
  const endRad = ((endDeg - 90) * Math.PI) / 180;
  const x1 = cx + r * Math.cos(startRad);
  const y1 = cy + r * Math.sin(startRad);
  const x2 = cx + r * Math.cos(endRad);
  const y2 = cy + r * Math.sin(endRad);
  const largeArcFlag = sweep > 180 ? 1 : 0;

  return `M ${cx.toFixed(2)} ${cy.toFixed(2)} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 ${largeArcFlag} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
}

export function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  const rounded = Math.trunc(num);
  if (rounded < min) return min;
  if (rounded > max) return max;
  return rounded;
}

export function clampText(text: string, maxChars: number): string {
  const cleaned = text.trim();
  if (cleaned.length <= maxChars) {
    return cleaned;
  }
  return `${cleaned.slice(0, maxChars - 1).trimEnd()}…`;
}
