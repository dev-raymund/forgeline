/**
 * Worker bindings this app uses, merged into @opennextjs/cloudflare's global
 * CloudflareEnv. Only the parts of the D1 API the app calls are declared, so
 * no extra type package is needed. Bindings are optional: they are absent in
 * `next dev` and during `next build`.
 */

interface D1Result<T = Record<string, unknown>> {
  results: T[];
  success: boolean;
  meta: { changes?: number; [key: string]: unknown };
}

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
  run<T = Record<string, unknown>>(): Promise<D1Result<T>>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface CloudflareEnv {
  /** Paid orders (wrangler.jsonc d1_databases, migrations/). */
  ORDERS_DB?: D1Database;
  /** Owner's sign-in token for /admin/orders (a Worker secret). */
  ADMIN_TOKEN?: string;
}
