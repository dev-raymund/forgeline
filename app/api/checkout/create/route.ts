import { CheckoutError, createOrder, isCheckoutEnabled } from "@/lib/checkout";

export async function POST(request: Request) {
  if (!isCheckoutEnabled()) {
    return Response.json({ error: "Checkout is not available yet." }, { status: 503 });
  }
  try {
    const body = (await request.json()) as { lines?: unknown; market?: unknown; customer?: unknown };
    const orderId = await createOrder(body.lines, body.market, body.customer, new URL(request.url).origin);
    return Response.json({ orderId });
  } catch (error) {
    const status = error instanceof CheckoutError ? error.status : 500;
    const message =
      error instanceof CheckoutError ? error.message : "Something went wrong. You have not been charged.";
    return Response.json({ error: message }, { status });
  }
}
