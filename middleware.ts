import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// This function can be marked `async` if using `await` inside
export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname

  // Public admin routes that don't require authentication
  const publicAdminRoutes = ['/admin/login']
  
  // Check if the path is an admin route
  const isAdminRoute = path.startsWith('/admin')
  const isPublicRoute = publicAdminRoutes.some(route => path.startsWith(route))
  
  // Get session token from cookies
  const token = request.cookies.get('admin-session')?.value || ''
  const isAdmin = request.cookies.get('is-admin')?.value === 'true'

  // Allow public routes without authentication
  if (isPublicRoute) {
    return NextResponse.next()
  }

  // If accessing admin route without valid session, redirect to admin login
  if (isAdminRoute && !token) {
    return NextResponse.redirect(new URL('/admin/login', request.url))
  }

  // If has token but not admin, deny access
  if (isAdminRoute && token && !isAdmin) {
    return NextResponse.redirect(new URL('/unauthorized', request.url))
  }

  return NextResponse.next()
}

// Specify which routes this middleware should run on
export const config = {
  matcher: [
    '/admin/:path*',
    // Don't run middleware on these paths
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}
