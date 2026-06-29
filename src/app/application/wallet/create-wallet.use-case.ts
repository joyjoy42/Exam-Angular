import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Wallet } from '@domain/wallet/wallet.entity';
import { CreateWalletInput, WalletRepository } from '@domain/wallet/wallet.repository';
import { UseCase } from '@application/use-case';

@Injectable({ providedIn: 'root' })
export class CreateWalletUseCase implements UseCase<CreateWalletInput, Wallet> {
  constructor(private readonly wallets: WalletRepository) {}

  execute(input: CreateWalletInput): Observable<Wallet> {
    return this.wallets.create(input);
  }
}
