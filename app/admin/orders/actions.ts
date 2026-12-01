"use server";

import { refresh } from "next/cache";
import { isAdminSession, signIn, signOut } from "@/lib/admin-auth";
import { isOrderStatus, ORDER_ID_PATTERN, updateOrder } from "@/lib/orders";

export interface FormMessage {
  ok?: boolean;
  message?: string;
}

export async function login(_previous: FormMessage, formData: FormData): Promise<FormMessage> {
  const token = String(formData.get("token") ?? "").slice(0, 512);
  if (await signIn(token)) {
    refresh();
    return { ok: true };
  }
  return { message: "That token isn't right." };
}

export async function logout(): Promise<void> {
  await signOut();
  refresh();
}

const text = (formData: FormData, name: string, max: number) =>
  String(formData.get(name) ?? "").trim().slice(0, max);

/** Saves the owner's fulfilment details for one order. */
export async function saveFulfilment(
  _previous: FormMessage,
  formData: FormData,
): Promise<FormMessage> {
  if (!(await isAdminSession())) return { message: "Your session has ended. Sign in again." };

  const orderId = text(formData, "orderId", 64);
  const status = formData.get("status");
  if (!ORDER_ID_PATTERN.test(orderId) || !isOrderStatus(status)) {
    return { message: "Invalid order or status." };
  }
  const trackingUrl = text(formData, "trackingUrl", 500);
  if (trackingUrl && !/^https:\/\/\S+$/i.test(trackingUrl)) {
    return { message: "The tracking link must start with https://." };
  }
  try {
    const saved = await updateOrder(orderId, {
      status,
      supplierOrderRef: text(formData, "supplierOrderRef", 100),
      carrier: text(formData, "carrier", 100),
      trackingNumber: text(formData, "trackingNumber", 100),
      trackingUrl,
      notes: text(formData, "notes", 2000),
    });
    if (!saved) return { message: "Order not found, or the database isn't available." };
  } catch (error) {
    console.error(`[admin] Updating order ${orderId} failed.`, error);
    return { message: "Saving failed. Try again." };
  }
  refresh();
  return { ok: true, message: "Saved." };
}
