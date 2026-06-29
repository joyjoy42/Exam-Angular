import { Pipe, PipeTransform } from '@angular/core';
import { TransactionType } from '@domain/transaction/transaction.entity';

const LABELS: Record<TransactionType, string> = {
  DEPOSIT: 'Dépôt',
  WITHDRAW: 'Retrait',
  TRANSFER_OUT: 'Transfert envoyé',
  TRANSFER_IN: 'Transfert reçu',
  PAYMENT: 'Paiement facture',
};

@Pipe({ name: 'transactionTypeLabel', standalone: true })
export class TransactionTypeLabelPipe implements PipeTransform {
  transform(value: TransactionType): string {
    return LABELS[value] ?? value;
  }
}
