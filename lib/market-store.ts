/**
 * The shopper's chosen delivery country, kept in this browser. Import from
 * Client Components only.
 */
import { useSyncExternalStore } from "react";
import { DEFAULT_MARKET, isMarket, type Market } from "./markets";

const STORAGE_KEY = "forgeline:market:v1";
const listeners = new Set<() => void>();
let current: Market | null = null;

function read(): Market {
  if (current) return current;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    current = isMarket(stored) ? stored : DEFAULT_MARKET;
  } catch {
    current = DEFAULT_MARKET;
  }
  return current;
}

export function setMarket(market: Market): void {
  current = market;
  try {
    window.localStorage.setItem(STORAGE_KEY, market);
  } catch {
    // Storage can be unavailable; the choice still applies for this visit.
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useMarket(): Market {
  return useSyncExternalStore(subscribe, read, () => DEFAULT_MARKET);
}
