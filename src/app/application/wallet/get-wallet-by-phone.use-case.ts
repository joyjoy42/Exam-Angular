import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Wallet } from '@domain/wallet/wallet.entity';
import { WalletRepository } from '@domain/wallet/wallet.repository';
import { UseCase } from '@application/use-case';

@Injectable({ providedIn: 'root' })
export class GetWalletByPhoneUseCase implements UseCase<string, Wallet> {
  constructor(private readonly wallets: WalletRepository) {}

  execute(phoneNumber: string): Observable<Wallet> {
    return this.wallets.getByPhone(phoneNumber);
  }
}
