import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '@environments/environment';
import { PagedResult } from '@domain/shared/paged-result';
import { Wallet, WalletBalance } from '@domain/wallet/wallet.entity';
import { CreateWalletInput, WalletRepository } from '@domain/wallet/wallet.repository';
import { CreateWalletRequestDto, SpringPageDto, WalletBalanceDto, WalletDto } from './wallet.dto';
import { toPagedWallets, toWallet, toWalletBalance } from './wallet.mapper';

@Injectable()
export class HttpWalletRepository extends WalletRepository {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/wallets`;

  override create(input: CreateWalletInput): Observable<Wallet> {
    const body: CreateWalletRequestDto = input;
    return this.http.post<WalletDto>(this.base, body).pipe(map(toWallet));
  }

  override list(pageNumber: number, pageSize: number): Observable<PagedResult<Wallet>> {
    const params = new HttpParams().set('page', pageNumber).set('size', pageSize);
    return this.http.get<SpringPageDto<WalletDto>>(this.base, { params }).pipe(map(toPagedWallets));
  }

  override getByPhone(phoneNumber: string): Observable<Wallet> {
    return this.http.get<WalletDto>(`${this.base}/${encodeURIComponent(phoneNumber)}`).pipe(map(toWallet));
  }

  override getBalance(phoneNumber: string): Observable<WalletBalance> {
    return this.http
      .get<WalletBalanceDto>(`${this.base}/${encodeURIComponent(phoneNumber)}/balance`)
      .pipe(map(toWalletBalance));
  }
}
