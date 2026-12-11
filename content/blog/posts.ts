export interface BlogArticle {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  publishedAt: string;
  updatedAt: string;
  updatedAtLabel: string;
  category: string;
  readTime: string;
  author: {
    name: string;
    role: string;
  };
  summary: string;
  relatedOriginSlugs: string[];
  sections: Array<{
    heading: string;
    paragraphs: string[];
  }>;
}

export const BLOG_POSTS: BlogArticle[] = [
  {
    slug: 'ethiopian-coffee-grading-explained',
    title: 'Ethiopian Coffee Grading: From Defect Counts to Cup Evaluation',
    metaTitle: 'Ethiopian Coffee Grading Explained',
    metaDescription:
      'Learn how Ethiopian green coffee grades Grade 1 to 5 are assessed via defect counts, screen sizing, moisture checks, and cupping tests.',
    publishedAt: '2026-10-18',
    updatedAt: '2026-12-01',
    updatedAtLabel: 'December 1, 2026',
    category: 'Quality & Grading',
    readTime: '4 min read',
    author: {
      name: 'Mekdes Solomon',
      role: 'Head of Quality & Cupping Lab',
    },
    summary:
      'Ethiopian green coffee grades combine physical defect counts per 300-gram sample with screen sizing and moisture checks. Specialty Grade 1 and Grade 2 lots also pass export cupping calibration prior to contract approval.',
    relatedOriginSlugs: ['yirgacheffe', 'guji', 'sidamo'],
    sections: [
      {
        heading: 'Physical Defect Counts Come First',
        paragraphs: [
          'Every lot of Ethiopian green coffee receives an initial grade based on physical inspection of a 300-gram sample at the dry mill and export laboratory. Inspectors count primary defects such as full black beans, sour beans, and insect-damaged cherries alongside secondary defects like broken beans, shells, and partial blacks. Grade 1 and Grade 2 classifications permit the fewest defects and form the backbone of specialty single-origin exports, while Grades 3, 4, and 5 serve commercial espresso blends and high-volume roast programs.',
          'Physical sorting is never purely cosmetic. Full black or sour beans introduce harsh phenolic notes and uneven roast development even at low percentages. By running parchment or dried cherry lots across gravity tables, screen graders, and optical color sorters in Addis Ababa, exporters separate dense, intact beans from lighter floaters before hand-picking belts remove remaining imperfections.',
        ],
      },
      {
        heading: 'Cupping Calibration and Moisture Targets',
        paragraphs: [
          'Because physical grade alone cannot measure aromatic complexity, specialty Grade 1 and Grade 2 lots are cupped multiple times across harvest, dry milling, and pre-shipment preparation. Cuppers evaluate fragrance, acidity structure, sweetness, body, and finish cleanliness to verify that a lot performs consistently across sample roasters and commercial drums. Moisture is checked simultaneously to sit within the 10.5% to 11.5% export window, paired with water-activity readings designed to keep green coffee stable during Red Sea and ocean transit.',
        ],
      },
      {
        heading: 'What Importers Should Check on Offer Sheets',
        paragraphs: [
          'When reviewing an export offer, buyers should request both the physical defect breakdown and the mill screen distribution alongside the cupping summary. Confirming whether the lot is packed in standard 60 kg jute bags or protected with a hermetic inner liner helps roasters predict shelf life upon arrival. Approving a 300-gram green sample prior to finalizing the shipping schedule remains the most reliable way to align expectations between Addis Ababa and the destination roastery.',
        ],
      },
    ],
  },
  {
    slug: 'washed-vs-natural-ethiopian-processing',
    title: 'Washed vs. Natural Processing in Ethiopia: Roast Profile and Cup Character',
    metaTitle: 'Washed vs. Natural Ethiopian Coffee',
    metaDescription:
      'Compare washed and natural Ethiopian coffee processing across fermentation, drying times, roast heat transfer, and cup flavor clarity.',
    publishedAt: '2026-10-04',
    updatedAt: '2026-12-01',
    updatedAtLabel: 'December 1, 2026',
    category: 'Processing',
    readTime: '4 min read',
    author: {
      name: 'Tadesse Bekele',
      role: 'Origin Sourcing Lead',
    },
    summary:
      'Washed Ethiopian coffees remove cherry mucilage early for floral clarity and brisk citrus acidity, while natural coffees dry inside whole cherries for syrupy body and ripe berry sweetness. Understanding both curves helps roasters plan heat transfer and container bookings.',
    relatedOriginSlugs: ['guji', 'harrar', 'sidamo'],
    sections: [
      {
        heading: 'Washed Processing for Clarity and Floral Precision',
        paragraphs: [
          'In Ethiopia’s wet mills across Yirgacheffe, Sidamo, Guji, and Limu, ripe red cherries are depulped within hours of picking and fermented in tiled tanks for 24 to 48 hours depending on ambient highland temperatures. Once the mucilage breaks down, parchment coffee moves through grading channels where clean mountain water separates beans by density before they dry on raised mesh beds for 10 to 14 days.',
          'This method strips away fruit sugars early, allowing the intrinsic varietal aromatics and soil character to shine. Washed Ethiopian lots typically display crisp bergamot, jasmine blossom, lemongrass, and stone-fruit acidity with a clean, tea-like finish. Because washed parchment dries evenly and sheds silver skin smoothly in dry milling, green beans show uniform moisture and predictable heat absorption during roasting.',
        ],
      },
      {
        heading: 'Natural Processing for Fruit Sweetness and Body',
        paragraphs: [
          'Natural processing leaves the whole cherry intact on raised drying tables for 18 to 24 days in highland zones such as Guji and Sidamo, or on clean drying patios in arid eastern districts like Harrar. Workers turn cherries repeatedly throughout the day to prevent over-fermentation and mold growth as the fruit dehydrates around the seed.',
          'Slow drying in contact with the cherry mucilage concentrates soluble sugars, yielding heavier syrupy body and pronounced berry, tropical fruit, and dark cacao notes. Roasters working with natural Ethiopian lots often apply gentler initial charge temperatures and careful airflow control through first crack, since residual sugars caramelize faster than in washed counterparts.',
        ],
      },
      {
        heading: 'Choosing Between Washed and Natural Containers',
        paragraphs: [
          'Many roasters book split containers combining washed lots for filter menus and natural lots for fruit-forward espresso or signature blends. Because natural cherries dry longer at origin, washed lots normally clear dry milling two to three weeks earlier in the harvest calendar, an important detail when scheduling February and March vessel departures.',
        ],
      },
    ],
  },
  {
    slug: 'buyers-guide-ethiopian-green-coffee',
    title: 'A Buyer’s Guide to Sourcing Ethiopian Green Coffee Direct',
    metaTitle: 'Guide to Direct Ethiopian Coffee Import',
    metaDescription:
      'Step-by-step guide to sourcing Ethiopian green coffee direct: harvest calendar, sample cupping, GrainPro bagging, and FOB Djibouti terms.',
    publishedAt: '2026-09-19',
    updatedAt: '2026-12-01',
    updatedAtLabel: 'December 1, 2026',
    category: 'Procurement',
    readTime: '4 min read',
    author: {
      name: 'Hanna Girma',
      role: 'Logistics & Export Documentation',
    },
    summary:
      'Direct Ethiopian green coffee importing centers on aligning October-to-January harvest picking with dry milling and Djibouti shipping windows. Importers evaluate offer samples first, verify pre-shipment samples after hulling, and contract on FOB Djibouti or CIF terms.',
    relatedOriginSlugs: ['limu', 'kaffa', 'nekemte'],
    sections: [
      {
        heading: 'Understanding the Ethiopian Harvest Calendar',
        paragraphs: [
          'Ethiopia’s main coffee harvest runs from October through January, moving gradually from lower western regions such as Jimma and Nekemte up into higher altitudes in Yirgacheffe, Sidamo, and Guji. Freshly harvested parchment and dried cherry require resting and dry milling before export, which means first new-crop offer samples typically reach international roasters between late December and February.',
          'Planning container allocations early helps importers secure specific washing stations and preferred screen sizes before peak spring demand. Forward contracts allow roasters to lock in washed Grade 1 and Grade 2 lots ahead of vessel congestion, while spot bookings suit buyers testing smaller single-container volumes once milling finishes.',
        ],
      },
      {
        heading: 'From Offer Sample to Pre-Shipment Approval',
        paragraphs: [
          'Reliable direct sourcing rests on two separate sample stages. First, buyers cup 300-gram offer samples dispatched by courier from Addis Ababa to confirm cup profile and defect tolerance before signing a contract. Second, once the contracted container lot has been milled, color-sorted, and bagged into 60 kg jute sacks with optional hermetic liners, a pre-shipment sample drawn from the actual export lot confirms consistency prior to loading.',
        ],
      },
      {
        heading: 'Preparing Port Documentation and Incoterms',
        paragraphs: [
          'Because Ethiopia is landlocked, export containers travel overland by truck or rail from Addis Ababa dry ports to Djibouti for ocean loading. Under FOB Djibouti terms, the exporter handles Ethiopian customs clearance, phytosanitary inspection, certificate of origin, and port handover, while the buyer’s freight forwarder manages ocean transit and destination clearance. Under CIF terms, the exporter also arranges ocean freight and marine cargo insurance to the named destination port, providing full document sets by courier and digital copy once the vessel sails.',
        ],
      },
    ],
  },
];

export function getBlogPostBySlug(slug: string): BlogArticle | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}

export function getLatestBlogPosts(limit = 3): BlogArticle[] {
  return BLOG_POSTS.slice(0, limit);
}
