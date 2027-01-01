// Public settings only. Never put secrets in this file.
// Production Worker URL (no trailing slash).
var QD_PRODUCTION_API = 'https://qday-backend.zhaoweiguo532.workers.dev';
// Pages served from your own computer use the local Worker automatically.
window.QD_API = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? 'http://127.0.0.1:8787' : QD_PRODUCTION_API;
// Optional Cloudflare Turnstile site key (public).
window.QD_TURNSTILE = '';
