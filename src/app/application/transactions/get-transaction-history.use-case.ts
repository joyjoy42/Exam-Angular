import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Transaction } from '@domain/transaction/transaction.entity';
import { TransactionRepository } from '@domain/transaction/transaction.repository';
import { UseCase } from '@application/use-case';

@Injectable({ providedIn: 'root' })
export class GetTransactionHistoryUseCase implements UseCase<string, Transaction[]> {
  constructor(private readonly transactions: TransactionRepository) {}

  execute(phoneNumber: string): Observable<Transaction[]> {
    return this.transactions.getHistory(phoneNumber);
  }
}
