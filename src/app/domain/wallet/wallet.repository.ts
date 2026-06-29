import { Observable } from 'rxjs';
import { PagedResult } from '@domain/shared/paged-result';
import { Wallet, WalletBalance } from './wallet.entity';

export interface CreateWalletInput {
  readonly phoneNumber: string;
  readonly email: string;
  readonly initialBalance: number;
  readonly code: string;
  readonly currency: string;
}

/**
 * Port (in the Clean Architecture sense): the application layer depends only
 * on this abstract class. `infrastructure/wallet/http-wallet.repository.ts`
 * is the only concrete implementation, wired in `app.config.ts` — nothing
 * above this line knows HttpClient exists.
 */
export abstract class WalletRepository {
  abstract create(input: CreateWalletInput): Observable<Wallet>;
  abstract list(pageNumber: number, pageSize: number): Observable<PagedResult<Wallet>>;
  abstract getByPhone(phoneNumber: string): Observable<Wallet>;
  abstract getBalance(phoneNumber: string): Observable<WalletBalance>;
}
