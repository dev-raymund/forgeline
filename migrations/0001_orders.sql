-- Paid orders. One row per captured PayPal order; the PayPal order id is the
-- reference the buyer sees. Times are ISO 8601 UTC strings. Money is the
-- decimal string PayPal returned (e.g. "49.00"), never a float.
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'paid'
    CHECK (status IN ('paid', 'ordered_from_supplier', 'shipped', 'delivered', 'refunded', 'cancelled')),
  market TEXT NOT NULL,
  email TEXT NOT NULL,
  ship_name TEXT NOT NULL,
  -- {"line1","line2","city","state","postcode","country","phone"}
  ship_address TEXT NOT NULL,
  -- [{"productId","name","quantity","unitPrice"}]
  items TEXT NOT NULL,
  total_value TEXT NOT NULL,
  currency TEXT NOT NULL,
  paypal_capture_id TEXT,
  supplier_order_ref TEXT,
  carrier TEXT,
  tracking_number TEXT,
  tracking_url TEXT,
  shipped_at TEXT,
  notes TEXT,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS orders_email_idx ON orders (email);
CREATE INDEX IF NOT EXISTS orders_created_idx ON orders (created_at);
