import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { isValidPhoneFormat } from '@domain/shared/phone';

/** Sync validator mirroring the backend's phone format rule. Leaves emptiness to `Validators.required`. */
export function phoneFormatValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value as string | null;
    if (!value) {
      return null;
    }
    return isValidPhoneFormat(value) ? null : { phoneFormat: true };
  };
}
