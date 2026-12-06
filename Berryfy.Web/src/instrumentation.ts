export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs' && process.env.NODE_ENV !== 'production') {
    const apiBase =
      process.env.API_BASE_URL ||
      process.env.NEXT_PUBLIC_API_BASE_URL ||
      'https://localhost:56287/api';

    if (
      /^https:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(apiBase) &&
      process.env.NODE_TLS_REJECT_UNAUTHORIZED === undefined
    ) {
      process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
    }
  }
}
