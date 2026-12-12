import axios from 'axios';

export type BackendStatus = 'connected' | 'paused' | 'offline' | 'demo' | 'checking';

export interface ApiErrorClassification {
  status: 'paused' | 'offline';
  httpStatus?: number;
  reason: string;
}

/**
 * Normalize NEXT_PUBLIC_API_URL so callers never double-append or miss `/api`.
 * Returns '' when no remote API origin is configured.
 */
export function normalizeRemoteApiBase(raw?: string): string {
  const trimmed = (raw || '').trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  if (trimmed.endsWith('/api')) return trimmed;
  return `${trimmed}/api`;
}

/**
 * Return the health-check endpoint URL for a configured remote backend.
 */
export function getRemoteHealthUrl(raw?: string): string {
  const base = normalizeRemoteApiBase(raw);
  return base ? `${base}/health` : '';
}

/**
 * Classify Axios, Fetch, or network errors into paused vs offline backend states.
 */
export function classifyApiError(error: unknown): ApiErrorClassification {
  if (axios.isAxiosError(error)) {
    const httpStatus = error.response?.status;
    if (httpStatus && [502, 503, 504].includes(httpStatus)) {
      return {
        status: 'paused',
        httpStatus,
        reason: `Upstream service responded with HTTP ${httpStatus}`,
      };
    }
    if (error.code === 'ECONNABORTED' || error.message?.toLowerCase().includes('timeout')) {
      return {
        status: 'paused',
        reason: 'Backend request timed out while waking up',
      };
    }
    if (!error.response || error.code === 'ERR_NETWORK') {
      return {
        status: 'offline',
        reason: 'Backend service is currently unreachable',
      };
    }
    return {
      status: 'offline',
      httpStatus,
      reason: error.message || 'Request failed',
    };
  }

  if (error instanceof Error) {
    const msg = error.message.toLowerCase();
    if (error.name === 'AbortError' || msg.includes('timeout') || msg.includes('aborted')) {
      return {
        status: 'paused',
        reason: 'Backend request timed out while waking up',
      };
    }
    if (msg.includes('502') || msg.includes('503') || msg.includes('504')) {
      return {
        status: 'paused',
        reason: 'Backend service is waking up or paused',
      };
    }
  }

  return {
    status: 'offline',
    reason: 'Backend service is temporarily unreachable',
  };
}
