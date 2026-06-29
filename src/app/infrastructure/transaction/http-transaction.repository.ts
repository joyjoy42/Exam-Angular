import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '@environments/environment';
import { Transaction } from '@domain/transaction/transaction.entity';
import {
  DepositInput,
  TransactionRepository,
  TransferInput,
  TransferResult,
  WithdrawInput,
} from '@domain/transaction/transaction.repository';
import { Wallet } from '@domain/wallet/wallet.entity';
import { toWallet } from '@infrastructure/wallet/wallet.mapper';
import { WalletDto } from '@infrastructure/wallet/wallet.dto';
import {
  DepositRequestDto,
  TransactionDto,
  TransferRequestDto,
  TransferResponseDto,
  WithdrawRequestDto,
} from './transaction.dto';
import { toTransaction, toTransferResult } from './transaction.mapper';

@Injectable()
export class HttpTransactionRepository extends TransactionRepository {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/wallets`;

  override deposit(input: DepositInput): Observable<Wallet> {
    const body: DepositRequestDto = { amount: input.amount, paymentMethod: input.paymentMethod };
    return this.http.post<WalletDto>(`${this.base}/${input.walletId}/deposit`, body).pipe(map(toWallet));
  }

  override withdraw(input: WithdrawInput): Observable<Wallet> {
    const body: WithdrawRequestDto = input;
    return this.http.post<WalletDto>(`${this.base}/withdraw`, body).pipe(map(toWallet));
  }

  override transfer(input: TransferInput): Observable<TransferResult> {
    const body: TransferRequestDto = input;
    return this.http.post<TransferResponseDto>(`${this.base}/transfer`, body).pipe(map(toTransferResult));
  }

  override getHistory(phoneNumber: string): Observable<Transaction[]> {
    return this.http
      .get<TransactionDto[]>(`${this.base}/${encodeURIComponent(phoneNumber)}/transactions`)
      .pipe(map((dtos) => dtos.map(toTransaction)));
  }
}
