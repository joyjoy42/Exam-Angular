import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { TransactionRepository, TransferInput, TransferResult } from '@domain/transaction/transaction.repository';
import { UseCase } from '@application/use-case';

@Injectable({ providedIn: 'root' })
export class TransferUseCase implements UseCase<TransferInput, TransferResult> {
  constructor(private readonly transactions: TransactionRepository) {}

  execute(input: TransferInput): Observable<TransferResult> {
    return this.transactions.transfer(input);
  }
}
