import { createServerClient } from '@supabase/ssr'
import { NextResponse, NextRequest } from 'next/server'

export function createMiddleware() {
  return async function middleware(request: NextRequest) {
    let supabaseResponse = NextResponse.next({
      request,
    })
    
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll()
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) =>
              request.cookies.set(name, value)
            )
            supabaseResponse = NextResponse.next({
              request,
            })
            cookiesToSet.forEach(({ name, value, options }) =>
              supabaseResponse.cookies.set(name, value, options)
            )
          },
        },
      }
    )

    // Public routes that don't require authentication
    const publicRoutes = ['/login', '/register', '/forgot-password', '/reset-password']
    
    // Current pathname
    const pathname = request.nextUrl.pathname
    
    // Check if it's a public route
    const isPublicRoute = publicRoutes.some(route => pathname.startsWith(route))
    
    // Get session
    const {
      data: { session },
    } = await supabase.auth.getSession()

    // Redirect authenticated users away from auth pages
    if (isPublicRoute && session) {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }

    // Redirect unauthenticated users to login for protected routes
    if (!isPublicRoute && !session) {
      const isApiRoute = pathname.startsWith('/api/')
      const isStaticFile = pathname.match(/\.(ico|png|jpg|jpeg|css|js|woff|woff2|ttf)$/)
      
      if (!isApiRoute && !isStaticFile) {
        const loginUrl = new URL('/login', request.url)
        loginUrl.searchParams.set('returnTo', pathname)
        return NextResponse.redirect(loginUrl)
      }
    }

    return supabaseResponse
  }
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|public).*)',
  ],
}
