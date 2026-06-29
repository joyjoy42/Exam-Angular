import { Transaction } from '@domain/transaction/transaction.entity';
import { TransferResult } from '@domain/transaction/transaction.repository';
import { toWallet } from '@infrastructure/wallet/wallet.mapper';
import { TransactionDto, TransferResponseDto } from './transaction.dto';

export function toTransaction(dto: TransactionDto): Transaction {
  return {
    reference: dto.reference,
    type: dto.type,
    amount: dto.amount,
    fee: dto.fee,
    balanceAfter: dto.balanceAfter,
    counterpartyPhone: dto.counterpartyPhone,
    paymentMethod: dto.paymentMethod,
    serviceName: dto.serviceName,
    factureReferences: dto.factureReferences,
    createdAt: dto.createdAt,
  };
}

export function toTransferResult(dto: TransferResponseDto): TransferResult {
  return { sender: toWallet(dto.sender), receiver: toWallet(dto.receiver) };
}
