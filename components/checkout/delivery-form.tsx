"use client";

import { useEffect, useId, useMemo, useState } from "react";
import {
  checkCustomer,
  POSTCODE_LABEL,
  REGION_LABEL,
  REGIONS,
  type CustomerDetails,
  type FieldErrors,
} from "@/lib/address";
import type { Market } from "@/lib/markets";
import { cn } from "@/lib/cn";
import { Select } from "@/components/ui/select";

type Field = Exclude<keyof CustomerDetails, "country">;
type Values = Record<Field, string>;

const EMPTY: Values = {
  email: "",
  phone: "",
  fullName: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  postcode: "",
};

const STORAGE_KEY = "forgeline:delivery:v1";

function loadSaved(): Values | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? { ...EMPTY, ...(JSON.parse(raw) as Partial<Values>) } : null;
  } catch {
    return null;
  }
}

const inputClass =
  "mt-1.5 block h-12 w-full rounded-md border bg-surface px-3.5 text-base transition-colors placeholder:text-line-strong focus-visible:border-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-foreground";

/**
 * Contact and delivery address. Reports valid, normalised details (or null
 * while incomplete) to the parent. The server checks them again.
 */
export function DeliveryForm({
  market,
  onChange,
  revealErrors = false,
}: {
  market: Market;
  onChange: (details: CustomerDetails | null) => void;
  /** Show every field's error, e.g. after the shopper tries to continue. */
  revealErrors?: boolean;
}) {
  const formId = useId();
  const [values, setValues] = useState<Values>(() => loadSaved() ?? EMPTY);
  const [remember, setRemember] = useState(() => loadSaved() !== null);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});

  const { details, errors } = useMemo(() => checkCustomer(values, market), [values, market]);
  const valid = Object.keys(errors).length === 0;

  useEffect(() => {
    onChange(valid ? details : null);
  }, [valid, details, onChange]);

  useEffect(() => {
    try {
      if (remember) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
      else window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Storage unavailable: nothing is remembered.
    }
  }, [remember, values]);

  const set = (field: Field) => (event: { target: { value: string } }) =>
    setValues((previous) => ({ ...previous, [field]: event.target.value }));
  const blur = (field: Field) => () => setTouched((previous) => ({ ...previous, [field]: true }));
  const error = (field: Field): string | undefined =>
    revealErrors || touched[field] ? (errors as FieldErrors)[field] : undefined;

  // Changing country can invalidate the chosen state.
  const regions = REGIONS[market];
  const stateValue = regions.some((region) => region.code === values.state) ? values.state : "";

  const field = (
    name: Field,
    label: string,
    props: {
      autoComplete: string;
      type?: string;
      inputMode?: "email" | "tel" | "numeric" | "text";
      optional?: boolean;
      className?: string;
    },
  ) => {
    const id = `${formId}-${name}`;
    const message = error(name);
    return (
      <div className={props.className}>
        <label htmlFor={id} className="text-sm font-medium">
          {label}
          {props.optional && <span className="font-normal text-muted"> (optional)</span>}
        </label>
        <input
          id={id}
          name={name}
          type={props.type ?? "text"}
          inputMode={props.inputMode}
          autoComplete={props.autoComplete}
          value={values[name]}
          onChange={set(name)}
          onBlur={blur(name)}
          aria-required={props.optional ? undefined : true}
          aria-invalid={message ? true : undefined}
          aria-describedby={message ? `${id}-error` : undefined}
          className={cn(inputClass, message ? "border-accent-ink" : "border-line-strong")}
        />
        {message && (
          <p id={`${id}-error`} className="mt-1.5 text-sm text-accent-ink">
            {message}
          </p>
        )}
      </div>
    );
  };

  const stateId = `${formId}-state`;
  const stateError = error("state");

  return (
    <div className="space-y-8">
      <fieldset className="space-y-4">
        <legend className="text-sm font-medium text-muted">Contact</legend>
        {field("email", "Email", { autoComplete: "email", type: "email", inputMode: "email" })}
        <p className="-mt-2 text-xs text-muted">We send your order confirmation and tracking here.</p>
        {field("phone", "Phone", {
          autoComplete: "shipping tel",
          type: "tel",
          inputMode: "tel",
          optional: true,
        })}
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-sm font-medium text-muted">Delivery address</legend>
        {field("fullName", "Full name", { autoComplete: "shipping name" })}
        {field("line1", "Street address", { autoComplete: "shipping address-line1" })}
        {field("line2", "Apartment, suite, unit", {
          autoComplete: "shipping address-line2",
          optional: true,
        })}
        <div className="grid gap-4 sm:grid-cols-2">
          {field("city", market === "AU" ? "Suburb or city" : "City", {
            autoComplete: "shipping address-level2",
          })}
          <div>
            <label htmlFor={stateId} className="text-sm font-medium">
              {REGION_LABEL[market]}
            </label>
            <Select
              id={stateId}
              name="state"
              autoComplete="shipping address-level1"
              value={stateValue}
              onChange={set("state")}
              onBlur={blur("state")}
              aria-required="true"
              aria-invalid={stateError ? true : undefined}
              aria-describedby={stateError ? `${stateId}-error` : undefined}
              wrapperClassName="mt-1.5 flex w-full"
              className={stateError ? "border-accent-ink" : "border-line-strong"}
            >
              <option value="">Select…</option>
              {regions.map((region) => (
                <option key={region.code} value={region.code}>
                  {region.name}
                </option>
              ))}
            </Select>
            {stateError && (
              <p id={`${stateId}-error`} className="mt-1.5 text-sm text-accent-ink">
                {stateError}
              </p>
            )}
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {field("postcode", POSTCODE_LABEL[market], {
            autoComplete: "shipping postal-code",
            inputMode: "numeric",
          })}
        </div>
        <label className="flex cursor-pointer items-center gap-3 pt-1 text-sm">
          <input
            type="checkbox"
            checked={remember}
            onChange={(event) => setRemember(event.target.checked)}
            className="size-4 accent-[var(--color-foreground)]"
          />
          Remember these details on this device
        </label>
      </fieldset>
    </div>
  );
}
