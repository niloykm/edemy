import { CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface';

export const DEFAULT_ALLOWED_ORIGINS = [
  'https://ndemy-frontend.vercel.app',
  'http://localhost:3000',
  'http://localhost:3001',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:3001',
];

export const CORS_ALLOWED_METHODS = 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS';
export const CORS_ALLOWED_HEADERS =
  'Content-Type,Authorization,Accept,Origin,X-Requested-With,Stripe-Signature';

export function normalizeOrigin(origin: string): string {
  return origin.trim().replace(/\/+$/, '');
}

export function getAllowedOrigins(): Set<string> {
  const origins = new Set<string>(DEFAULT_ALLOWED_ORIGINS.map(normalizeOrigin));

  const envOrigins = process.env.CORS_ORIGINS;
  if (envOrigins) {
    for (const raw of envOrigins.split(',')) {
      const normalized = normalizeOrigin(raw);
      if (normalized) {
        origins.add(normalized);
      }
    }
  }

  for (const singleEnv of [process.env.FRONTEND_URL, process.env.ADMIN_URL]) {
    if (singleEnv) {
      const normalized = normalizeOrigin(singleEnv);
      if (normalized) {
        origins.add(normalized);
      }
    }
  }

  return origins;
}

export function isAllowedOrigin(origin?: string): boolean {
  if (!origin) {
    return true;
  }
  return getAllowedOrigins().has(normalizeOrigin(origin));
}

export function buildCorsOptions(): CorsOptions {
  return {
    origin: (origin, callback) => {
      callback(null, isAllowedOrigin(origin));
    },
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'Accept',
      'Origin',
      'X-Requested-With',
      'Stripe-Signature',
    ],
    credentials: true,
    preflightContinue: false,
    optionsSuccessStatus: 204,
  };
}

export function applyCorsHeaders(
  req: { headers?: Record<string, any> },
  res: { setHeader: (name: string, value: string) => void },
): boolean {
  res.setHeader('Vary', 'Origin');

  const rawOrigin = req?.headers?.origin;
  const origin = Array.isArray(rawOrigin) ? rawOrigin[0] : rawOrigin;
  if (!origin || typeof origin !== 'string') {
    return false;
  }

  if (!isAllowedOrigin(origin)) {
    return false;
  }

  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', CORS_ALLOWED_METHODS);
  res.setHeader('Access-Control-Allow-Headers', CORS_ALLOWED_HEADERS);
  res.setHeader('Access-Control-Max-Age', '86400');
  return true;
}
