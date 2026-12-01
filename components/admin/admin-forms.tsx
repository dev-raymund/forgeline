"use client";

import { useActionState, useId, useState } from "react";
import { login, saveFulfilment, type FormMessage } from "@/app/admin/orders/actions";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { STATUS_LABELS, type OrderStatus } from "@/lib/order-status";

const inputClass =
  "mt-1 block h-10 w-full rounded-md border border-line-strong bg-background px-3 text-sm focus-visible:border-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-foreground";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, {} as FormMessage);
  const id = useId();
  return (
    <form action={action} className="mt-8 max-w-sm space-y-4">
      <div>
        <label htmlFor={id} className="text-sm font-medium">
          Admin token
        </label>
        <input
          id={id}
          name="token"
          type="password"
          required
          autoComplete="current-password"
          aria-invalid={state.message ? true : undefined}
          aria-describedby={state.message ? `${id}-error` : undefined}
          className={inputClass}
        />
        {state.message && (
          <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm text-accent-ink">
            {state.message}
          </p>
        )}
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Checking…" : "Sign in"}
      </Button>
    </form>
  );
}

/** Copies a value to the clipboard and says so to screen readers. */
export function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1500);
        } catch {
          setCopied(false);
        }
      }}
      className="shrink-0 rounded-full border border-line-strong px-2.5 py-0.5 text-xs hover:border-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-foreground"
    >
      <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
      <span className="sr-only"> {label}</span>
    </button>
  );
}

export interface FulfilmentValues {
  orderId: string;
  status: OrderStatus;
  supplierOrderRef?: string;
  carrier?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  notes?: string;
}

export function FulfilmentForm({ order }: { order: FulfilmentValues }) {
  const [state, action, pending] = useActionState(saveFulfilment, {} as FormMessage);
  const id = useId();
  const input = (name: keyof FulfilmentValues, label: string, type = "text") => (
    <div>
      <label htmlFor={`${id}-${name}`} className="text-xs font-medium text-muted">
        {label}
      </label>
      <input
        id={`${id}-${name}`}
        name={name}
        type={type}
        defaultValue={order[name] ?? ""}
        className={inputClass}
      />
    </div>
  );
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="orderId" value={order.orderId} />
      <div>
        <label htmlFor={`${id}-status`} className="text-xs font-medium text-muted">
          Status
        </label>
        <select id={`${id}-status`} name="status" defaultValue={order.status} className={inputClass}>
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      {input("supplierOrderRef", "Supplier order ref")}
      <div className="grid gap-3 sm:grid-cols-2">
        {input("carrier", "Carrier")}
        {input("trackingNumber", "Tracking number")}
      </div>
      {input("trackingUrl", "Tracking link (https://…)", "url")}
      <div>
        <label htmlFor={`${id}-notes`} className="text-xs font-medium text-muted">
          Private notes
        </label>
        <textarea
          id={`${id}-notes`}
          name="notes"
          rows={2}
          defaultValue={order.notes ?? ""}
          className={cn(inputClass, "h-auto py-2")}
        />
      </div>
      <div className="flex items-center gap-3">
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? "Saving…" : "Save"}
        </Button>
        <p
          role="status"
          className={cn("text-sm", state.ok ? "text-muted" : "text-accent-ink")}
        >
          {state.message}
        </p>
      </div>
    </form>
  );
}
