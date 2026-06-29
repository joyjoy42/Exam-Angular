import { Pipe, PipeTransform } from '@angular/core';
import { FactureStatus } from '@domain/billing/facture.entity';

const LABELS: Record<FactureStatus, string> = {
  UNPAID: 'Impayée',
  PARTIALLY_PAID: 'Partiellement payée',
  PAID: 'Payée',
};

@Pipe({ name: 'factureStatusLabel', standalone: true })
export class FactureStatusLabelPipe implements PipeTransform {
  transform(value: FactureStatus): string {
    return LABELS[value] ?? value;
  }
}
