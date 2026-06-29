/**
 * Errors thrown by repository ports and surfaced to use-cases/components.
 * Infrastructure (infrastructure/http/api-error.mapper.ts) is the only place
 * allowed to construct these from a raw HttpErrorResponse, keeping the domain
 * layer itself free of any HTTP knowledge.
 */
export abstract class DomainError extends Error {
  abstract readonly code: string;
}

/** Backend returned 400 — request validation or a business rule violation (e.g. insufficient funds). */
export class ValidationError extends DomainError {
  override readonly code = 'VALIDATION_ERROR';
}

/** Backend returned 404 — wallet, facture or other resource does not exist. */
export class NotFoundError extends DomainError {
  override readonly code = 'NOT_FOUND';
}

/** Backend returned 409 — duplicate phone number / wallet code on creation. */
export class ConflictError extends DomainError {
  override readonly code = 'CONFLICT';
}

/** Backend returned 502 — payment-service unreachable from badwallet-api. */
export class ExternalServiceError extends DomainError {
  override readonly code = 'EXTERNAL_SERVICE_ERROR';
}

/** No HTTP response at all (status 0) — backend likely not running. */
export class NetworkError extends DomainError {
  override readonly code = 'NETWORK_ERROR';
}

/** Anything else — kept generic on purpose, callers fall back to the raw message. */
export class UnknownApiError extends DomainError {
  override readonly code = 'UNKNOWN_ERROR';
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
  }
}
