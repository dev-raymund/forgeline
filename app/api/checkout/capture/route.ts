import { CheckoutError, captureOrder, isCheckoutEnabled } from "@/lib/checkout";

export async function POST(request: Request) {
  if (!isCheckoutEnabled()) {
    return Response.json({ error: "Checkout is not available yet." }, { status: 503 });
  }
  try {
    const body = (await request.json()) as { orderId?: unknown };
    const result = await captureOrder(body.orderId);
    return Response.json(result);
  } catch (error) {
    const status = error instanceof CheckoutError ? error.status : 500;
    const message =
      error instanceof CheckoutError
        ? error.message
        : "We couldn't confirm the payment. Please contact us before trying again.";
    return Response.json({ error: message }, { status });
  }
}
