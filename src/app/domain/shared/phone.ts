/**
 * Mirrors badwallet-api's `@Pattern` constraint on phoneNumber (see
 * WalletCreateRequest in the backend). Kept here as a domain-level constant
 * so both the Reactive Forms validators and any future server-side-rule
 * change have a single source of truth.
 */
export const PHONE_PATTERN = /^\+?[0-9]{8,15}$/;

export function isValidPhoneFormat(value: string | null | undefined): boolean {
  return !!value && PHONE_PATTERN.test(value.trim());
}

export function arePhoneNumbersEqual(a: string | null | undefined, b: string | null | undefined): boolean {
  return !!a && !!b && a.trim() === b.trim();
}
