import { Injectable } from '@angular/core';
import { Observable, catchError, map, of, throwError } from 'rxjs';
import { NotFoundError } from '@domain/shared/domain-error';
import { WalletRepository } from '@domain/wallet/wallet.repository';
import { UseCase } from '@application/use-case';

/**
 * Used by the transfer form's async destination validator (see
 * shared/validators/wallet-exists.validator.ts) — turns a 404 into `false`
 * instead of an error, since "doesn't exist" is an expected outcome here,
 * not a failure.
 */
@Injectable({ providedIn: 'root' })
export class CheckWalletExistsUseCase implements UseCase<string, boolean> {
  constructor(private readonly wallets: WalletRepository) {}

  execute(phoneNumber: string): Observable<boolean> {
    return this.wallets.getByPhone(phoneNumber).pipe(
      map(() => true),
      catchError((error: unknown) => (error instanceof NotFoundError ? of(false) : throwError(() => error))),
    );
  }
}
