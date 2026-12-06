/**
 * Centralized API URL configuration for Berryfy.Web.
 *
 * In local development on Windows/macOS/Linux, ASP.NET Core's dev server uses a
 * self-signed localhost certificate (https://localhost:56287) that Node.js
 * undici/fetch rejects by default unless NODE_TLS_REJECT_UNAUTHORIZED=0 is set.
 */
const DEFAULT_LOCAL_API_BASE = 'https://localhost:56287/api';

export const BASE_API_URL = (
  process.env.API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  DEFAULT_LOCAL_API_BASE
).replace(/\/$/, '');

if (
  typeof process !== 'undefined' &&
  process.env &&
  process.env.NODE_ENV !== 'production' &&
  /^https:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(BASE_API_URL) &&
  process.env.NODE_TLS_REJECT_UNAUTHORIZED === undefined
) {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
}

function resolveEndpoint(envValue: string | undefined, defaultPath: string): string {
  const trimmed = envValue?.trim();
  if (trimmed) {
    return trimmed.replace(/\/$/, '');
  }
  return `${BASE_API_URL}${defaultPath}`;
}

export const API_URLS = {
  base: BASE_API_URL,
  auth: resolveEndpoint(process.env.API_BASE_AUTH, '/auth'),
  products: resolveEndpoint(process.env.API_BASE_PRODUCT, '/products'),
  categories: resolveEndpoint(process.env.API_BASE_CATEGORY, '/global-categories'),
  carts: resolveEndpoint(process.env.API_BASE_SHOPPING_CART, '/shopping-carts'),
  orders: resolveEndpoint(process.env.API_BASE_ORDER, '/Orders'),
  payments: resolveEndpoint(process.env.API_BASE_PAYMENT, '/payments'),
  coupons: resolveEndpoint(process.env.API_BASE_COUPON, '/coupons'),
  roleManagement: (() => {
    const explicit = process.env.API_BASE_ROLE_MANAGEMENT?.trim();
    if (explicit) return explicit.replace(/\/$/, '');
    const auth = process.env.API_BASE_AUTH?.trim();
    if (auth) {
      const apiRoot = auth.replace(/\/auth\/?$/i, '');
      return `${apiRoot}/role-managements`;
    }
    return `${BASE_API_URL}/role-managements`;
  })(),
  wishlists: resolveEndpoint(process.env.API_BASE_WISHLIST, '/Wishlists'),
  inventories: resolveEndpoint(process.env.API_BASE_INVENTORY, '/Inventories'),
  checkoutInfo: `${BASE_API_URL}/UserCheckoutInfo`,
  health: `${BASE_API_URL.replace(/\/api$/i, '')}/health`,
};
