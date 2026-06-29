import { PaymentMethod, TransactionType } from '@domain/transaction/transaction.entity';
import { WalletDto } from '@infrastructure/wallet/wallet.dto';

export interface TransactionDto {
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

export interface DepositRequestDto {
  readonly amount: number;
  readonly paymentMethod: PaymentMethod;
}

export interface WithdrawRequestDto {
  readonly phoneNumber: string;
  readonly amount: number;
}

export interface TransferRequestDto {
  readonly senderPhone: string;
  readonly receiverPhone: string;
  readonly amount: number;
}

export interface TransferResponseDto {
  readonly sender: WalletDto;
  readonly receiver: WalletDto;
}
