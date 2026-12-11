import { NextResponse, type NextRequest } from 'next/server';
import { COOKIE, sessionToken } from '@/lib/session';

export async function middleware(req: NextRequest) {
  if (req.nextUrl.pathname.startsWith('/admin/login')) return NextResponse.next();
  const token = await sessionToken();
  if (token && req.cookies.get(COOKIE)?.value === token) return NextResponse.next();
  return NextResponse.redirect(new URL('/admin/login', req.url));
}

export const config = { matcher: ['/admin', '/admin/:path*'] };
