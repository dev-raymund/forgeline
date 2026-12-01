/**
 * Server-side checkout with PayPal Orders v2.
 *
 * Prices are always computed here from the catalog; the browser only sends
 * product IDs and quantities. PayPal collects the buyer's payment and shipping
 * address. Captured orders are also stored (lib/orders.ts) for tracking and
 * manual fulfilment. Import this module only from Route Handlers.
 *
 * Checkout is off unless CHECKOUT_ENABLED is "true" and PayPal credentials are
 * set. The live site keeps it off until launch.
 */
import { getProducts } from "./catalog";
import { MAX_LINE_QUANTITY } from "./cart-limits";
import { checkCustomer, type CustomerDetails } from "./address";
import { isMarket, type Market } from "./markets";
import type { NewOrder } from "./orders";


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
export async function priceLines(input: unknown, market: Market) {
  if (!Array.isArray(input) || input.length === 0 || input.length > 50) {
    throw new CheckoutError("Your cart is empty or too large.", 400);
  }
  const products = new Map((await getProducts()).map((p) => [p.id, p]));
  const lines = input.map((raw) => {
    const line = raw as Partial<CheckoutLineInput>;
    const product = typeof line.productId === "string" ? products.get(line.productId) : undefined;
    const quantity = line.quantity;
    const price = product?.marketPrices?.[market] ?? product?.price;
    if (
      !product ||
      !price ||
      price.currency !== "USD" ||
      !Number.isSafeInteger(quantity) ||
      (quantity as number) < 1 ||
      (quantity as number) > MAX_LINE_QUANTITY
    ) {
      throw new CheckoutError("An item in your cart is no longer available.", 400);
    }
    return { product, quantity: quantity as number, unitCents: price.amount };
  });
  const totalCents = lines.reduce((sum, l) => sum + l.unitCents * l.quantity, 0);
  return { lines, totalCents };
}

/** custom_id carries the market (for the capture check) and the contact email. */
function customId(market: Market, customer: CustomerDetails): string {
  return `${market}|${customer.email}${customer.phone ? `|${customer.phone}` : ""}`.slice(0, 127);
}

function parseCustomId(value: string | undefined): {
  market?: Market;
  email?: string;
  phone?: string;
} {
  const [market, email, phone] = (value ?? "").split("|");
  return {
    market: isMarket(market) ? market : undefined,
    email: email || undefined,
    phone: phone || undefined,
  };
}

/**
 * Creates a PayPal order for the cart, priced on the server, shipping to the
 * address the shopper entered on our checkout. PayPal shows that address and
 * doesn't let the buyer change it (SET_PROVIDED_ADDRESS).
 *
 * @param origin The site origin, used for PayPal's return and cancel pages when
 * it uses a full-page redirect instead of a popup.
 */
export async function createOrder(
  input: unknown,
  marketInput: unknown,
  customerInput: unknown,
  origin: string,
): Promise<string> {
  if (!isMarket(marketInput)) throw new CheckoutError("Choose where to ship your order.", 400);
  const market = marketInput;
  const { details: customer, errors } = checkCustomer(customerInput, market);
  if (Object.keys(errors).length > 0) {
    throw new CheckoutError("Please check your delivery details and try again.", 400);
  }
  const { lines, totalCents } = await priceLines(input, market);
  const [givenName, ...rest] = customer.fullName.split(" ");
  const order = await paypal<{ id: string }>("/v2/checkout/orders", {
    method: "POST",
    body: JSON.stringify({
      intent: "CAPTURE",
      payer: {
        email_address: customer.email,
        name: { given_name: givenName, surname: rest.join(" ") || givenName },
      },
      purchase_units: [
        {
          description: "FORGELINE order",
          custom_id: customId(market, customer),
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
          shipping: {
            type: "SHIPPING",
            name: { full_name: customer.fullName },
            address: {
              address_line_1: customer.line1,
              ...(customer.line2 ? { address_line_2: customer.line2 } : {}),
              admin_area_2: customer.city,
              admin_area_1: customer.state,
              postal_code: customer.postcode,
              country_code: market,
            },
          },
        },
      ],
      application_context: {
        brand_name: "FORGELINE",
        shipping_preference: "SET_PROVIDED_ADDRESS",
        user_action: "PAY_NOW",
        return_url: `${origin}/checkout?paypal=return`,
        cancel_url: `${origin}/checkout?paypal=cancel`,
      },
    }),
  });
  return order.id;
}

interface PayPalMoney {
  currency_code: string;
  value: string;
}

interface PayPalOrder {
  id: string;
  status: string;
  payer?: { email_address?: string };
  purchase_units?: {
    custom_id?: string;
    amount?: PayPalMoney;
    items?: { name: string; sku?: string; quantity: string; unit_amount: PayPalMoney }[];
    payments?: { captures?: { id?: string; status?: string }[] };
    shipping?: {
      name?: { full_name?: string };
      address?: {
        country_code?: string;
        address_line_1?: string;
        address_line_2?: string;
        admin_area_2?: string;
        admin_area_1?: string;
        postal_code?: string;
      };
    };
  }[];
}

/** What the confirmation page shows. Contains no card or full address data. */
export interface OrderSummary {
  orderId: string;
  market: Market;
  total: PayPalMoney;
  items: { name: string; quantity: number; unitPrice: PayPalMoney }[];
  shipToName?: string;
  /** Delivery address lines, as entered at checkout. */
  shipToAddress?: string[];
  email?: string;
}

/** A captured payment: the buyer's summary plus the full record to store. */
export interface CapturedOrder {
  summary: OrderSummary;
  record: NewOrder;
}

/**
 * Captures an approved order, but only if it ships to a country we serve.
 * An order we refuse is never captured, so the buyer isn't charged.
 */
export async function captureOrder(orderId: unknown): Promise<CapturedOrder> {
  if (typeof orderId !== "string" || !/^[A-Z0-9]{10,40}$/.test(orderId)) {
    throw new CheckoutError("Invalid order.", 400);
  }
  const order = await paypal<PayPalOrder>(`/v2/checkout/orders/${orderId}`, { method: "GET" });
  if (order.status !== "APPROVED") {
    throw new CheckoutError("The payment hasn't been approved yet. You have not been charged.", 409);
  }
  const unit = order.purchase_units?.[0];
  const { market, email: contactEmail, phone } = parseCustomId(unit?.custom_id);
  const country = unit?.shipping?.address?.country_code;
  if (!isMarket(market) || country !== market) {
    const names: Record<Market, string> = { US: "the United States", AU: "Australia" };
    throw new CheckoutError(
      isMarket(market)
        ? `This order was priced for delivery to ${names[market]}, but the PayPal address is elsewhere. Choose the matching country in your cart and try again. You have not been charged.`
        : "Sorry, we can't ship to that address. You have not been charged.",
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
  const summary: OrderSummary = {
    orderId: captured.id,
    market,
    total: unit?.amount ?? { currency_code: "USD", value: "" },
    items: (unit?.items ?? []).map((item) => ({
      name: item.name,
      quantity: Number(item.quantity),
      unitPrice: item.unit_amount,
    })),
    shipToName: unit?.shipping?.name?.full_name,
    shipToAddress: [
      unit?.shipping?.address?.address_line_1,
      unit?.shipping?.address?.address_line_2,
      [
        unit?.shipping?.address?.admin_area_2,
        unit?.shipping?.address?.admin_area_1,
        unit?.shipping?.address?.postal_code,
      ]
        .filter(Boolean)
        .join(" "),
    ].filter((line): line is string => Boolean(line)),
    email: contactEmail ?? order.payer?.email_address,
  };
  const address = unit?.shipping?.address;
  const record: NewOrder = {
    id: captured.id,
    market,
    email: summary.email ?? "",
    shipName: summary.shipToName ?? "",
    shipAddress: {
      line1: address?.address_line_1 ?? "",
      ...(address?.address_line_2 ? { line2: address.address_line_2 } : {}),
      city: address?.admin_area_2 ?? "",
      state: address?.admin_area_1 ?? "",
      postcode: address?.postal_code ?? "",
      country: market,
      ...(phone ? { phone } : {}),
    },
    items: (unit?.items ?? []).map((item) => ({
      ...(item.sku ? { productId: item.sku } : {}),
      name: item.name,
      quantity: Number(item.quantity),
      unitPrice: item.unit_amount.value,
    })),
    totalValue: summary.total.value,
    currency: summary.total.currency_code,
    paypalCaptureId: captured.purchase_units?.[0]?.payments?.captures?.[0]?.id,
  };
  return { summary, record };
}
