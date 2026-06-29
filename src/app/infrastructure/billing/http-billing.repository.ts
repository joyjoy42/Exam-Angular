import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '@environments/environment';
import { BillingRepository, PayCurrentBillInput, PaySelectedFacturesInput } from '@domain/billing/billing.repository';
import { Facture, ServiceName } from '@domain/billing/facture.entity';
import { Wallet } from '@domain/wallet/wallet.entity';
import { WalletDto } from '@infrastructure/wallet/wallet.dto';
import { toWallet } from '@infrastructure/wallet/wallet.mapper';
import { FactureDto, PayCurrentBillRequestDto, PaySelectedFacturesRequestDto } from './facture.dto';
import { toFacture } from './facture.mapper';

@Injectable()
export class HttpBillingRepository extends BillingRepository {
  private readonly http = inject(HttpClient);
  private readonly facturesBase = `${environment.apiBaseUrl}/external/factures`;
  private readonly walletsBase = `${environment.apiBaseUrl}/wallets`;

  override getCurrentFactures(walletCode: string, serviceName?: ServiceName): Observable<Facture[]> {
    let params = new HttpParams();
    if (serviceName) {
      params = params.set('unite', serviceName);
    }
    return this.http
      .get<FactureDto[]>(`${this.facturesBase}/${encodeURIComponent(walletCode)}/current`, { params })
      .pipe(map((dtos) => dtos.map(toFacture)));
  }

  override getFacturesByPeriod(walletCode: string, start: string, end: string): Observable<Facture[]> {
    const params = new HttpParams().set('debut', start).set('fin', end);
    return this.http
      .get<FactureDto[]>(`${this.facturesBase}/${encodeURIComponent(walletCode)}/periode`, { params })
      .pipe(map((dtos) => dtos.map(toFacture)));
  }

  override payCurrentBill(input: PayCurrentBillInput): Observable<Wallet> {
    const body: PayCurrentBillRequestDto = input;
    return this.http.post<WalletDto>(`${this.walletsBase}/pay`, body).pipe(map(toWallet));
  }

  override paySelectedFactures(input: PaySelectedFacturesInput): Observable<Wallet> {
    const body: PaySelectedFacturesRequestDto = input;
    return this.http.post<WalletDto>(`${this.walletsBase}/pay-factures`, body).pipe(map(toWallet));
  }
}
