export type LeadSource = 'website' | 'agent';
export type LeadType = 'rfq' | 'sample' | 'appointment' | 'chat';
export type LeadStatus = 'new' | 'replied' | 'quoted' | 'won' | 'lost';
export type LotStatusDb = 'available' | 'limited' | 'sold_out';

export interface LeadRecord {
  id: string;
  created_at: string;
  source: LeadSource | string;
  type: LeadType | string;
  name: string | null;
  company: string | null;
  email: string | null;
  phone: string | null;
  country: string | null;
  lot_id: string | null;
  details: Record<string, unknown> | null;
  status: LeadStatus | string;
  notes: string | null;
  external_ref: string | null;
}

export interface LotRecord {
  id: string;
  origin: string;
  process: string;
  grade: string;
  crop_year: string;
  cup_score: string | number | null;
  moq: string | null;
  status: LotStatusDb | string;
  published: boolean;
  updated_at: string | null;
}

export function isSafeHttpUrl(value: unknown): value is string {
  if (typeof value !== 'string') {
    return false;
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function escapeCsvCell(raw: unknown): string {
  const str = raw === null || raw === undefined ? '' : String(raw);
  const formulaSafe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  const escaped = formulaSafe.replace(/"/g, '""');
  return `"${escaped}"`;
}
