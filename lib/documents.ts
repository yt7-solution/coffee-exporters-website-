export interface SampleDocumentCard {
  title: string;
  docCode: string;
  summary: string;
  lines: string[];
}

export const SAMPLE_DOCUMENTS: SampleDocumentCard[] = [
  {
    title: 'Export License',
    docCode: 'TEMPLATE-01',
    summary: 'Commercial exporter registration preview issued for sample demonstration.',
    lines: [
      'Exporter Name: Buna Ridge Coffee Export',
      'Commodity: Green Arabica Coffee',
      'Status: Sample Record',
    ],
  },
  {
    title: 'Quality Certificate',
    docCode: 'TEMPLATE-02',
    summary: 'Lot grade, screen distribution, and defect summary accompanying export offers.',
    lines: [
      'Lot Reference: Sample Lot',
      'Moisture Check: Recorded',
      'Cupping Sheet: Attached',
    ],
  },
  {
    title: 'Organic Certificate',
    docCode: 'TEMPLATE-03',
    summary: 'Illustrative lot-level organic scope record for qualifying smallholder stations.',
    lines: [
      'Scope: Partner Washing Station',
      'Harvest Crop: Current Season',
      'Verification: Sample Copy',
    ],
  },
  {
    title: 'Sustainability Certificate',
    docCode: 'TEMPLATE-04',
    summary: 'Generic cooperative sourcing and station traceability summary layout.',
    lines: [
      'Region: Highland Smallholders',
      'Traceability: Lot Separated',
      'Document Type: Sample',
    ],
  },
  {
    title: 'Facility Registration',
    docCode: 'TEMPLATE-05',
    summary: 'Dry-milling and export warehouse facility record placeholder for buyer files.',
    lines: [
      'Facility: Addis Ababa Mill',
      'Storage: Hermetic Bagging',
      'Inspection: Sample Preview',
    ],
  },
  {
    title: 'Quality Lab Report',
    docCode: 'TEMPLATE-06',
    summary: 'Sample cupping score, moisture percentage, and defect tally template.',
    lines: [
      'Screen Profile: 14 - 16',
      'Defect Tally: Logged',
      'Roast Trial: Sample Notes',
    ],
  },
];
