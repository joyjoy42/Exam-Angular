import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { WalletBalance } from '@domain/wallet/wallet.entity';
import { WalletRepository } from '@domain/wallet/wallet.repository';
import { UseCase } from '@application/use-case';

@Injectable({ providedIn: 'root' })
export class GetWalletBalanceUseCase implements UseCase<string, WalletBalance> {
  constructor(private readonly wallets: WalletRepository) {}

  execute(phoneNumber: string): Observable<WalletBalance> {
    return this.wallets.getBalance(phoneNumber);
  }
}
