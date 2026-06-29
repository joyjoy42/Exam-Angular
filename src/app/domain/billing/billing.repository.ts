import { Observable } from 'rxjs';
import { Wallet } from '@domain/wallet/wallet.entity';
import { Facture, ServiceName } from './facture.entity';

export interface PayCurrentBillInput {
  readonly phoneNumber: string;
  readonly serviceName: ServiceName;
  readonly amount: number;
}

export interface PaySelectedFacturesInput {
  readonly phoneNumber: string;
  readonly serviceName: ServiceName;
  readonly factureReferences: string[];
}

/**
 * Note the asymmetry mirrored from the real API: the GET endpoints are
 * keyed by wallet *code* (badwallet-api proxies payment-service, which
 * only knows wallets by code), while the two POST endpoints take the
 * client's *phone number* (they're badwallet-api's own wallet-debit
 * operations, which settle with payment-service internally).
 */
export abstract class BillingRepository {
  abstract getCurrentFactures(walletCode: string, serviceName?: ServiceName): Observable<Facture[]>;
  abstract getFacturesByPeriod(walletCode: string, start: string, end: string): Observable<Facture[]>;
  abstract payCurrentBill(input: PayCurrentBillInput): Observable<Wallet>;
  abstract paySelectedFactures(input: PaySelectedFacturesInput): Observable<Wallet>;
}
