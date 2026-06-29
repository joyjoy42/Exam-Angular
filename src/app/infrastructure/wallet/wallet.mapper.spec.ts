import { SpringPageDto, WalletDto } from './wallet.dto';
import { toPagedWallets, toWallet, toWalletBalance } from './wallet.mapper';

const dto: WalletDto = {
  id: 3,
  code: 'WLT-0000003',
  phoneNumber: '+221770000003',
  email: 'wallet3@seed.local',
  balance: 308813.25,
  currency: 'XOF',
  createdAt: '2026-06-29T14:21:15.558134Z',
};

describe('wallet.mapper', () => {
  it('maps a WalletDto to a Wallet entity field-for-field', () => {
    expect(toWallet(dto)).toEqual({
      id: 3,
      code: 'WLT-0000003',
      phoneNumber: '+221770000003',
      email: 'wallet3@seed.local',
      balance: 308813.25,
      currency: 'XOF',
      createdAt: '2026-06-29T14:21:15.558134Z',
    });
  });

  it('maps a WalletBalanceDto to a WalletBalance', () => {
    expect(toWalletBalance({ phoneNumber: '+221770000003', balance: 308813.25, currency: 'XOF' })).toEqual({
      phoneNumber: '+221770000003',
      balance: 308813.25,
      currency: 'XOF',
    });
  });

  it('normalizes Spring Data Page<T> into our PagedResult shape', () => {
    const page: SpringPageDto<WalletDto> = {
      content: [dto],
      number: 0,
      size: 10,
      totalElements: 8,
      totalPages: 1,
      last: true,
    };

    expect(toPagedWallets(page)).toEqual({
      items: [toWallet(dto)],
      pageNumber: 0,
      pageSize: 10,
      totalElements: 8,
      totalPages: 1,
      isLast: true,
    });
  });
});
