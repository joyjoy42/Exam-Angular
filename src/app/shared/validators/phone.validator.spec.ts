import { FormControl } from '@angular/forms';
import { phoneFormatValidator } from './phone.validator';

describe('phoneFormatValidator', () => {
  const validator = phoneFormatValidator();

  it('accepts a well-formed E.164-ish number', () => {
    expect(validator(new FormControl('+221770000003'))).toBeNull();
  });

  it('accepts a number without the leading +', () => {
    expect(validator(new FormControl('221770000003'))).toBeNull();
  });

  it('rejects a number that is too short', () => {
    expect(validator(new FormControl('+22177'))).toEqual({ phoneFormat: true });
  });

  it('rejects letters', () => {
    expect(validator(new FormControl('+22177abcde03'))).toEqual({ phoneFormat: true });
  });

  it('leaves emptiness to Validators.required', () => {
    expect(validator(new FormControl(''))).toBeNull();
  });
});
