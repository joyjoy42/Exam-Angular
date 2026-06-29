import { HttpErrorResponse } from '@angular/common/http';
import {
  ConflictError,
  ExternalServiceError,
  NetworkError,
  NotFoundError,
  UnknownApiError,
  ValidationError,
} from '@domain/shared/domain-error';
import { mapHttpErrorToDomainError } from './api-error.mapper';

function errorResponse(status: number, message?: string): HttpErrorResponse {
  return new HttpErrorResponse({ status, error: message ? { message } : null });
}

describe('mapHttpErrorToDomainError', () => {
  it('maps 400 to ValidationError and forwards the backend message verbatim', () => {
    const error = mapHttpErrorToDomainError(errorResponse(400, 'Fonds insuffisants'));
    expect(error).toBeInstanceOf(ValidationError);
    expect(error.message).toBe('Fonds insuffisants');
  });

  it('maps 404 to NotFoundError', () => {
    expect(mapHttpErrorToDomainError(errorResponse(404, 'Wallet not found'))).toBeInstanceOf(NotFoundError);
  });

  it('maps 409 to ConflictError', () => {
    expect(mapHttpErrorToDomainError(errorResponse(409, 'Duplicate phone'))).toBeInstanceOf(ConflictError);
  });

  it('maps 502 to ExternalServiceError', () => {
    expect(mapHttpErrorToDomainError(errorResponse(502, 'payment-service unreachable'))).toBeInstanceOf(
      ExternalServiceError,
    );
  });

  it('maps a status-0 connection failure to NetworkError with a helpful message', () => {
    const error = mapHttpErrorToDomainError(errorResponse(0));
    expect(error).toBeInstanceOf(NetworkError);
    expect(error.message).toContain('8080');
  });

  it('falls back to UnknownApiError and keeps the original status for anything else', () => {
    const error = mapHttpErrorToDomainError(errorResponse(500, 'boom')) as UnknownApiError;
    expect(error).toBeInstanceOf(UnknownApiError);
    expect(error.status).toBe(500);
  });
});
