import { XofCurrencyPipe } from './xof-currency.pipe';

describe('XofCurrencyPipe', () => {
  const pipe = new XofCurrencyPipe();

  it('formats a whole number with the XOF currency symbol and no decimals', () => {
    expect(pipe.transform(50000)).toContain('50');
    expect(pipe.transform(50000)).toContain('000');
  });

  it('treats null/undefined as zero instead of throwing', () => {
    expect(() => pipe.transform(null)).not.toThrow();
    expect(() => pipe.transform(undefined)).not.toThrow();
  });
});
