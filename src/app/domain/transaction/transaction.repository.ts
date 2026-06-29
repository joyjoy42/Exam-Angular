import { Observable } from 'rxjs';
import { Wallet } from '@domain/wallet/wallet.entity';
import { PaymentMethod, Transaction } from './transaction.entity';

export interface DepositInput {
  readonly walletId: number;
  readonly amount: number;
  readonly paymentMethod: PaymentMethod;
}

export interface WithdrawInput {
  readonly phoneNumber: string;
  readonly amount: number;
}

export interface TransferInput {
  readonly senderPhone: string;
  readonly receiverPhone: string;
  readonly amount: number;
}

export interface TransferResult {
  readonly sender: Wallet;
  readonly receiver: Wallet;
}

export abstract class TransactionRepository {
  abstract deposit(input: DepositInput): Observable<Wallet>;
  abstract withdraw(input: WithdrawInput): Observable<Wallet>;
  abstract transfer(input: TransferInput): Observable<TransferResult>;
  abstract getHistory(phoneNumber: string): Observable<Transaction[]>;
}
