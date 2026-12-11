import { redirect } from 'next/navigation';
import { isValidLocale, type Locale, localizePath } from '@/lib/site.config';

export default async function ProductsRedirectPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const activeLocale: Locale = isValidLocale(locale) ? locale : 'en';
  redirect(localizePath(activeLocale, '/products/green-coffee'));
}
