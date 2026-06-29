import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Wallet } from '@domain/wallet/wallet.entity';
import { TransactionRepository, WithdrawInput } from '@domain/transaction/transaction.repository';
import { UseCase } from '@application/use-case';

@Injectable({ providedIn: 'root' })
export class WithdrawUseCase implements UseCase<WithdrawInput, Wallet> {
  constructor(private readonly transactions: TransactionRepository) {}

  execute(input: WithdrawInput): Observable<Wallet> {
    return this.transactions.withdraw(input);
  }
}
