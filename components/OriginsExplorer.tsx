import type { SiteDictionary } from '@/content/dictionaries/types';
import { getEthiopiaMapData } from '@/lib/ethiopia-map';
import { ORIGIN_IMAGES } from '@/lib/images';
import { getLocalizedOrigins, type OriginSlug } from '@/lib/origins';
import { type Locale } from '@/lib/site.config';
import {
  OriginsRingClient,
  type OriginRingCardItem,
} from '@/components/OriginsRingClient';

interface OriginsExplorerProps {
  locale: Locale;
  dict: SiteDictionary;
}

const AMHARIC_NAMES: Record<OriginSlug, string> = {
  sidamo: 'ሲዳሞ',
  guji: 'ጉጂ',
  yirgacheffe: 'ይርጋጨፌ',
  jimma: 'ጅማ',
  limu: 'ሊሙ',
  harrar: 'ሐረር',
  kaffa: 'ካፋ',
  nekemte: 'ነቀምቴ',
};

const LATIN_NAMES: Record<OriginSlug, string> = {
  sidamo: 'Sidamo',
  guji: 'Guji',
  yirgacheffe: 'Yirgacheffe',
  jimma: 'Jimma',
  limu: 'Limu',
  harrar: 'Harrar',
  kaffa: 'Kaffa',
  nekemte: 'Nekemte',
};

function resolveOriginCardImage(rawUrl: string): string | null {
  if (!rawUrl || rawUrl.startsWith('PASTE_')) {
    return null;
  }
  if (/\bw_\d+\b/.test(rawUrl)) {
    return rawUrl.replace(/\bw_\d+\b/, 'w_600');
  }
  return rawUrl;
}

export function OriginsExplorer({ locale, dict }: OriginsExplorerProps) {
  const origins = getLocalizedOrigins(dict);
  const mapData = getEthiopiaMapData();
  const explorerDict = dict.home.originsExplorer;

  const items: OriginRingCardItem[] = origins.map((origin) => {
    const slug = origin.slug as OriginSlug;
    const configuredName = explorerDict.regionNames[slug] ?? origin.name;
    const secondaryLabel =
      locale === 'am' ? LATIN_NAMES[slug] : AMHARIC_NAMES[slug];

    return {
      slug,
      name: configuredName,
      secondaryLabel,
      oneLineFlavor: origin.oneLineFlavor,
      altitude: origin.altitude,
      process: origin.process,
      imageUrl: resolveOriginCardImage(ORIGIN_IMAGES[slug]),
    };
  });

  return (
    <OriginsRingClient
      locale={locale}
      isRtl={locale === 'ar'}
      items={items}
      mapData={mapData}
      labels={{
        eyebrow: explorerDict.eyebrow,
        heading: explorerDict.heading,
        allProfilesLink: explorerDict.allProfilesLink,
        viewOriginCta: explorerDict.viewOriginCta,
        prevOriginAria: explorerDict.prevOriginAria,
        nextOriginAria: explorerDict.nextOriginAria,
        ringAriaLabel: explorerDict.ringAriaLabel,
        mapAriaLabel: explorerDict.mapAriaLabel,
        focusOriginPrefix: explorerDict.focusOriginPrefix,
        pauseRotationAria: explorerDict.pauseRotationAria,
        playRotationAria: explorerDict.playRotationAria,
        dragHint: explorerDict.dragHint,
      }}
    />
  );
}
