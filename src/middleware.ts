import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import NodeCache from 'node-cache';
import apiClient from '@/api/common/client';

// Khởi tạo cache với TTL 5 phút
const roleCache = new NodeCache({ stdTTL: 300, checkperiod: 60 });

export default async function middleware(request: NextRequest) {
  const token = request.cookies.get('access_token')?.value;
  const { pathname } = request.nextUrl;

  console.log('[MIDDLEWARE] pathname:', pathname, 'token:', token ? 'yes' : 'no');

  // Public routes
  const publicExactRoutes = ['/', '/monitoring'];
  const publicPrefixRoutes = [
    '/signin',
    '/signup',
    '/api',
    '/_next',
    '/static',
    '/search',
    '/product',
  ];

  const isPublicRoute
    = publicExactRoutes.includes(pathname)
      || publicPrefixRoutes.some(route => pathname.startsWith(route));

  console.log('[MIDDLEWARE] isPublicRoute:', isPublicRoute);

  
  if (pathname.startsWith('/verify')) {
    const email = request.nextUrl.searchParams.get('email');
    const code = request.nextUrl.searchParams.get('code');

    if (!email || !code) {
      console.log('[MIDDLEWARE] → /verify thiếu params, redirect signin');
      return NextResponse.redirect(new URL('/signin', request.url));
    }

    if (token) {
      console.log('[MIDDLEWARE] → /verify nhưng đã có token, redirect /');
      return NextResponse.redirect(new URL('/', request.url));
    }

    // 🟢 Trường hợp hợp lệ: có email, code, chưa có token → cho đi tiếp
    console.log('[MIDDLEWARE] → Pass through /verify');
    return NextResponse.next();
  }


  // 🛑 Nếu không có token và không phải route công khai → redirect signin
  if (!token && !isPublicRoute) {
    console.log('[MIDDLEWARE] → Redirect /signin (chưa có token)');
    const loginUrl = new URL('/signin', request.url);
    loginUrl.searchParams.set('from', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // ✅ Nếu đã có token mà lại vào /signin hoặc /signup → redirect /
  if (token && ['/signin', '/signup'].some(route => pathname.startsWith(route))) {
    console.log('[MIDDLEWARE] → Redirect / (đã có token, chặn auth pages)');
    return NextResponse.redirect(new URL('/', request.url));
  }

  // 🔑 Nếu có token, check role
  if (token && !isPublicRoute) {
    try {
      const cacheKey = `role_${token}`;
      let userRole: string | undefined = roleCache.get(cacheKey);

      if (!userRole) {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/role`, {
          headers: {
            Cookie: `access_token=${token}`,
            Accept: "application/json",
          },
          cache: "no-store",
        });

        const result = await response.json();
        userRole = result?.data?.role;

        if (userRole) {
          roleCache.set(cacheKey, userRole);
        }
      }

      console.log('[MIDDLEWARE] userRole:', userRole);

      if (!userRole || !['ADMIN', 'CUSTOMER', 'MANAGER'].includes(userRole)) {
        console.log('[MIDDLEWARE] → Invalid role, redirect signin');
        const loginUrl = new URL('/signin', request.url);
        loginUrl.searchParams.set('from', pathname);
        loginUrl.searchParams.set('error', 'invalid_role');
        return NextResponse.redirect(loginUrl);
      }

      if (pathname.startsWith('/admin') && userRole !== 'ADMIN') {
        console.log('[MIDDLEWARE] → Unauthorized (not admin)');
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
    } catch (error) {
      console.error('[MIDDLEWARE] Error checking role:', error);
      const loginUrl = new URL('/signin', request.url);
      loginUrl.searchParams.set('from', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  console.log('[MIDDLEWARE] → Pass through', pathname);
  return NextResponse.next();
}

export const config = {
  matcher: '/((?!_next|_vercel|monitoring|.*\\..*).*)',
};
