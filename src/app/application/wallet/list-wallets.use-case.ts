import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { PagedResult } from '@domain/shared/paged-result';
import { Wallet } from '@domain/wallet/wallet.entity';
import { WalletRepository } from '@domain/wallet/wallet.repository';
import { UseCase } from '@application/use-case';

export interface ListWalletsRequest {
  readonly pageNumber: number;
  readonly pageSize: number;
}

@Injectable({ providedIn: 'root' })
export class ListWalletsUseCase implements UseCase<ListWalletsRequest, PagedResult<Wallet>> {
  constructor(private readonly wallets: WalletRepository) {}

  execute(request: ListWalletsRequest): Observable<PagedResult<Wallet>> {
    return this.wallets.list(request.pageNumber, request.pageSize);
  }
}
