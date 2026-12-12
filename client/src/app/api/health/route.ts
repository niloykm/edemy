import { NextResponse } from 'next/server';
import { getRemoteHealthUrl, normalizeRemoteApiBase } from '@/lib/apiConfig';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const simulate = searchParams.get('simulate');
  const allowSimulation =
    process.env.NODE_ENV !== 'production' || process.env.ALLOW_HEALTH_SIMULATION === 'true';

  const checkedAt = new Date().toISOString();

  if (allowSimulation && simulate === 'paused') {
    return NextResponse.json({
      status: 'paused',
      backendConfigured: true,
      httpStatus: 503,
      latencyMs: 18,
      message:
        'Live backend service appears paused or waking up. Showing instant local catalog & interactive preview.',
      checkedAt,
    });
  }

  const rawApiUrl = process.env.NEXT_PUBLIC_API_URL;
  const apiBase = normalizeRemoteApiBase(rawApiUrl);
  const healthUrl = getRemoteHealthUrl(rawApiUrl);

  if (!apiBase || !healthUrl) {
    return NextResponse.json({
      status: 'demo',
      backendConfigured: false,
      latencyMs: 0,
      message:
        'Running with instant local course catalog. Connect a live backend anytime.',
      checkedAt,
    });
  }

  const startedAt = Date.now();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 2200);

  try {
    const res = await fetch(healthUrl, {
      signal: controller.signal,
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
      },
    });
    clearTimeout(timeoutId);
    const latencyMs = Date.now() - startedAt;

    if (res.ok) {
      return NextResponse.json({
        status: 'connected',
        backendConfigured: true,
        httpStatus: res.status,
        latencyMs,
        message: 'Live backend connected.',
        checkedAt,
      });
    }

    const isPausedCode = [502, 503, 504].includes(res.status);
    return NextResponse.json({
      status: isPausedCode ? 'paused' : 'offline',
      backendConfigured: true,
      httpStatus: res.status,
      latencyMs,
      message: isPausedCode
        ? 'Live backend service appears paused or waking up. Showing local catalog & interactive preview.'
        : `Live backend returned status ${res.status}. Showing local catalog & interactive preview.`,
      checkedAt,
    });
  } catch {
    clearTimeout(timeoutId);
    const latencyMs = Date.now() - startedAt;
    return NextResponse.json({
      status: 'paused',
      backendConfigured: true,
      httpStatus: 503,
      latencyMs,
      message:
        'Live backend service appears paused or waking up. Showing local catalog & interactive preview.',
      checkedAt,
    });
  }
}
