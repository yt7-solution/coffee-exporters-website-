export interface OriginSpecSheet {
  altitude: string;
  process: string;
  typicalGrade: string;
  screenSize: string;
  moisture: string;
  harvestSeason: string;
  packaging: string;
}

export interface OriginFaqItem {
  question: string;
  answer: string;
}

export interface OriginProfile {
  slug: string;
  name: string;
  region: string;
  oneLineFlavor: string;
  altitude: string;
  process: string;
  lastUpdated: string;
  lastUpdatedLabel: string;
  relatedSlugs: string[];
  summary: string;
  specs: OriginSpecSheet;
  flavorNotes: string[];
  faqs: OriginFaqItem[];
}

export const ETHIOPIAN_ORIGINS: OriginProfile[] = [
  {
    slug: 'sidamo',
    name: 'Sidamo',
    region: 'Sidama Region, Southern Highlands',
    oneLineFlavor: 'Ripe berry, spiced cocoa, and bright lemon acidity.',
    altitude: '1,750 - 2,200 m',
    process: 'Washed & Natural',
    lastUpdated: '2026-12-01',
    lastUpdatedLabel: 'December 1, 2026',
    relatedSlugs: ['guji', 'yirgacheffe', 'limu'],
    summary:
      'Grown across fertile volcanic soils in southern Ethiopia, Sidamo delivers balanced sweetness and vibrant berry character suited to both filter roasts and espresso blends. Smallholder lots from Bensa, Dale, and Aleta Wondo are separated at partner stations for consistent screen size and cup clarity.',
    specs: {
      altitude: '1,750 - 2,200 m',
      process: 'Washed & Natural',
      typicalGrade: 'Grade 1, Grade 2 (Washed); Grade 1, Grade 3, Grade 4 (Natural)',
      screenSize: 'Screen 14 - 16',
      moisture: '10.5% - 11.5%',
      harvestSeason: 'November - January',
      packaging: '60 kg jute bags with GrainPro or Ecotact liner',
    },
    flavorNotes: ['Blackberry jam', 'Sweet lemon', 'Milk chocolate', 'Cane sugar', 'Black tea'],
    faqs: [
      {
        question: 'Which Sidamo sub-districts produce the highest-scoring washed lots?',
        answer:
          'High-elevation stations in Bensa and Bona Zuria consistently yield clean, citrus-driven Grade 1 washed lots due to cool nighttime temperatures above 2,000 meters.',
      },
      {
        question: 'Are Sidamo natural lots available in both Grade 1 and commercial Grade 4?',
        answer:
          'Yes. We offer hand-sorted Grade 1 natural lots for single-origin programs alongside cleaned Grade 4 naturals used widely in European and Middle Eastern espresso blends.',
      },
      {
        question: 'When do first-crop Sidamo containers typically leave Djibouti?',
        answer:
          'Early washed lots complete dry milling in late January, with first FOB Djibouti departures scheduled from February onward.',
      },
    ],
  },
  {
    slug: 'guji',
    name: 'Guji',
    region: 'Guji Zone, Oromia Region',
    oneLineFlavor: 'Stone fruit, jasmine blossom, and syrupy bergamot.',
    altitude: '1,900 - 2,280 m',
    process: 'Washed, Natural & Anaerobic',
    lastUpdated: '2026-12-01',
    lastUpdatedLabel: 'December 1, 2026',
    relatedSlugs: ['sidamo', 'yirgacheffe', 'kaffa'],
    summary:
      'Guji borders Sidama and Yirgacheffe yet stands apart with dense forest shade, red clay-loam soils, and late-maturing heirloom cherries. Lots from Hambela, Uraga, and Shakiso are prized by specialty roasters for layered peach, floral aroma, and clean residual sweetness.',
    specs: {
      altitude: '1,900 - 2,280 m',
      process: 'Washed, Natural & Experimental',
      typicalGrade: 'Grade 1, Grade 2',
      screenSize: 'Screen 14 - 16',
      moisture: '10.4% - 11.3%',
      harvestSeason: 'November - February',
      packaging: '60 kg jute bags with hermetic inner liner (30 kg vacuum cartons on micro-lots)',
    },
    flavorNotes: ['White peach', 'Jasmine', 'Bergamot', 'Honeycomb', 'Clementine'],
    faqs: [
      {
        question: 'How long are Guji natural cherries dried on raised beds?',
        answer:
          'At elevations above 2,000 meters in Hambela and Uraga, whole cherries typically dry for 18 to 24 days on mesh tables with regular hand turning to protect cup cleanliness.',
      },
      {
        question: 'Can Guji lots be booked as single-washing-station micro-lots?',
        answer:
          'Yes. Individual day-lots from partner stations in Shakiso and Kercha can be consolidated inside a 20ft container alongside flagship Guji blends.',
      },
      {
        question: 'How do washed and natural Guji cup profiles differ?',
        answer:
          'Washed Guji highlights bergamot, jasmine, and crisp stone fruit, whereas natural Guji amplifies ripe mango, strawberry, and heavier cocoa body.',
      },
    ],
  },
  {
    slug: 'yirgacheffe',
    name: 'Yirgacheffe',
    region: 'Gedeo Zone, Southern Ethiopia',
    oneLineFlavor: 'White floral, bergamot tea, and crisp Meyer lemon.',
    altitude: '1,850 - 2,220 m',
    process: 'Washed & Natural',
    lastUpdated: '2026-12-01',
    lastUpdatedLabel: 'December 1, 2026',
    relatedSlugs: ['guji', 'sidamo', 'limu'],
    summary:
      'Yirgacheffe is Ethiopia’s benchmark washed coffee district, celebrated globally for delicate jasmine aromatics and tea-like structure. Grown under false-banana and indigenous shade trees across Gedeb, Kochere, and Wenago, every lot undergoes strict density table separation before export.',
    specs: {
      altitude: '1,850 - 2,220 m',
      process: 'Washed & Natural',
      typicalGrade: 'Grade 1, Grade 2',
      screenSize: 'Screen 14 - 15',
      moisture: '10.5% - 11.4%',
      harvestSeason: 'October - January',
      packaging: '60 kg jute bags with hermetic liner',
    },
    flavorNotes: ['Jasmine blossom', 'Bergamot', 'Meyer lemon', 'Apricot', 'Oolong tea'],
    faqs: [
      {
        question: 'Why are Yirgacheffe bean sizes often slightly smaller than Limu or Jimma?',
        answer:
          'Highland heirloom cultivars grown under dense canopy in Gedeo naturally produce compact, dense Screen 14-15 beans that retain concentrated aromatics during roasting.',
      },
      {
        question: 'Do you offer both Kochere and Gedeb origins separately?',
        answer:
          'Yes. When booking forward or spot Grade 1 lots, we identify the specific woreda and washing station on both the offer sample and bill of lading.',
      },
      {
        question: 'Is water-activity testing performed before Yirgacheffe shipment?',
        answer:
          'Every Grade 1 lot is checked for moisture (under 11.5%) and water activity prior to hermetic bagging to preserve floral aromatics through ocean transit.',
      },
    ],
  },
  {
    slug: 'jimma',
    name: 'Jimma',
    region: 'Jimma Zone, Southwestern Ethiopia',
    oneLineFlavor: 'Roasted almond, dark chocolate, and mild dried fig.',
    altitude: '1,500 - 1,950 m',
    process: 'Natural & Washed',
    lastUpdated: '2026-12-01',
    lastUpdatedLabel: 'December 1, 2026',
    relatedSlugs: ['limu', 'kaffa', 'nekemte'],
    summary:
      'Jimma represents Ethiopia’s largest western forest-coffee belt, supplying dependable, full-bodied commercial and high-commercial lots. Sun-dried naturals from Gera and Gomma offer low-acidity chocolate depth prized in espresso blends and traditional dark roasts.',
    specs: {
      altitude: '1,500 - 1,950 m',
      process: 'Natural (primary) & Washed',
      typicalGrade: 'Grade 4, Grade 5 (Natural); Grade 2 (Washed)',
      screenSize: 'Screen 14 - 17',
      moisture: '10.8% - 11.8%',
      harvestSeason: 'October - December',
      packaging: '60 kg standard jute bags (hermetic liner optional on request)',
    },
    flavorNotes: ['Dark chocolate', 'Roasted almond', 'Dried fig', 'Caramel', 'Mild spice'],
    faqs: [
      {
        question: 'What makes Jimma Grade 4 and Grade 5 popular for commercial roasters?',
        answer:
          'Jimma delivers consistent volume, round body, and sweet nutty notes at competitive FOB pricing, making it a reliable base component in espresso blends.',
      },
      {
        question: 'Are washed lots also milled in the Jimma region?',
        answer:
          'Yes. Stations in Gomma and Gera produce clean washed lots that exhibit softer stone-fruit acidity and cocoa sweetness.',
      },
      {
        question: 'What is the typical defect tolerance on export Grade 4 Jimma?',
        answer:
          'Grade 4 lots are machine-cleaned and color-sorted at our dry mill in Addis Ababa to meet ECX Grade 4 physical standards with zero primary taint.',
      },
    ],
  },
  {
    slug: 'limu',
    name: 'Limu',
    region: 'Limu Kossa & Enaria, Oromia',
    oneLineFlavor: 'Sweet spice, red grape, and rounded cocoa balance.',
    altitude: '1,550 - 1,980 m',
    process: 'Washed',
    lastUpdated: '2026-12-01',
    lastUpdatedLabel: 'December 1, 2026',
    relatedSlugs: ['jimma', 'kaffa', 'sidamo'],
    summary:
      'Cultivated across semi-forest estates in southwestern Ethiopia, Limu is predominantly wet-processed for clean acidity and winey stone-fruit complexity. Its balanced sweetness and medium body bridge bright southern washed coffees and heavier western profiles.',
    specs: {
      altitude: '1,550 - 1,980 m',
      process: 'Washed',
      typicalGrade: 'Grade 1, Grade 2',
      screenSize: 'Screen 15 - 17',
      moisture: '10.5% - 11.5%',
      harvestSeason: 'November - January',
      packaging: '60 kg jute bags with GrainPro or Ecotact liner',
    },
    flavorNotes: ['Red grape', 'Cardamom spice', 'Milk chocolate', 'Orange zest', 'Brown sugar'],
    faqs: [
      {
        question: 'Why is Limu predominantly exported as washed coffee?',
        answer:
          'Ample highland river access in Limu Kossa supports traditional wet fermentation and channel washing, yielding uniform green appearance and clean spiced sweetness.',
      },
      {
        question: 'How does Limu Grade 2 perform as a single-origin espresso?',
        answer:
          'Roasters favor washed Limu for single-origin espresso because its medium-high body and balanced grape-cocoa acidity extract smoothly without sharp astringency.',
      },
      {
        question: 'Can Limu be combined with Yirgacheffe in a mixed container?',
        answer:
          'Yes. Both regions mill through Addis Ababa on overlapping timelines, allowing mixed 20ft container consolidation.',
      },
    ],
  },
  {
    slug: 'harrar',
    name: 'Harrar',
    region: 'Eastern Highlands, Hararghe',
    oneLineFlavor: 'Wild blueberry, dark cacao, and warm cardamom.',
    altitude: '1,500 - 2,100 m',
    process: 'Natural',
    lastUpdated: '2026-12-01',
    lastUpdatedLabel: 'December 1, 2026',
    relatedSlugs: ['nekemte', 'jimma', 'guji'],
    summary:
      'Grown in arid mountain terraces across eastern Ethiopia, Harrar is one of the world’s oldest dry-processed coffee traditions. Distinct longberry and shortberry heirloom beans dry under crisp desert sun to produce unmistakable wild berry aromatics and velvety mocha body.',
    specs: {
      altitude: '1,500 - 2,100 m',
      process: 'Natural (Dry-Processed)',
      typicalGrade: 'Grade 3, Grade 4, Grade 1 Specialty',
      screenSize: 'Screen 14 - 18 (Longberry & Shortberry)',
      moisture: '10.0% - 11.2%',
      harvestSeason: 'October - January',
      packaging: '60 kg jute bags with hermetic liner',
    },
    flavorNotes: ['Wild blueberry', 'Dark cacao', 'Cardamom', 'Dried date', 'Red wine'],
    faqs: [
      {
        question: 'What is the difference between Harrar Longberry and Shortberry?',
        answer:
          'Longberry refers to elongated, larger-screen beans favored visually by traditional roasters, while Shortberry consists of smaller, dense beans that often cup with intense fruit concentration.',
      },
      {
        question: 'Why does Harrar green coffee often have a golden-yellowish tint?',
        answer:
          'Dry climate sun-drying in eastern Ethiopia gives natural Harrar beans a characteristic warm amber-green hue rather than the deep blue-green of washed coffees.',
      },
      {
        question: 'How do you manage defect sorting on dry-processed Harrar lots?',
        answer:
          'All Harrar export lots pass through gravity tables, electronic color sorters, and hand-picking belts in Addis Ababa before pre-shipment sample approval.',
      },
    ],
  },
  {
    slug: 'kaffa',
    name: 'Kaffa',
    region: 'Kaffa Biosphere Reserve, South West Region',
    oneLineFlavor: 'Forest honey, tamarind, and dark plum sweetness.',
    altitude: '1,650 - 2,100 m',
    process: 'Natural & Washed',
    lastUpdated: '2026-12-01',
    lastUpdatedLabel: 'December 1, 2026',
    relatedSlugs: ['jimma', 'limu', 'guji'],
    summary:
      'Recognized as the botanical birthplace of Coffea arabica, Kaffa’s shaded cloud forests host wild and semi-forest heirloom trees with rich genetic diversity. Partner cooperatives in Bonga and Gimbo harvest ripe cherries selectively for expressive plum, honey, and herbal complexity.',
    specs: {
      altitude: '1,650 - 2,100 m',
      process: 'Natural & Washed',
      typicalGrade: 'Grade 1, Grade 2 (Washed); Grade 1, Grade 3 (Natural)',
      screenSize: 'Screen 14 - 16',
      moisture: '10.6% - 11.5%',
      harvestSeason: 'November - January',
      packaging: '60 kg jute bags with GrainPro or Ecotact liner',
    },
    flavorNotes: ['Wildflower honey', 'Dark plum', 'Tamarind', 'Cocoa nib', 'Sweet herbal'],
    faqs: [
      {
        question: 'Are Kaffa lots harvested from wild forest coffee trees?',
        answer:
          'Most Kaffa lots come from semi-forest and garden smallholder plots within and around the Kaffa Biosphere zone, managed without synthetic inputs.',
      },
      {
        question: 'What documentation accompanies Kaffa forest-grown lots for EU buyers?',
        answer:
          'We assemble farm-group GPS polygon records and cooperative delivery receipts supporting European deforestation-free due diligence filings.',
      },
      {
        question: 'Which roast profile suits Kaffa natural micro-lots best?',
        answer:
          'A medium-light to medium development curve preserves Kaffa’s plum and forest-honey sweetness while smoothing out wild botanical aromatics.',
      },
    ],
  },
  {
    slug: 'nekemte',
    name: 'Nekemte',
    region: 'East Wollega Zone, Western Oromia',
    oneLineFlavor: 'Toasted hazelnut, mandarin peel, and clean cocoa.',
    altitude: '1,600 - 2,050 m',
    process: 'Natural & Washed',
    lastUpdated: '2026-12-01',
    lastUpdatedLabel: 'December 1, 2026',
    relatedSlugs: ['harrar', 'jimma', 'kaffa'],
    summary:
      'From the rolling hills of Wollega in western Ethiopia, Nekemte bridges fruity highland character with sturdy chocolate structure. Known for bold, elongated beans and vibrant citrus-fruit undertones, Nekemte excels in both single-origin filter offerings and balanced milk-beverage blends.',
    specs: {
      altitude: '1,600 - 2,050 m',
      process: 'Natural & Washed',
      typicalGrade: 'Grade 1, Grade 3, Grade 4 (Natural); Grade 2 (Washed)',
      screenSize: 'Screen 15 - 18',
      moisture: '10.5% - 11.5%',
      harvestSeason: 'November - February',
      packaging: '60 kg jute bags with optional hermetic inner liner',
    },
    flavorNotes: ['Mandarin peel', 'Toasted hazelnut', 'Cacao', 'Ripe apricot', 'Molasses'],
    faqs: [
      {
        question: 'How does Nekemte compare to Harrar in natural processing?',
        answer:
          'Both produce bold, long-shaped natural beans, though Nekemte generally shows brighter citrus-stone-fruit lift and hazelnut smoothness compared to Harrar’s heavier wild-berry spice.',
      },
      {
        question: 'Are large-screen Nekemte grades available for drum roasters?',
        answer:
          'Yes. Wollega cultivars naturally screen toward 15-18, giving uniform heat transfer in classic cast-iron drum roasters.',
      },
      {
        question: 'When can buyers request new-crop Nekemte offer samples?',
        answer:
          'Fresh-crop Nekemte offer samples typically become available from our Addis Ababa cupping lab starting in mid-January.',
      },
    ],
  },
];

export type OriginSlug =
  | 'sidamo'
  | 'guji'
  | 'yirgacheffe'
  | 'jimma'
  | 'limu'
  | 'harrar'
  | 'kaffa'
  | 'nekemte';

export const ORIGIN_SLUGS: readonly OriginSlug[] = [
  'sidamo',
  'guji',
  'yirgacheffe',
  'jimma',
  'limu',
  'harrar',
  'kaffa',
  'nekemte',
];

const ORIGIN_META_BY_SLUG: Record<
  OriginSlug,
  { lastUpdated: string; relatedSlugs: OriginSlug[] }
> = {
  sidamo: { lastUpdated: '2026-12-01', relatedSlugs: ['guji', 'yirgacheffe', 'limu'] },
  guji: { lastUpdated: '2026-12-01', relatedSlugs: ['sidamo', 'yirgacheffe', 'kaffa'] },
  yirgacheffe: { lastUpdated: '2026-12-01', relatedSlugs: ['guji', 'sidamo', 'limu'] },
  jimma: { lastUpdated: '2026-12-01', relatedSlugs: ['limu', 'kaffa', 'nekemte'] },
  limu: { lastUpdated: '2026-12-01', relatedSlugs: ['jimma', 'kaffa', 'sidamo'] },
  harrar: { lastUpdated: '2026-12-01', relatedSlugs: ['nekemte', 'jimma', 'guji'] },
  kaffa: { lastUpdated: '2026-12-01', relatedSlugs: ['jimma', 'limu', 'guji'] },
  nekemte: { lastUpdated: '2026-12-01', relatedSlugs: ['harrar', 'jimma', 'kaffa'] },
};

export function normalizeOriginSlug(slug: string): OriginSlug | null {
  const lower = slug.trim().toLowerCase();
  const normalized = lower === 'sidama' ? 'sidamo' : lower;
  return (ORIGIN_SLUGS as readonly string[]).includes(normalized)
    ? (normalized as OriginSlug)
    : null;
}

export function getOriginBySlug(slug: string): OriginProfile | undefined {
  const normalized = normalizeOriginSlug(slug);
  if (!normalized) {
    return undefined;
  }
  return ETHIOPIAN_ORIGINS.find((origin) => origin.slug === normalized);
}

export interface LocalizedOriginSource {
  origins: {
    items: Record<
      OriginSlug,
      {
        name: string;
        region: string;
        oneLineFlavor: string;
        altitude: string;
        process: string;
        lastUpdatedLabel: string;
        summary: string;
        specs: OriginSpecSheet;
        flavorNotes: readonly string[];
        faqs: readonly OriginFaqItem[];
      }
    >;
  };
}

export function getLocalizedOrigins(dict: LocalizedOriginSource): OriginProfile[] {
  return ORIGIN_SLUGS.map((slug) => {
    const item = dict.origins.items[slug];
    const meta = ORIGIN_META_BY_SLUG[slug];
    return {
      slug,
      name: item.name,
      region: item.region,
      oneLineFlavor: item.oneLineFlavor,
      altitude: item.altitude,
      process: item.process,
      lastUpdated: meta.lastUpdated,
      lastUpdatedLabel: item.lastUpdatedLabel,
      relatedSlugs: [...meta.relatedSlugs],
      summary: item.summary,
      specs: { ...item.specs },
      flavorNotes: [...item.flavorNotes],
      faqs: item.faqs.map((faq) => ({ ...faq })),
    };
  });
}

export function getLocalizedOriginBySlug(
  slug: string,
  dict: LocalizedOriginSource
): OriginProfile | undefined {
  const normalized = normalizeOriginSlug(slug);
  if (!normalized) {
    return undefined;
  }
  const item = dict.origins.items[normalized];
  const meta = ORIGIN_META_BY_SLUG[normalized];
  return {
    slug: normalized,
    name: item.name,
    region: item.region,
    oneLineFlavor: item.oneLineFlavor,
    altitude: item.altitude,
    process: item.process,
    lastUpdated: meta.lastUpdated,
    lastUpdatedLabel: item.lastUpdatedLabel,
    relatedSlugs: [...meta.relatedSlugs],
    summary: item.summary,
    specs: { ...item.specs },
    flavorNotes: [...item.flavorNotes],
    faqs: item.faqs.map((faq) => ({ ...faq })),
  };
}

export function getLocalizedOriginLabel(
  originName: string,
  originSlug: string,
  dict: LocalizedOriginSource
): string {
  const normalized = normalizeOriginSlug(originSlug) ?? normalizeOriginSlug(originName);
  if (!normalized) {
    return originName;
  }
  return dict.origins.items[normalized].name;
}
