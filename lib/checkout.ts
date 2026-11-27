/**
 * Server-side checkout with PayPal Orders v2.
 *
 * Prices are always computed here from the catalog; the browser only sends
 * product IDs and quantities. PayPal collects the buyer's payment and shipping
 * address, and its dashboard and emails are the order record for manual
 * fulfilment. Import this module only from Route Handlers.
 *
 * Checkout is off unless CHECKOUT_ENABLED is "true" and PayPal credentials are
 * set. The live site keeps it off until launch.
 */
import { getProducts } from "./catalog";
import { MAX_LINE_QUANTITY } from "./cart-limits";

/** Countries we ship to with the prices currently shown. */
export const SHIPPING_COUNTRIES = ["US"] as const;

const PAYPAL_BASE = {
  sandbox: "https://api-m.sandbox.paypal.com",
  live: "https://api-m.paypal.com",
} as const;

export interface CheckoutLineInput {
  readonly productId: string;
  readonly quantity: number;
}

export class CheckoutError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export function isCheckoutEnabled(): boolean {
  return (
    process.env.CHECKOUT_ENABLED === "true" &&
    Boolean(process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID) &&
    Boolean(process.env.PAYPAL_CLIENT_SECRET)
  );
}

function paypalBase(): string {
  return process.env.PAYPAL_ENV === "live" ? PAYPAL_BASE.live : PAYPAL_BASE.sandbox;
}

async function accessToken(): Promise<string> {
  const id = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID ?? "";
  const secret = process.env.PAYPAL_CLIENT_SECRET ?? "";
  const response = await fetch(`${paypalBase()}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${btoa(`${id}:${secret}`)}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
    cache: "no-store",
  });
  if (!response.ok) throw new CheckoutError("Payment service unavailable.", 502);
  const data = (await response.json()) as { access_token: string };
  return data.access_token;
}

async function paypal<T>(path: string, init: RequestInit): Promise<T> {
  const token = await accessToken();
  const response = await fetch(`${paypalBase()}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...init.headers,
    },
    cache: "no-store",
  });
  if (!response.ok) {
    throw new CheckoutError("The payment service rejected the request.", 502);
  }
  return (await response.json()) as T;
}

/** Minor units (cents) to PayPal's decimal string, without floating point. */
function toValue(cents: number): string {
  return `${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, "0")}`;
}

/** Validates the lines and prices them from the catalog. */
export async function priceLines(input: unknown) {
  if (!Array.isArray(input) || input.length === 0 || input.length > 50) {
    throw new CheckoutError("Your cart is empty or too large.", 400);
  }
  const products = new Map((await getProducts()).map((p) => [p.id, p]));
  const lines = input.map((raw) => {
    const line = raw as Partial<CheckoutLineInput>;
    const product = typeof line.productId === "string" ? products.get(line.productId) : undefined;
    const quantity = line.quantity;
    if (
      !product?.price ||
      product.price.currency !== "USD" ||
      !Number.isSafeInteger(quantity) ||
      (quantity as number) < 1 ||
      (quantity as number) > MAX_LINE_QUANTITY
    ) {
      throw new CheckoutError("An item in your cart is no longer available.", 400);
    }
    return { product, quantity: quantity as number, unitCents: product.price.amount };
  });
  const totalCents = lines.reduce((sum, l) => sum + l.unitCents * l.quantity, 0);
  return { lines, totalCents };
}

/**
 * @param origin The site origin (for example https://forgeline.live), used for
 * PayPal's return and cancel pages when it uses a full-page redirect instead of
 * a popup.
 */
export async function createOrder(input: unknown, origin: string): Promise<string> {
  const { lines, totalCents } = await priceLines(input);
  const order = await paypal<{ id: string }>("/v2/checkout/orders", {
    method: "POST",
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [
        {
          description: "FORGELINE order",
          amount: {
            currency_code: "USD",
            value: toValue(totalCents),
            breakdown: { item_total: { currency_code: "USD", value: toValue(totalCents) } },
          },
          items: lines.map((l) => ({
            name: l.product.name.slice(0, 127),
            sku: l.product.id,
            quantity: String(l.quantity),
            unit_amount: { currency_code: "USD", value: toValue(l.unitCents) },
            category: "PHYSICAL_GOODS",
          })),
        },
      ],
      payment_source: {
        paypal: {
          experience_context: {
            brand_name: "FORGELINE",
            shipping_preference: "GET_FROM_FILE",
            user_action: "PAY_NOW",
            return_url: `${origin}/cart?paypal=return`,
            cancel_url: `${origin}/cart?paypal=cancel`,
          },
        },
      },
    }),
  });
  return order.id;
}

interface PayPalOrder {
  id: string;
  status: string;
  purchase_units?: { shipping?: { address?: { country_code?: string } } }[];
}

/**
 * Captures an approved order, but only if it ships to a country we serve.
 * An order we refuse is never captured, so the buyer isn't charged.
 */
export async function captureOrder(orderId: unknown) {
  if (typeof orderId !== "string" || !/^[A-Z0-9]{10,40}$/.test(orderId)) {
    throw new CheckoutError("Invalid order.", 400);
  }
  const order = await paypal<PayPalOrder>(`/v2/checkout/orders/${orderId}`, { method: "GET" });
  if (order.status !== "APPROVED") {
    throw new CheckoutError("The payment hasn't been approved yet. You have not been charged.", 409);
  }
  const country = order.purchase_units?.[0]?.shipping?.address?.country_code;
  if (!country || !(SHIPPING_COUNTRIES as readonly string[]).includes(country)) {
    throw new CheckoutError(
      "Sorry, we can only ship to the United States for now. You have not been charged.",
      422,
    );
  }
  const captured = await paypal<PayPalOrder>(`/v2/checkout/orders/${orderId}/capture`, {
    method: "POST",
    body: "{}",
  });
  if (captured.status !== "COMPLETED") {
    throw new CheckoutError("The payment was not completed. You have not been charged.", 402);
  }
  return { orderId: captured.id };
}
