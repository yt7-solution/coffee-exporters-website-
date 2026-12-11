import { NextRequest, NextResponse } from 'next/server';
import { DEFAULT_LOCALE, isValidLocale, LOCALE_COOKIE_NAME } from '@/lib/site.config';

const PUBLIC_FILE = /\.(.*)$/;

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/images') ||
    pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml' ||
    pathname === '/llms.txt' ||
    pathname === '/favicon.ico' ||
    PUBLIC_FILE.test(pathname)
  ) {
    return NextResponse.next();
  }

  const segments = pathname.split('/').filter(Boolean);
  const firstSegment = segments[0];

  if (firstSegment && isValidLocale(firstSegment)) {
    return NextResponse.next();
  }

  const savedLocale = request.cookies.get(LOCALE_COOKIE_NAME)?.value;
  const targetLocale = savedLocale && isValidLocale(savedLocale) ? savedLocale : DEFAULT_LOCALE;

  const url = request.nextUrl.clone();
  url.pathname = pathname === '/' ? `/${targetLocale}` : `/${targetLocale}${pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
