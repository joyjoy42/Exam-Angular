import { AbstractControl, AsyncValidatorFn, ValidationErrors } from '@angular/forms';
import { Observable, catchError, map, of } from 'rxjs';
import { isValidPhoneFormat } from '@domain/shared/phone';
import { CheckWalletExistsUseCase } from '@application/wallet/check-wallet-exists.use-case';

/**
 * Async validator: confirms a destination phone number actually has a
 * wallet before letting the transfer form submit. Paired with the
 * `destination` control's `updateOn: 'blur'` so the HTTP check fires once
 * per edit, not on every keystroke.
 */
export function walletExistsValidator(checkWalletExists: CheckWalletExistsUseCase): AsyncValidatorFn {
  return (control: AbstractControl): Observable<ValidationErrors | null> => {
    const value = control.value as string | null;
    if (!isValidPhoneFormat(value)) {
      return of(null);
    }
    return checkWalletExists.execute(value!).pipe(
      map((exists) => (exists ? null : { walletNotFound: true })),
      catchError(() => of(null)),
    );
  };
}
