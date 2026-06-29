import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Wallet } from '@domain/wallet/wallet.entity';
import { DepositInput, TransactionRepository } from '@domain/transaction/transaction.repository';
import { UseCase } from '@application/use-case';

@Injectable({ providedIn: 'root' })
export class DepositUseCase implements UseCase<DepositInput, Wallet> {
  constructor(private readonly transactions: TransactionRepository) {}

  execute(input: DepositInput): Observable<Wallet> {
    return this.transactions.deposit(input);
  }
}
