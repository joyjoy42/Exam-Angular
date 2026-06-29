import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { NotificationService } from '@shared/ui/toast/notification.service';
import { mapHttpErrorToDomainError } from './api-error.mapper';

/**
 * Global HTTP error handling: every failed request is translated into a
 * DomainError (see api-error.mapper.ts) and surfaced as a toast, then
 * re-thrown so a specific component can still react to it (e.g. show an
 * inline field error) in addition to the toast.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notifications = inject(NotificationService);

  return next(req).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        const domainError = mapHttpErrorToDomainError(error);
        notifications.showError(domainError.message);
        return throwError(() => domainError);
      }
      return throwError(() => error);
    }),
  );
};
