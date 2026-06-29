export type ServiceName = 'ISM' | 'WOYAFAL';
export type FactureStatus = 'UNPAID' | 'PARTIALLY_PAID' | 'PAID';

export interface Facture {
  readonly reference: string;
  readonly walletCode: string;
  readonly serviceName: ServiceName;
  readonly amount: number;
  readonly amountDue: number;
  readonly status: FactureStatus;
  readonly periodMonth: number;
  readonly periodYear: number;
  readonly issuedAt: string;
}
