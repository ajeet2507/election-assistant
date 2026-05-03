/**
 * Middleware rate-limiting tests — isolated per-describe block
 * Uses jest.isolateModules() to reset the in-memory rateLimitMap between suites
 * so tests never bleed state into each other.
 */

import type { NextRequest } from 'next/server';

// We import the module fresh in each describe using isolateModules
function buildRequest(pathname: string, ip: string): NextRequest {
    return {
        nextUrl: { pathname },
        headers: { get: jest.fn().mockReturnValue(ip) }
    } as unknown as NextRequest;
}

// ── Helper: fresh module load ─────────────────────────────────────────────────
async function freshMiddleware() {
    let middleware!: (req: NextRequest) => Promise<unknown>;
    let NextResponse!: { next: jest.Mock; json: jest.Mock };

    await jest.isolateModulesAsync(async () => {
        jest.mock('next/server', () => ({
            NextResponse: {
                next: jest.fn().mockReturnValue({ status: 200 }),
                json: jest.fn().mockImplementation((body: unknown, init?: { status?: number }) => ({
                    status: init?.status ?? 200,
                    json: async () => body,
                })),
            },
        }));

        jest.mock('@upstash/redis', () => ({
            Redis: jest.fn().mockImplementation(() => ({})),
        }));

        jest.mock('@upstash/ratelimit', () => ({
            Ratelimit: {
                slidingWindow: jest.fn(),
            },
        }));

        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const mod = require('../middleware');
        middleware = mod.middleware;
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        NextResponse = require('next/server').NextResponse;
        
        // Clear the memory map so tests are isolated
        if (typeof mod._clearMemoryRateLimitMap === 'function') {
            mod._clearMemoryRateLimitMap();
        }
    });

    return { middleware, NextResponse };
}

// ── Suite 1: Non-API paths ────────────────────────────────────────────────────
describe('Middleware: non-API paths', () => {
    it('passes through dashboard requests', async () => {
        const { middleware, NextResponse } = await freshMiddleware();
        middleware(buildRequest('/dashboard', '10.0.0.1'));
        expect(NextResponse.next).toHaveBeenCalled();
    });

    it('passes through login requests', async () => {
        const { middleware, NextResponse } = await freshMiddleware();
        middleware(buildRequest('/login', '10.0.0.2'));
        expect(NextResponse.next).toHaveBeenCalled();
    });
});

// ── Suite 2: Within rate limit ────────────────────────────────────────────────
describe('Middleware: within rate limit', () => {
    it('allows up to 10 /api/chat requests from same IP', async () => {
        const { middleware, NextResponse } = await freshMiddleware();
        const req = buildRequest('/api/chat', '20.0.0.1');

        for (let i = 0; i < 10; i++) {
            await middleware(req);
        }

        expect(NextResponse.next).toHaveBeenCalledTimes(10);
        expect(NextResponse.json).not.toHaveBeenCalled();
    });
});

// ── Suite 3: Exceeds rate limit ───────────────────────────────────────────────
describe('Middleware: exceeds rate limit', () => {
    it('blocks the 11th request with 429', async () => {
        const { middleware, NextResponse } = await freshMiddleware();
        const req = buildRequest('/api/chat', '30.0.0.1');

        for (let i = 0; i < 10; i++) {
            await middleware(req);
        }

        const blocked = await middleware(req) as { status: number };
        expect(blocked.status).toBe(429);
        expect(NextResponse.json).toHaveBeenCalledWith(
            expect.objectContaining({ success: false }),
            expect.objectContaining({ status: 429 })
        );
    });
});

// ── Suite 4: Different IPs are isolated ──────────────────────────────────────
describe('Middleware: per-IP isolation', () => {
    it('tracks different IPs independently', async () => {
        const { middleware, NextResponse } = await freshMiddleware();

        const req1 = buildRequest('/api/chat', '40.0.0.1');
        const req2 = buildRequest('/api/chat', '40.0.0.2');

        // Exhaust IP 1's limit
        for (let i = 0; i < 11; i++) await middleware(req1);

        // IP 2 should still pass
        await middleware(req2);

        // next() called 10 times for IP1 (blocked on 11th) + 1 for IP2
        expect(NextResponse.next).toHaveBeenCalledTimes(11);
    });
});

// ── Suite 5: Non-chat API paths are not rate-limited ─────────────────────────
describe('Middleware: other API paths not rate-limited', () => {
    it('does not rate-limit /api/notify', async () => {
        const { middleware, NextResponse } = await freshMiddleware();
        const req = buildRequest('/api/notify', '50.0.0.1');

        for (let i = 0; i < 20; i++) await middleware(req);

        expect(NextResponse.json).not.toHaveBeenCalled();
        expect(NextResponse.next).toHaveBeenCalledTimes(20);
    });
});

// ── Suite 6: Geocode rate limit ───────────────────────────────────────────────
describe('Middleware: geocode rate limit', () => {
    it('allows up to 30 /api/geocode requests', async () => {
        const { middleware, NextResponse } = await freshMiddleware();
        const req = buildRequest('/api/geocode', '60.0.0.1');

        for (let i = 0; i < 30; i++) {
            await middleware(req);
        }

        expect(NextResponse.next).toHaveBeenCalledTimes(30);
        expect(NextResponse.json).not.toHaveBeenCalled();
    });

    it('blocks the 31st /api/geocode request with 429', async () => {
        const { middleware, NextResponse } = await freshMiddleware();
        const req = buildRequest('/api/geocode', '70.0.0.1');

        for (let i = 0; i < 30; i++) {
            await middleware(req);
        }

        const blocked = await middleware(req) as { status: number };
        expect(blocked.status).toBe(429);
        expect(NextResponse.json).toHaveBeenCalledWith(
            expect.objectContaining({ 
                success: false, 
                error: 'Too many geocode requests. Please slow down.' 
            }),
            expect.objectContaining({ status: 429 })
        );
    });
});

// ── Suite 7: Places rate limit ────────────────────────────────────────────────
describe('Middleware: places rate limit', () => {
    it('allows up to 20 /api/places requests', async () => {
        const { middleware, NextResponse } = await freshMiddleware();
        const req = buildRequest('/api/places', '80.0.0.1');

        for (let i = 0; i < 20; i++) {
            await middleware(req);
        }

        expect(NextResponse.next).toHaveBeenCalledTimes(20);
        expect(NextResponse.json).not.toHaveBeenCalled();
    });

    it('blocks the 21st /api/places request with 429', async () => {
        const { middleware, NextResponse } = await freshMiddleware();
        const req = buildRequest('/api/places', '90.0.0.1');

        for (let i = 0; i < 20; i++) {
            await middleware(req);
        }

        const blocked = await middleware(req) as { status: number };
        expect(blocked.status).toBe(429);
        expect(NextResponse.json).toHaveBeenCalledWith(
            expect.objectContaining({ 
                success: false, 
                error: 'Too many search requests. Please slow down.' 
            }),
            expect.objectContaining({ status: 429 })
        );
    });
});
