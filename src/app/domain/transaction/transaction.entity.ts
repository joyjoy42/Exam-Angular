export type TransactionType = 'DEPOSIT' | 'WITHDRAW' | 'TRANSFER_OUT' | 'TRANSFER_IN' | 'PAYMENT';
export type PaymentMethod = 'CREDIT_CARD' | 'WALLET_TARGET';

export interface Transaction {
  readonly reference: string;
  readonly type: TransactionType;
  readonly amount: number;
  readonly fee: number;
  readonly balanceAfter: number;
  readonly counterpartyPhone: string | null;
  readonly paymentMethod: PaymentMethod | null;
  readonly serviceName: string | null;
  readonly factureReferences: string | null;
  readonly createdAt: string;
}
