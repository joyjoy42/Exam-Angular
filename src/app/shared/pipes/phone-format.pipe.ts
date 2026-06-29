import { Pipe, PipeTransform } from '@angular/core';

/** Formats a Senegalese-style E.164 number ("+221770000003") as "+221 77 000 00 03". */
@Pipe({ name: 'phoneFormat', standalone: true })
export class PhoneFormatPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (!value) {
      return '';
    }
    const digits = value.replace(/\D/g, '');
    if (digits.startsWith('221') && digits.length === 12) {
      const nsn = digits.slice(3).replace(/(\d{2})(\d{3})(\d{2})(\d{2})/, '$1 $2 $3 $4');
      return `+221 ${nsn}`;
    }
    return value;
  }
}
