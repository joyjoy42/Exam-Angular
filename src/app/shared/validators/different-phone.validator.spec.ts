import { FormControl, FormGroup } from '@angular/forms';
import { differentPhoneValidator } from './different-phone.validator';

describe('differentPhoneValidator', () => {
  const selfPhone = '+221770000001';

  it('flags a destination equal to the sender', () => {
    const group = new FormGroup({ destination: new FormControl(selfPhone) });
    expect(differentPhoneValidator(selfPhone)(group)).toEqual({ samePhone: true });
  });

  it('passes when the destination differs', () => {
    const group = new FormGroup({ destination: new FormControl('+221770000002') });
    expect(differentPhoneValidator(selfPhone)(group)).toBeNull();
  });

  it('leaves emptiness to Validators.required', () => {
    const group = new FormGroup({ destination: new FormControl('') });
    expect(differentPhoneValidator(selfPhone)(group)).toBeNull();
  });
});
