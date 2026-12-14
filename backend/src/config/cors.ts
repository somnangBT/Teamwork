import { CorsOptions } from 'cors';

const CLOUDFLARE_TUNNEL_REGEX = /^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/i;

const getAllowedOrigins = (): string[] => {
  const raw = process.env.CORS_ORIGIN || '';
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
};

export const isOriginAllowed = (origin?: string): boolean => {
  if (!origin) return true;

  const allowedOrigins = getAllowedOrigins();
  if (allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
    return true;
  }

  const allowCloudflareTunnel = process.env.ALLOW_CLOUDFLARE_TUNNEL !== 'false';
  if (allowCloudflareTunnel && CLOUDFLARE_TUNNEL_REGEX.test(origin)) {
    return true;
  }

  return false;
};

export const corsOriginHandler: CorsOptions['origin'] = (origin, callback) => {
  if (isOriginAllowed(origin)) {
    callback(null, true);
    return;
  }
  callback(new Error(`CORS origin not allowed: ${origin}`));
};
