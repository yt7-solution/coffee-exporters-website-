export type LotProcess = 'Washed' | 'Natural' | string;
export type LotStatus = 'available' | 'limited' | 'sold_out';

export interface GreenCoffeeLot {
  id: string;
  origin: string;
  originSlug: string;
  process: LotProcess;
  grade: string;
  cropYear: string;
  cupScore: string;
  moq: string;
  status: LotStatus;
  published?: boolean;
  updatedAt?: string;
}

export const STANDARD_LOT_MOQ = '1 x 20ft container (about 19.2 t, 320 x 60 kg bags)';

export function toOriginSlug(origin: string): string {
  const normalized = origin.trim().toLowerCase().replace(/\s+/g, '-');
  if (normalized === 'sidama') {
    return 'sidamo';
  }
  return normalized;
}

export function normalizeLotStatus(status: unknown): LotStatus {
  const val = typeof status === 'string' ? status.trim().toLowerCase() : '';
  if (val === 'limited') return 'limited';
  if (val === 'sold_out' || val === 'sold out') return 'sold_out';
  return 'available';
}

export function formatLotStatusLabel(status: LotStatus): string {
  if (status === 'limited') return 'Limited';
  if (status === 'sold_out') return 'Sold out';
  return 'Available';
}

export const FALLBACK_LOTS: GreenCoffeeLot[] = [
  {
    id: 'BR-26-YIR01',
    origin: 'Yirgacheffe',
    originSlug: 'yirgacheffe',
    process: 'Washed',
    grade: 'Grade 1',
    cropYear: '2025/26',
    cupScore: '87.5 (sample)',
    moq: STANDARD_LOT_MOQ,
    status: 'available',
    published: true,
  },
  {
    id: 'BR-26-GUJ02',
    origin: 'Guji',
    originSlug: 'guji',
    process: 'Natural',
    grade: 'Grade 1',
    cropYear: '2025/26',
    cupScore: '88.0 (sample)',
    moq: STANDARD_LOT_MOQ,
    status: 'limited',
    published: true,
  },
  {
    id: 'BR-26-SID03',
    origin: 'Sidamo',
    originSlug: 'sidamo',
    process: 'Washed',
    grade: 'Grade 2',
    cropYear: '2025/26',
    cupScore: '86.0 (sample)',
    moq: STANDARD_LOT_MOQ,
    status: 'available',
    published: true,
  },
  {
    id: 'BR-26-LIM04',
    origin: 'Limu',
    originSlug: 'limu',
    process: 'Washed',
    grade: 'Grade 2',
    cropYear: '2025/26',
    cupScore: '85.5 (sample)',
    moq: STANDARD_LOT_MOQ,
    status: 'available',
    published: true,
  },
  {
    id: 'BR-26-HAR05',
    origin: 'Harrar',
    originSlug: 'harrar',
    process: 'Natural',
    grade: 'Grade 3',
    cropYear: '2025/26',
    cupScore: '85.0 (sample)',
    moq: STANDARD_LOT_MOQ,
    status: 'limited',
    published: true,
  },
  {
    id: 'BR-26-JIM06',
    origin: 'Jimma',
    originSlug: 'jimma',
    process: 'Natural',
    grade: 'Grade 4',
    cropYear: '2025/26',
    cupScore: '83.5 (sample)',
    moq: STANDARD_LOT_MOQ,
    status: 'available',
    published: true,
  },
];
