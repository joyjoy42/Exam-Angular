import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { arePhoneNumbersEqual } from '@domain/shared/phone';

/** Group-level validator for the transfer form: the destination can't be the sender's own number. */
export function differentPhoneValidator(selfPhoneNumber: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const destination = group.get('destination')?.value as string | null;
    if (!destination) {
      return null;
    }
    return arePhoneNumbersEqual(destination, selfPhoneNumber) ? { samePhone: true } : null;
  };
}
