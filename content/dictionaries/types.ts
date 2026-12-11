import type enJson from '@/content/i18n/en.json';

export type SiteDictionary = typeof enJson;
export type OriginSlugKey = keyof SiteDictionary['origins']['items'];
export type OriginDictionaryItem = SiteDictionary['origins']['items'][OriginSlugKey];
export type FaqDictionaryItem = SiteDictionary['faqItems'][number];
