export interface Wallet {
  readonly id: number;
  readonly code: string;
  readonly phoneNumber: string;
  readonly email: string;
  readonly balance: number;
  readonly currency: string;
  readonly createdAt: string;
}

export interface WalletBalance {
  readonly phoneNumber: string;
  readonly balance: number;
  readonly currency: string;
}
