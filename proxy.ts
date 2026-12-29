import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { AuthCookieEnum } from '@/enum';
import { NEW_PASSWORD_PATH, NEXT_PARAM } from '@/helpers/next-path';

export function proxy(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;
  const hasSession = request.cookies.has(AuthCookieEnum.REFRESH_TOKEN);
  const isAuthRoute = pathname.startsWith('/auth');
  const next = pathname === '/' || isAuthRoute ? searchParams.get(NEXT_PARAM) : `${pathname}${search}`;

  if (!hasSession && !isAuthRoute) {
    const url = new URL('/auth', request.url);
    if (next) url.searchParams.set(NEXT_PARAM, next);
    return NextResponse.redirect(url);
  }

  // Choosing a new password needs the session; the rest of /auth is only for signing in.
  if (hasSession && isAuthRoute && pathname !== NEW_PASSWORD_PATH) {
    const url = new URL('/', request.url);
    if (next) url.searchParams.set(NEXT_PARAM, next);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|his/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|mp4)$).*)'],
};
