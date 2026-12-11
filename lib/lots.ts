import { unstable_cache } from 'next/cache';
import {
  FALLBACK_LOTS,
  type GreenCoffeeLot,
  normalizeLotStatus,
  STANDARD_LOT_MOQ,
  toOriginSlug,
} from './lots-shared';
import { createAnonServerClient } from './supabase/server';

export * from './lots-shared';
export const CURRENT_LOTS: GreenCoffeeLot[] = FALLBACK_LOTS;

interface SupabaseLotRow {
  id: string;
  origin: string;
  process: string;
  grade: string;
  crop_year: string;
  cup_score: string | number | null;
  moq: string | null;
  status: string;
  published: boolean;
  updated_at: string | null;
}

async function fetchPublishedLotsFromSupabase(): Promise<GreenCoffeeLot[]> {
  const supabase = createAnonServerClient();
  if (!supabase) {
    return FALLBACK_LOTS;
  }

  try {
    const { data, error } = await supabase
      .from('lots')
      .select('id, origin, process, grade, crop_year, cup_score, moq, status, published, updated_at')
      .eq('published', true)
      .order('updated_at', { ascending: false });

    if (error || !data) {
      return FALLBACK_LOTS;
    }

    return (data as SupabaseLotRow[]).map((row) => ({
      id: row.id,
      origin: row.origin,
      originSlug: toOriginSlug(row.origin),
      process: row.process,
      grade: row.grade,
      cropYear: row.crop_year,
      cupScore: row.cup_score !== null && row.cup_score !== undefined ? String(row.cup_score) : '-',
      moq: row.moq || STANDARD_LOT_MOQ,
      status: normalizeLotStatus(row.status),
      published: Boolean(row.published),
      updatedAt: row.updated_at ?? undefined,
    }));
  } catch {
    return FALLBACK_LOTS;
  }
}

export const getPublishedLots = unstable_cache(
  fetchPublishedLotsFromSupabase,
  ['published-lots'],
  {
    revalidate: 300,
    tags: ['lots'],
  }
);
