import { Observable, of } from 'rxjs';
import { Transaction } from '@domain/transaction/transaction.entity';
import { TransactionRepository, TransferInput, TransferResult } from '@domain/transaction/transaction.repository';
import { Wallet } from '@domain/wallet/wallet.entity';
import { TransferUseCase } from './transfer.use-case';

function aWallet(overrides: Partial<Wallet> = {}): Wallet {
  return {
    id: 1,
    code: 'WLT-0000001',
    phoneNumber: '+221770000001',
    email: 'a@example.com',
    balance: 1000,
    currency: 'XOF',
    createdAt: '2026-01-01T00:00:00Z',
    ...overrides,
  };
}

/**
 * No HttpClient, no TestBed — this is the testability payoff of routing
 * everything through a repository *port*: the use-case only ever sees the
 * abstract class, so a plain fake stands in for it.
 */
class FakeTransactionRepository extends TransactionRepository {
  capturedInput?: TransferInput;

  constructor(private readonly result: TransferResult) {
    super();
  }

  override deposit(): Observable<Wallet> {
    throw new Error('not used in this test');
  }

  override withdraw(): Observable<Wallet> {
    throw new Error('not used in this test');
  }

  override getHistory(): Observable<Transaction[]> {
    throw new Error('not used in this test');
  }

  override transfer(input: TransferInput): Observable<TransferResult> {
    this.capturedInput = input;
    return of(this.result);
  }
}

describe('TransferUseCase', () => {
  it('delegates to the repository and returns its result untouched', (done) => {
    const expected: TransferResult = {
      sender: aWallet({ phoneNumber: '+221770000001', balance: 900 }),
      receiver: aWallet({ id: 2, code: 'WLT-0000002', phoneNumber: '+221770000002', balance: 1100 }),
    };
    const repository = new FakeTransactionRepository(expected);
    const useCase = new TransferUseCase(repository);

    const input: TransferInput = { senderPhone: '+221770000001', receiverPhone: '+221770000002', amount: 100 };

    useCase.execute(input).subscribe((result) => {
      expect(repository.capturedInput).toEqual(input);
      expect(result).toBe(expected);
      done();
    });
  });
});
