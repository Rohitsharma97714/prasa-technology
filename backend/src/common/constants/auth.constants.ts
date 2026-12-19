export const PUBLIC_ROUTE_KEY = 'auth:public-route';
export const AUTHENTICATED_ONLY_KEY = 'auth:authenticated-only';
export const REQUIRED_PERMISSIONS_KEY = 'auth:required-permissions';

export const DEFAULT_SESSION_COOKIE_NAME = 'prasa_admin_session';
export const PRE_AUTH_CSRF_COOKIE_NAME = 'prasa_pre_auth_csrf';
export const PRE_AUTH_CSRF_TTL_MS = 15 * 60 * 1000;
export const SESSION_ACTIVITY_UPDATE_INTERVAL_MS = 5 * 60 * 1000;
export const SESSION_RETENTION_MS = 7 * 24 * 60 * 60 * 1000;
export const SESSION_CLEANUP_INTERVAL_MS = 60 * 60 * 1000;

export const AUTH_LIMITS = {
  login: { limit: 5, ttl: 15 * 60 * 1000 },
  forgotPassword: { limit: 3, ttl: 60 * 60 * 1000 },
  resetPassword: { limit: 5, ttl: 15 * 60 * 1000 },
} as const;
