// src/middleware.ts

import { NextRequest, NextResponse } from 'next/server';

/**
 * Middleware for handling authentication and authorization
 * This is set up and ready for future auth implementation
 */

export function middleware(request: NextRequest) {
  // This is where you would add authentication checks
  // Examples:
  // - Verify JWT tokens
  // - Check session cookies
  // - Validate API keys for /api/* routes
  
  const response = NextResponse.next();
  
  // Add security headers
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-XSS-Protection', '1; mode=block');

  return response;
}

export const config = {
  matcher: [
    // Apply middleware to all routes except static files and images
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
