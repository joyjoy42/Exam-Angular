import { PhoneFormatPipe } from './phone-format.pipe';

describe('PhoneFormatPipe', () => {
  const pipe = new PhoneFormatPipe();

  it('groups a Senegalese E.164 number as "+221 XX XXX XX XX"', () => {
    expect(pipe.transform('+221770000003')).toBe('+221 77 000 00 03');
  });

  it('passes through numbers it does not recognize', () => {
    expect(pipe.transform('+15551234567')).toBe('+15551234567');
  });

  it('returns an empty string for null/undefined', () => {
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform(undefined)).toBe('');
  });
});
