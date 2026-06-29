/** Raw shapes returned by badwallet-api — never imported outside infrastructure/. */
export interface WalletDto {
  readonly id: number;
  readonly code: string;
  readonly phoneNumber: string;
  readonly email: string;
  readonly balance: number;
  readonly currency: string;
  readonly createdAt: string;
}

export interface WalletBalanceDto {
  readonly phoneNumber: string;
  readonly balance: number;
  readonly currency: string;
}

/** Spring Data `Page<T>` envelope from `GET /api/wallets`. */
export interface SpringPageDto<T> {
  readonly content: T[];
  readonly number: number;
  readonly size: number;
  readonly totalElements: number;
  readonly totalPages: number;
  readonly last: boolean;
}

export interface CreateWalletRequestDto {
  readonly phoneNumber: string;
  readonly email: string;
  readonly initialBalance: number;
  readonly code: string;
  readonly currency: string;
}
