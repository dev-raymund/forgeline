import { CheckoutError, captureOrder, isCheckoutEnabled } from "@/lib/checkout";
import { saveOrder } from "@/lib/orders";

export async function POST(request: Request) {
  if (!isCheckoutEnabled()) {
    return Response.json({ error: "Checkout is not available yet." }, { status: 503 });
  }
  try {
    const body = (await request.json()) as { orderId?: unknown };
    const { summary, record } = await captureOrder(body.orderId);
    // The payment is complete. Saving never throws, so a storage problem is
    // logged and the buyer still gets their confirmation.
    await saveOrder(record);
    return Response.json(summary);
  } catch (error) {
    const status = error instanceof CheckoutError ? error.status : 500;
    const message =
      error instanceof CheckoutError
        ? error.message
        : "We couldn't confirm the payment. Please contact us before trying again.";
    return Response.json({ error: message }, { status });
  }
}
