import enJson from '@/content/i18n/en.json';
import amJson from '@/content/i18n/am.json';
import arJson from '@/content/i18n/ar.json';
import deJson from '@/content/i18n/de.json';
import zhJson from '@/content/i18n/zh.json';
import type { SiteDictionary } from './dictionaries/types';
import type { Locale } from '@/lib/site.config';

export type {
  SiteDictionary,
  OriginSlugKey,
  OriginDictionaryItem,
  FaqDictionaryItem,
} from './dictionaries/types';

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function stripReviewFields(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(stripReviewFields);
  }
  if (isPlainObject(value)) {
    const cleaned: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value)) {
      if (key.endsWith('__review') || key === '_review' || key === '_reviewNotice') {
        continue;
      }
      cleaned[key] = stripReviewFields(entry);
    }
    return cleaned;
  }
  return value;
}

function deepMergeWithBase(base: unknown, override: unknown): unknown {
  if (override === undefined || override === null) {
    return base;
  }
  if (Array.isArray(base)) {
    if (!Array.isArray(override) || override.length === 0) {
      return base;
    }
    return override.map((item, idx) =>
      idx < base.length ? deepMergeWithBase(base[idx], item) : item
    );
  }
  if (isPlainObject(base) && isPlainObject(override)) {
    const result: Record<string, unknown> = { ...base };
    for (const [key, val] of Object.entries(override)) {
      result[key] = key in base ? deepMergeWithBase(base[key], val) : val;
    }
    return result;
  }
  return typeof override === 'string' && override.trim() === '' ? base : override;
}

const dictionaries: Record<Locale, SiteDictionary> = {
  en: enJson,
  am: deepMergeWithBase(enJson, stripReviewFields(amJson)) as SiteDictionary,
  ar: deepMergeWithBase(enJson, stripReviewFields(arJson)) as SiteDictionary,
  de: deepMergeWithBase(enJson, stripReviewFields(deJson)) as SiteDictionary,
  zh: deepMergeWithBase(enJson, stripReviewFields(zhJson)) as SiteDictionary,
};

export function getDictionary(locale: Locale): SiteDictionary {
  return dictionaries[locale] ?? dictionaries.en;
}
