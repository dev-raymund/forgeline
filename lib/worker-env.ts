/**
 * Cloudflare Worker bindings, read per request. Returns undefined instead of
 * throwing when there is no Worker context (`next dev`, `next build`), so
 * callers can degrade gracefully. Server-only.
 */
import { getCloudflareContext } from "@opennextjs/cloudflare";

function workerEnv(): CloudflareEnv | undefined {
  try {
    return getCloudflareContext().env;
  } catch {
    return undefined;
  }
}

/** The paid-orders database, or undefined outside a Worker. */
export function ordersDb(): D1Database | undefined {
  return workerEnv()?.ORDERS_DB;
}

/** The owner's admin token (Worker secret), or undefined when not configured. */
export function adminToken(): string | undefined {
  const token = workerEnv()?.ADMIN_TOKEN ?? process.env.ADMIN_TOKEN;
  return token && token.length > 0 ? token : undefined;
}
