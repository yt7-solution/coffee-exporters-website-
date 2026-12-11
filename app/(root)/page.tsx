import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { DEFAULT_LOCALE, isValidLocale, LOCALE_COOKIE_NAME } from '@/lib/site.config';

export default async function RootRedirectPage() {
  const cookieStore = await cookies();
  const savedLocale = cookieStore.get(LOCALE_COOKIE_NAME)?.value;
  const targetLocale = savedLocale && isValidLocale(savedLocale) ? savedLocale : DEFAULT_LOCALE;
  redirect(`/${targetLocale}`);
}
