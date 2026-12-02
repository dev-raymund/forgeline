import type { Metadata } from "next";
import type { ReactNode } from "react";
import { connection } from "next/server";
import { logout } from "./actions";
import { CopyButton, FulfilmentForm, LoginForm } from "@/components/admin/admin-forms";
import { Container } from "@/components/ui/container";
import { isAdminConfigured, isAdminSession } from "@/lib/admin-auth";
import { REGIONS } from "@/lib/address";
import { MARKETS } from "@/lib/markets";
import { STATUS_LABELS } from "@/lib/order-status";
import { listOrders, type StoredOrder } from "@/lib/orders";

export const metadata: Metadata = {
  title: "Orders",
  robots: { index: false, follow: false, nocache: true },
};

const dateTime = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

function when(iso: string | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : `${dateTime.format(date)} UTC`;
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <main className="flex-1 bg-background py-10">
      <Container>{children}</Container>
    </main>
  );
}

/** Owner's private orders page: everything needed to place and track each order. */
export default async function AdminOrdersPage() {
  await connection();

  if (!isAdminConfigured()) {
    return (
      <Shell>
        <h1 className="text-title font-extrabold">Orders</h1>
        <p className="mt-4 max-w-prose text-sm text-muted">
          The orders page isn&apos;t configured: no admin token is set for this site, so access is
          denied.
        </p>
      </Shell>
    );
  }

  if (!(await isAdminSession())) {
    return (
      <Shell>
        <h1 className="text-title font-extrabold">Orders</h1>
        <p className="mt-2 text-sm text-muted">Sign in with the admin token.</p>
        <LoginForm />
      </Shell>
    );
  }

  let orders: StoredOrder[] | null = null;
  let failed = false;
  try {
    orders = await listOrders();
  } catch (error) {
    console.error("[admin] Listing orders failed.", error);
    failed = true;
  }

  return (
    <Shell>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <h1 className="text-title font-extrabold">Orders</h1>
          <p className="mt-1 text-sm text-muted">
            Newest first{orders ? ` · ${orders.length} shown` : ""}. Times in UTC.
          </p>
        </div>
        <form action={logout}>
          <button type="submit" className="text-sm underline underline-offset-4">
            Sign out
          </button>
        </form>
      </div>

      {failed || orders === null ? (
        <p role="alert" className="mt-8 text-sm text-accent-ink">
          {failed
            ? "The orders database couldn't be read. Try again shortly."
            : "The orders database isn't connected in this environment."}
        </p>
      ) : orders.length === 0 ? (
        <p className="mt-8 text-sm text-muted">No orders yet.</p>
      ) : (
        <ul className="mt-8 space-y-8">
          {orders.map((order) => (
            <li key={order.id}>
              <OrderCard order={order} />
            </li>
          ))}
        </ul>
      )}
    </Shell>
  );
}

function OrderCard({ order }: { order: StoredOrder }) {
  const address = order.shipAddress;
  const countryName = MARKETS.find((market) => market.code === address.country)?.label ?? address.country;
  const stateName =
    REGIONS[order.market]?.find((region) => region.code === address.state)?.name ?? address.state;

  const rows: [string, string | undefined][] = [
    ["Your Order Number", order.id],
    ["Consignee", order.shipName],
    ["Address line 1", address.line1],
    ["Address line 2", address.line2],
    ["City", address.city],
    ["State / province", stateName],
    ["State code", address.state],
    ["Postcode", address.postcode],
    ["Country", countryName],
    ["Country code", address.country],
    ["Phone", address.phone],
    ["Email", order.email],
  ];

  const allText = [
    ...rows.filter(([, value]) => value).map(([label, value]) => `${label}: ${value}`),
    "Items:",
    ...order.items.map(
      (item) => `- ${item.quantity} × ${item.name}${item.productId ? ` (${item.productId})` : ""}`,
    ),
  ].join("\n");

  return (
    <article
      aria-labelledby={`order-${order.id}`}
      className="rounded-lg border border-line bg-surface/60 p-5 md:p-6"
    >
      <header className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id={`order-${order.id}`} className="font-mono text-base font-medium">
          {order.id}
        </h2>
        <p className="text-sm">
          <span className="rounded-full border border-line-strong px-2.5 py-0.5 font-medium">
            {STATUS_LABELS[order.status]}
          </span>
          <span className="ml-3 text-muted">Paid {when(order.createdAt)}</span>
        </p>
      </header>

      <div className="mt-5 grid gap-8 lg:grid-cols-12">
        <section aria-label="Supplier order details" className="lg:col-span-7">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-medium">Supplier order details</h3>
            <CopyButton value={allText} label={`all details for order ${order.id}`} />
          </div>
          <dl className="mt-3 divide-y divide-line border-y border-line text-sm">
            {rows.map(([label, value]) => (
              <div key={label} className="flex items-center gap-3 py-1.5">
                <dt className="w-36 shrink-0 text-muted">{label}</dt>
                <dd className="min-w-0 flex-1 break-words">{value || <span className="text-muted">—</span>}</dd>
                {value ? <CopyButton value={value} label={label} /> : null}
              </div>
            ))}
          </dl>

          <h3 className="mt-5 text-sm font-medium">Items</h3>
          <ul className="mt-2 divide-y divide-line border-y border-line text-sm">
            {order.items.map((item, index) => (
              <li key={`${item.productId ?? item.name}-${index}`} className="flex items-center gap-3 py-1.5">
                <span className="w-10 shrink-0 tabular-nums font-medium">× {item.quantity}</span>
                <span className="min-w-0 flex-1">
                  {item.name}
                  {item.productId ? <span className="ml-2 font-mono text-xs text-muted">{item.productId}</span> : null}
                </span>
                <CopyButton value={item.name} label={`item name ${item.name}`} />
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-muted">
            Total paid {order.totalValue} {order.currency}
            {order.paypalCaptureId ? ` · PayPal capture ${order.paypalCaptureId}` : ""}
            {order.shippedAt ? ` · Shipped ${when(order.shippedAt)}` : ""}
            {` · Updated ${when(order.updatedAt)}`}
          </p>
        </section>

        <section aria-label="Fulfilment" className="lg:col-span-5">
          <h3 className="text-sm font-medium">Fulfilment</h3>
          <div className="mt-3">
            <FulfilmentForm
              order={{
                orderId: order.id,
                status: order.status,
                supplierOrderRef: order.supplierOrderRef,
                carrier: order.carrier,
                trackingNumber: order.trackingNumber,
                trackingUrl: order.trackingUrl,
                notes: order.notes,
              }}
            />
          </div>
        </section>
      </div>
    </article>
  );
}
