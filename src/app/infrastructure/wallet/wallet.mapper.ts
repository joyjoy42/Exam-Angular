import { PagedResult } from '@domain/shared/paged-result';
import { Wallet, WalletBalance } from '@domain/wallet/wallet.entity';
import { SpringPageDto, WalletBalanceDto, WalletDto } from './wallet.dto';

export function toWallet(dto: WalletDto): Wallet {
  return {
    id: dto.id,
    code: dto.code,
    phoneNumber: dto.phoneNumber,
    email: dto.email,
    balance: dto.balance,
    currency: dto.currency,
    createdAt: dto.createdAt,
  };
}

export function toWalletBalance(dto: WalletBalanceDto): WalletBalance {
  return { phoneNumber: dto.phoneNumber, balance: dto.balance, currency: dto.currency };
}

export function toPagedWallets(dto: SpringPageDto<WalletDto>): PagedResult<Wallet> {
  return {
    items: dto.content.map(toWallet),
    pageNumber: dto.number,
    pageSize: dto.size,
    totalElements: dto.totalElements,
    totalPages: dto.totalPages,
    isLast: dto.last,
  };
}
