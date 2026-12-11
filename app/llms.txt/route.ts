import { NextResponse } from 'next/server';
import { BLOG_POSTS } from '@/content/blog';
import { ETHIOPIAN_ORIGINS } from '@/lib/origins';
import { getBaseUrl } from '@/lib/seo';

export async function GET() {
  const baseUrl = getBaseUrl();

  const lines = [
    '# Buna Ridge Coffee Export',
    '',
    '> Ethiopian green coffee exporter based in Addis Ababa supplying traceable washed and natural Arabica lots and wholesale roasted programs to international coffee importers and roasters.',
    '',
    '## Core Pages',
    `- Home (${baseUrl}/en): Ethiopian highland green coffee overview, active lot availability, sourcing origins, and export quote form.`,
    `- About (${baseUrl}/en/about): Company background, Addis Ababa dry-milling workflow, export desk roles, and 6-step order timeline.`,
    `- Green Coffee Products (${baseUrl}/en/products/green-coffee): Export Grade 1-5 defect specifications, hermetic liner packaging, and roasted wholesale supply.`,
    `- Ethiopian Origins (${baseUrl}/en/origins): Directory of eight coffee-producing corridors across southern, eastern, and western Ethiopia.`,
    `- Shipping and Incoterms (${baseUrl}/en/shipping-and-incoterms): FOB Djibouti and CIF terms, 20ft container capacities, bag options, and standard export documents.`,
    `- Trust and Documentation (${baseUrl}/en/trust): Sample export document templates and four-stage pre-shipment verification steps.`,
    `- EU Deforestation Rules Readiness (${baseUrl}/en/eudr): Overview of lot-level traceability and farm-group geolocation data available on request.`,
    `- Importer FAQ (${baseUrl}/en/faq): Fifteen detailed answers on minimum orders, green samples, payment terms, Incoterms, and claims.`,
    `- Field Notes and Journal (${baseUrl}/en/blog): Technical procurement, grading, and coffee processing briefings for buyers.`,
    `- Request Green Samples (${baseUrl}/en/sample-request): Online order form for 250 g to 1 kg courier evaluation samples from Addis Ababa.`,
    `- Request a Quote (${baseUrl}/en/request-quote): Commercial Request for Quotation form supporting FOB Djibouti and CIF inquiries.`,
    `- Contact (${baseUrl}/en/contact): Direct telephone, email, office hours, and WhatsApp details for the Addis Ababa export desk.`,
    `- Privacy Policy (${baseUrl}/en/privacy): Handling policy for B2B quotation and sample request contact details.`,
    `- Terms of Trade (${baseUrl}/en/terms): Offer validity, sample approval precedence, and commercial contract governing terms.`,
    '',
    '## Ethiopian Origins',
    ...ETHIOPIAN_ORIGINS.map(
      (origin) =>
        `- ${origin.name} (${baseUrl}/en/origins/${origin.slug}): ${origin.oneLineFlavor} (${origin.altitude}, ${origin.process}).`
    ),
    '',
    '## Buyer Briefings',
    ...BLOG_POSTS.map(
      (post) => `- ${post.title} (${baseUrl}/en/blog/${post.slug}): ${post.metaDescription}`
    ),
    '',
    '## Locales',
    `- English: ${baseUrl}/en`,
    `- Amharic: ${baseUrl}/am`,
    `- Arabic: ${baseUrl}/ar`,
    `- German: ${baseUrl}/de`,
    `- Chinese: ${baseUrl}/zh`,
    '',
  ];

  return new NextResponse(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
