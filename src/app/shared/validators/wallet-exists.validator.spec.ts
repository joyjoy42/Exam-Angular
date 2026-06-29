import { FormControl, ValidationErrors } from '@angular/forms';
import { Observable, of } from 'rxjs';
import { CheckWalletExistsUseCase } from '@application/wallet/check-wallet-exists.use-case';
import { walletExistsValidator } from './wallet-exists.validator';

function fakeUseCase(exists: boolean, onCall?: () => void): CheckWalletExistsUseCase {
  return {
    execute: () => {
      onCall?.();
      return of(exists);
    },
  } as unknown as CheckWalletExistsUseCase;
}

function run(validator: ReturnType<typeof walletExistsValidator>, value: string): Observable<ValidationErrors | null> {
  return validator(new FormControl(value)) as Observable<ValidationErrors | null>;
}

describe('walletExistsValidator', () => {
  it('resolves to null when the wallet exists', (done) => {
    const validator = walletExistsValidator(fakeUseCase(true));
    run(validator, '+221770000003').subscribe((result) => {
      expect(result).toBeNull();
      done();
    });
  });

  it('resolves to walletNotFound when the wallet does not exist', (done) => {
    const validator = walletExistsValidator(fakeUseCase(false));
    run(validator, '+221770000099').subscribe((result) => {
      expect(result).toEqual({ walletNotFound: true });
      done();
    });
  });

  it('skips the HTTP check entirely for a malformed number', (done) => {
    let called = false;
    const validator = walletExistsValidator(fakeUseCase(true, () => (called = true)));
    run(validator, '123').subscribe((result) => {
      expect(result).toBeNull();
      expect(called).toBe(false);
      done();
    });
  });
});
