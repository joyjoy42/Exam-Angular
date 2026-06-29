import { HttpErrorResponse } from '@angular/common/http';
import {
  ConflictError,
  DomainError,
  ExternalServiceError,
  NetworkError,
  NotFoundError,
  UnknownApiError,
  ValidationError,
} from '@domain/shared/domain-error';

interface BackendErrorBody {
  readonly message?: string;
}

/**
 * badwallet-api/payment-service share one error envelope:
 * { timestamp, status, error, message }. We trust `status` for the error
 * *kind* and forward the backend's own `message` verbatim — it is already a
 * human-readable business message (e.g. "Insufficient funds") and is a more
 * reliable source of truth than guessing from keywords on our side.
 */
export function mapHttpErrorToDomainError(error: HttpErrorResponse): DomainError {
  const backendMessage = (error.error as BackendErrorBody | null)?.message;
  const message = backendMessage || error.message || 'Unexpected error';

  switch (error.status) {
    case 0:
      return new NetworkError('Cannot reach the BadWallet API. Is the backend running on :8080?');
    case 400:
      return new ValidationError(message);
    case 404:
      return new NotFoundError(message);
    case 409:
      return new ConflictError(message);
    case 502:
      return new ExternalServiceError(message);
    default:
      return new UnknownApiError(message, error.status);
  }
}
