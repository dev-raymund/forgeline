/** Order fulfilment statuses. Safe to import from client components. */
export const ORDER_STATUSES = [
  "paid",
  "ordered_from_supplier",
  "shipped",
  "delivered",
  "refunded",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === "string" && (ORDER_STATUSES as readonly string[]).includes(value);
}

/** Owner-facing labels (the admin orders page). */
export const STATUS_LABELS: Readonly<Record<OrderStatus, string>> = {
  paid: "Paid",
  ordered_from_supplier: "Ordered from supplier",
  shipped: "Shipped",
  delivered: "Delivered",
  refunded: "Refunded",
  cancelled: "Cancelled",
};
