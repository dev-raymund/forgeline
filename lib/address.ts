/**
 * Delivery details collected at checkout, and the rules that check them.
 * Shared by the checkout form (instant feedback) and the server (final check),
 * so both always agree.
 */
import type { Market } from "./markets";

export interface CustomerDetails {
  readonly email: string;
  readonly phone?: string;
  readonly fullName: string;
  readonly line1: string;
  readonly line2?: string;
  readonly city: string;
  /** State or territory code, e.g. "CA" or "NSW". */
  readonly state: string;
  readonly postcode: string;
  readonly country: Market;
}

export const REGIONS: Readonly<Record<Market, readonly { code: string; name: string }[]>> = {
  US: [
    ["AL", "Alabama"], ["AK", "Alaska"], ["AZ", "Arizona"], ["AR", "Arkansas"], ["CA", "California"],
    ["CO", "Colorado"], ["CT", "Connecticut"], ["DE", "Delaware"], ["DC", "District of Columbia"],
    ["FL", "Florida"], ["GA", "Georgia"], ["HI", "Hawaii"], ["ID", "Idaho"], ["IL", "Illinois"],
    ["IN", "Indiana"], ["IA", "Iowa"], ["KS", "Kansas"], ["KY", "Kentucky"], ["LA", "Louisiana"],
    ["ME", "Maine"], ["MD", "Maryland"], ["MA", "Massachusetts"], ["MI", "Michigan"], ["MN", "Minnesota"],
    ["MS", "Mississippi"], ["MO", "Missouri"], ["MT", "Montana"], ["NE", "Nebraska"], ["NV", "Nevada"],
    ["NH", "New Hampshire"], ["NJ", "New Jersey"], ["NM", "New Mexico"], ["NY", "New York"],
    ["NC", "North Carolina"], ["ND", "North Dakota"], ["OH", "Ohio"], ["OK", "Oklahoma"], ["OR", "Oregon"],
    ["PA", "Pennsylvania"], ["RI", "Rhode Island"], ["SC", "South Carolina"], ["SD", "South Dakota"],
    ["TN", "Tennessee"], ["TX", "Texas"], ["UT", "Utah"], ["VT", "Vermont"], ["VA", "Virginia"],
    ["WA", "Washington"], ["WV", "West Virginia"], ["WI", "Wisconsin"], ["WY", "Wyoming"],
  ].map(([code, name]) => ({ code, name })),
  AU: [
    ["ACT", "Australian Capital Territory"], ["NSW", "New South Wales"], ["NT", "Northern Territory"],
    ["QLD", "Queensland"], ["SA", "South Australia"], ["TAS", "Tasmania"], ["VIC", "Victoria"],
    ["WA", "Western Australia"],
  ].map(([code, name]) => ({ code, name })),
};

export const REGION_LABEL: Readonly<Record<Market, string>> = { US: "State", AU: "State or territory" };
export const POSTCODE_LABEL: Readonly<Record<Market, string>> = { US: "ZIP code", AU: "Postcode" };

const POSTCODE: Readonly<Record<Market, RegExp>> = {
  US: /^\d{5}(-\d{4})?$/,
  AU: /^\d{4}$/,
};

export type FieldErrors = Partial<Record<keyof CustomerDetails, string>>;

const trim = (value: unknown) => (typeof value === "string" ? value.trim() : "");

/** Normalises raw input and returns the cleaned details plus any field errors. */
export function checkCustomer(raw: unknown, country: Market): { details: CustomerDetails; errors: FieldErrors } {
  const input = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const details: CustomerDetails = {
    email: trim(input.email).toLowerCase(),
    phone: trim(input.phone) || undefined,
    fullName: trim(input.fullName).replace(/\s+/g, " "),
    line1: trim(input.line1),
    line2: trim(input.line2) || undefined,
    city: trim(input.city),
    state: trim(input.state).toUpperCase(),
    postcode: trim(input.postcode).toUpperCase(),
    country,
  };
  const errors: FieldErrors = {};
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(details.email) || details.email.length > 120) {
    errors.email = "Enter a valid email address.";
  }
  if (details.phone && !/^\+?[\d\s()-]{7,20}$/.test(details.phone)) {
    errors.phone = "Enter a valid phone number, or leave it blank.";
  }
  if (details.fullName.length < 2 || details.fullName.length > 100) {
    errors.fullName = "Enter the recipient's full name.";
  }
  if (details.line1.length < 3 || details.line1.length > 100) {
    errors.line1 = "Enter the street address.";
  }
  if (details.line2 && details.line2.length > 100) errors.line2 = "Keep this under 100 characters.";
  if (details.city.length < 2 || details.city.length > 60) errors.city = "Enter the city or suburb.";
  if (!REGIONS[country].some((region) => region.code === details.state)) {
    errors.state = `Choose a ${REGION_LABEL[country].toLowerCase()}.`;
  }
  if (!POSTCODE[country].test(details.postcode)) {
    errors.postcode = `Enter a valid ${POSTCODE_LABEL[country]}.`;
  }
  return { details, errors };
}
