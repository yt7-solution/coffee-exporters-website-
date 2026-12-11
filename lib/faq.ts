export interface FaqItem {
  topic: string;
  question: string;
  answer: string;
}

export const HOME_BUYER_FAQS: FaqItem[] = [
  {
    topic: 'Minimum order',
    question: 'What is the minimum order quantity for green coffee exports?',
    answer:
      'Our standard export minimum is one 20ft dry container, equivalent to about 19.2 metric tons (320 x 60 kg bags). Multiple grades or origins from overlapping harvest windows can be consolidated into a single container on request.',
  },
  {
    topic: 'Samples',
    question: 'How do offer samples and pre-shipment samples work?',
    answer:
      'We dispatch vacuum-sealed 300 g green offer samples from Addis Ababa via express courier so your cupping team can evaluate lots before signing a contract. Once contracted lots finish dry milling, a pre-shipment sample is drawn from the packed lot for final sign-off.',
  },
  {
    topic: 'Payment terms',
    question: 'What payment terms are available for export contracts?',
    answer:
      'Standard payment options include Irrevocable Letter of Credit (L/C at sight), Cash Against Documents (CAD) for established importers, or advance deposit plus balance against shipping document copies as agreed in the sales contract.',
  },
  {
    topic: 'Incoterms',
    question: 'Which Incoterms do you support for Ethiopian shipments?',
    answer:
      'We primarily contract on FOB Djibouti terms, where we manage inland Ethiopian transport, customs clearance, and vessel loading in Djibouti. We also quote CIF to major destination ports in Europe, North America, East Asia, and the Middle East.',
  },
  {
    topic: 'Lead time',
    question: 'What is the typical lead time from approval to shipment?',
    answer:
      'After sample approval and contract confirmation, dry milling, color sorting, export clearance, and overland transit to Djibouti typically take 2 to 4 weeks before vessel sailing, depending on seasonal port schedules.',
  },
  {
    topic: 'Documents',
    question: 'Which export documents are provided with each shipment?',
    answer:
      'Every shipment set includes a Commercial Invoice, Packing List, Bill of Lading, Certificate of Origin, Phytosanitary Certificate, Weight and Quality Certificate, and lot-level traceability records when requested.',
  },
  {
    topic: 'Packaging',
    question: 'How are green coffee lots packed for ocean transit?',
    answer:
      'Green coffee is packed in food-grade 60 kg jute bags, with optional hermetic inner liners (GrainPro or Ecotact) to protect moisture stability and aromatics. Specialty micro-lots can also be packed in 30 kg vacuum cartons.',
  },
  {
    topic: 'Quality claims',
    question: 'How are arrival weight discrepancies or quality claims addressed?',
    answer:
      'All lots ship against approved pre-shipment samples and independent port weight tallies. Should an arrival discrepancy arise, buyers notify our export desk within 14 days of discharge with port survey reports and drawn samples for joint resolution.',
  },
];

export const EXTENDED_FAQS: FaqItem[] = [
  ...HOME_BUYER_FAQS,
  {
    topic: 'Mixed containers',
    question: 'Can we mix different Ethiopian origins or grades in one 20ft container?',
    answer:
      'Yes. Buyers frequently combine 2 to 4 lot marks inside a single 20ft container, provided the lots share compatible milling and Djibouti dispatch dates. Each lot mark is bagged, stenciled, and listed separately on the Packing List.',
  },
  {
    topic: 'Crop calendar',
    question: 'When does fresh-crop Ethiopian coffee become available for booking?',
    answer:
      'Main harvest picking runs from October through January. First washed new-crop offer samples typically arrive in January, with natural lots following in February and peak export loading continuing from February through August.',
  },
  {
    topic: 'Sample weights',
    question: 'What sample weights can we order for cupping and roast trials?',
    answer:
      'Standard evaluation samples range from 250 g to 1 kg per lot depending on your sample roaster batch size. Express air courier dispatch from Addis Ababa normally reaches destination roasteries within 3 to 5 business days.',
  },
  {
    topic: 'Moisture & water activity',
    question: 'What moisture range do you target before bagging export lots?',
    answer:
      'Export lots are milled and rested to sit between 10.5% and 11.5% moisture content, verified on calibrated moisture meters at our Addis Ababa lab before packing into lined or unlined jute bags.',
  },
  {
    topic: 'EU deforestation data',
    question: 'What geolocation and traceability files can you supply for EU importers?',
    answer:
      'Where station-level mapping is recorded, we can prepare lot delivery summaries alongside coordinate or polygon reference files on request so European buyers can organize their internal due diligence records.',
  },
  {
    topic: 'Roasted supply',
    question: 'Do you export roasted and ground Ethiopian coffee alongside green lots?',
    answer:
      'Yes. For wholesale and private-label partners requiring origin-roasted shipments, we coordinate batch roasting, degassing valve pouches, and air or consolidated sea dispatch against agreed minimum batch volumes.',
  },
  {
    topic: 'Forward contracts',
    question: 'Can roasters lock in forward allocations ahead of dry milling?',
    answer:
      'Yes. Importers can reserve washing station allocations early in the harvest season subject to final approval of the pre-shipment sample once milling is completed in Addis Ababa.',
  },
];
