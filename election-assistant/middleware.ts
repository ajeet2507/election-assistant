import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { Redis } from '@upstash/redis'
import { Ratelimit } from '@upstash/ratelimit'

// --- Initialize Upstash Redis (if configured) ---
const hasRedis = process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN;
const redis = hasRedis 
  ? new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL!,
      token: process.env.UPSTASH_REDIS_REST_TOKEN!,
    })
  : null;

// --- Rate Limiters ---
// Create a new ratelimiter, that allows 10 requests per 60 seconds for chat
const chatRateLimit = redis 
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(10, "60 s"),
      analytics: true,
    })
  : null;

// Create a new ratelimiter, that allows 30 requests per 60 seconds for geocode
const geocodeRateLimit = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(30, "60 s"),
      analytics: true,
    })
  : null;

// Create a new ratelimiter, that allows 20 requests per 60 seconds for places
const placesRateLimit = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(20, "60 s"),
      analytics: true,
    })
  : null;

// --- Fallback in-memory rate limiter ---
const rateLimitMap = new Map<string, { count: number, resetTime: number }>();
interface RateLimitConfig { limit: number; windowMs: number; }
function checkMemoryRateLimit(ip: string, config: RateLimitConfig): boolean {
  const now = Date.now();
  const rateData = rateLimitMap.get(ip) || { count: 0, resetTime: now + config.windowMs };

  if (now > rateData.resetTime) {
    rateData.count = 1;
    rateData.resetTime = now + config.windowMs;
  } else {
    rateData.count++;
  }

  rateLimitMap.set(ip, rateData);
  return rateData.count > config.limit;
}

// Ensure tests can clear memory state
export const _clearMemoryRateLimitMap = () => rateLimitMap.clear();

export async function middleware(request: NextRequest) {
  // Stricter IP resolution for production
  const ip = request.headers.get('x-real-ip') || 
             request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 
             '127.0.0.1';
  const pathname = request.nextUrl.pathname;

  // Rate limit /api/chat — 10 req / 60s (AI calls are expensive)
  if (pathname.startsWith('/api/chat')) {
    let isBlocked = false;
    if (chatRateLimit) {
      const { success } = await chatRateLimit.limit(`chat:${ip}`);
      isBlocked = !success;
    } else {
      isBlocked = checkMemoryRateLimit(`chat:${ip}`, { limit: 10, windowMs: 60_000 });
    }
    
    if (isBlocked) {
      return NextResponse.json(
        { success: false, error: 'Too many requests. Please try again in a minute.' },
        { status: 429 }
      );
    }
  }

  // Rate limit /api/geocode — 30 req / 60s (lightweight proxy, but still guard it)
  if (pathname.startsWith('/api/geocode')) {
    let isBlocked = false;
    if (geocodeRateLimit) {
      const { success } = await geocodeRateLimit.limit(`geocode:${ip}`);
      isBlocked = !success;
    } else {
      isBlocked = checkMemoryRateLimit(`geocode:${ip}`, { limit: 30, windowMs: 60_000 });
    }
    
    if (isBlocked) {
      return NextResponse.json(
        { success: false, error: 'Too many geocode requests. Please slow down.' },
        { status: 429 }
      );
    }
  }

  // Rate limit /api/places — 20 req / 60s
  if (pathname.startsWith('/api/places')) {
    let isBlocked = false;
    if (placesRateLimit) {
      const { success } = await placesRateLimit.limit(`places:${ip}`);
      isBlocked = !success;
    } else {
      isBlocked = checkMemoryRateLimit(`places:${ip}`, { limit: 20, windowMs: 60_000 });
    }
    
    if (isBlocked) {
      return NextResponse.json(
        { success: false, error: 'Too many search requests. Please slow down.' },
        { status: 429 }
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: '/api/:path*',
}
