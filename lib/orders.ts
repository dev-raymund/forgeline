/**
 * Paid orders in Cloudflare D1 (binding ORDERS_DB, schema in migrations/).
 *
 * Written once when a payment is captured, read by the buyer's order tracking
 * page (reference + email, safe fields only) and by the owner's orders page.
 * Every function tolerates a missing database: saving logs and returns, reads
 * return nothing. Server-only: import from Route Handlers and Server Actions.
 */
import { isMarket, type Market } from "./markets";
import { isOrderStatus, type OrderStatus } from "./order-status";
import { ordersDb } from "./worker-env";

export { isOrderStatus, type OrderStatus } from "./order-status";

export interface OrderAddress {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postcode: string;
  country: Market;
  phone?: string;
}

export interface OrderItem {
  productId?: string;
  name: string;
  quantity: number;
  /** Decimal string, e.g. "24.00". */
  unitPrice: string;
}

/** What the capture step knows about a paid order. */
export interface NewOrder {
  id: string;
  market: Market;
  email: string;
  shipName: string;
  shipAddress: OrderAddress;
  items: OrderItem[];
  totalValue: string;
  currency: string;
  paypalCaptureId?: string;
}

export interface StoredOrder extends NewOrder {
  createdAt: string;
  updatedAt: string;
  status: OrderStatus;
  supplierOrderRef?: string;
  carrier?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  shippedAt?: string;
  notes?: string;
}

/** What a buyer may see when tracking: no address, email, price or notes. */
export interface TrackedOrder {
  id: string;
  status: OrderStatus;
  market: Market;
  createdAt: string;
  items: { name: string; quantity: number }[];
  carrier?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  shippedAt?: string;
}

interface OrderRow {
  id: string;
  created_at: string;
  status: string;
  market: string;
  email: string;
  ship_name: string;
  ship_address: string;
  items: string;
  total_value: string;
  currency: string;
  paypal_capture_id: string | null;
  supplier_order_ref: string | null;
  carrier: string | null;
  tracking_number: string | null;
  tracking_url: string | null;
  shipped_at: string | null;
  notes: string | null;
  updated_at: string;
}

/** PayPal order ids: upper-case letters and digits. */
export const ORDER_ID_PATTERN = /^[A-Z0-9]{10,40}$/;

const opt = (value: string | null): string | undefined => value ?? undefined;

function parseJson<T>(value: string, fallback: T): T {
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

/** Only https links are ever stored or shown as tracking links. */
export function safeTrackingUrl(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

function fromRow(row: OrderRow): StoredOrder {
  const market: Market = isMarket(row.market) ? row.market : "US";
  return {
    id: row.id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    status: isOrderStatus(row.status) ? row.status : "paid",
    market,
    email: row.email,
    shipName: row.ship_name,
    shipAddress: parseJson<OrderAddress>(row.ship_address, {
      line1: "",
      city: "",
      state: "",
      postcode: "",
      country: market,
    }),
    items: parseJson<OrderItem[]>(row.items, []),
    totalValue: row.total_value,
    currency: row.currency,
    paypalCaptureId: opt(row.paypal_capture_id),
    supplierOrderRef: opt(row.supplier_order_ref),
    carrier: opt(row.carrier),
    trackingNumber: opt(row.tracking_number),
    trackingUrl: safeTrackingUrl(row.tracking_url),
    shippedAt: opt(row.shipped_at),
    notes: opt(row.notes),
  };
}

/**
 * Records a paid order. Idempotent (INSERT OR IGNORE on the PayPal order id).
 * Never throws: a paid order must not fail because it couldn't be saved.
 * Returns whether the database accepted the write.
 */
export async function saveOrder(order: NewOrder): Promise<boolean> {
  try {
    const db = ordersDb();
    if (!db) {
      console.warn(`[orders] ORDERS_DB is not available; order ${order.id} was not saved.`);
      return false;
    }
    const now = new Date().toISOString();
    await db
      .prepare(
        `INSERT OR IGNORE INTO orders
           (id, created_at, status, market, email, ship_name, ship_address, items,
            total_value, currency, paypal_capture_id, updated_at)
         VALUES (?, ?, 'paid', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        order.id,
        now,
        order.market,
        order.email.trim().toLowerCase(),
        order.shipName,
        JSON.stringify(order.shipAddress),
        JSON.stringify(order.items),
        order.totalValue,
        order.currency,
        order.paypalCaptureId ?? null,
        now,
      )
      .run();
    return true;
  } catch (error) {
    console.error(`[orders] Saving order ${order.id} failed.`, error);
    return false;
  }
}

/**
 * The buyer's view of an order. Both the reference and the email must match
 * (email case-insensitive); otherwise null, with no hint which one was wrong.
 */
export async function getOrderForCustomer(
  orderId: string,
  email: string,
): Promise<TrackedOrder | null> {
  const id = orderId.trim().toUpperCase();
  const address = email.trim().toLowerCase();
  if (!ORDER_ID_PATTERN.test(id) || !address) return null;
  const db = ordersDb();
  if (!db) return null;
  const row = await db
    .prepare("SELECT * FROM orders WHERE id = ? AND lower(email) = ? LIMIT 1")
    .bind(id, address)
    .first<OrderRow>();
  if (!row) return null;
  const order = fromRow(row);
  return {
    id: order.id,
    status: order.status,
    market: order.market,
    createdAt: order.createdAt,
    items: order.items.map((item) => ({ name: item.name, quantity: item.quantity })),
    carrier: order.carrier,
    trackingNumber: order.trackingNumber,
    trackingUrl: order.trackingUrl,
    shippedAt: order.shippedAt,
  };
}

/** Newest first, for the owner's orders page. Null when there is no database. */
export async function listOrders(limit = 200): Promise<StoredOrder[] | null> {
  const db = ordersDb();
  if (!db) return null;
  const { results } = await db
    .prepare("SELECT * FROM orders ORDER BY created_at DESC LIMIT ?")
    .bind(limit)
    .all<OrderRow>();
  return results.map(fromRow);
}

export interface OrderUpdate {
  status: OrderStatus;
  supplierOrderRef?: string;
  carrier?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  notes?: string;
}

/**
 * Owner's fulfilment update. Blank fields are cleared. The first time an
 * order is marked shipped (or delivered), shipped_at is set.
 * Returns false if the order doesn't exist or there is no database.
 */
export async function updateOrder(orderId: string, update: OrderUpdate): Promise<boolean> {
  const db = ordersDb();
  if (!db) return false;
  const now = new Date().toISOString();
  const blank = (value: string | undefined) => (value && value.trim() ? value.trim() : null);
  const result = await db
    .prepare(
      `UPDATE orders SET
         status = ?1,
         supplier_order_ref = ?2,
         carrier = ?3,
         tracking_number = ?4,
         tracking_url = ?5,
         notes = ?6,
         shipped_at = CASE WHEN ?1 IN ('shipped', 'delivered') THEN COALESCE(shipped_at, ?7) ELSE shipped_at END,
         updated_at = ?7
       WHERE id = ?8`,
    )
    .bind(
      update.status,
      blank(update.supplierOrderRef),
      blank(update.carrier),
      blank(update.trackingNumber),
      safeTrackingUrl(blank(update.trackingUrl)) ?? null,
      blank(update.notes),
      now,
      orderId,
    )
    .run();
  return (result.meta.changes ?? 0) > 0;
}
