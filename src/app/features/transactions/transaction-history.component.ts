import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { GetTransactionHistoryUseCase } from '@application/transactions/get-transaction-history.use-case';
import { SessionStore } from '@application/state/session.store';
import { Transaction, TransactionType } from '@domain/transaction/transaction.entity';
import { LoaderComponent } from '@shared/ui/loader/loader.component';
import { PhoneFormatPipe } from '@shared/pipes/phone-format.pipe';
import { TransactionTypeLabelPipe } from '@shared/pipes/transaction-type-label.pipe';
import { XofCurrencyPipe } from '@shared/pipes/xof-currency.pipe';

type TypeFilter = TransactionType | 'ALL';

@Component({
  selector: 'app-transaction-history',
  standalone: true,
  imports: [
    MatCardModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatTableModule,
    LoaderComponent,
    DatePipe,
    PhoneFormatPipe,
    TransactionTypeLabelPipe,
    XofCurrencyPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './transaction-history.component.html',
  styleUrl: './transaction-history.component.scss',
})
export class TransactionHistoryComponent {
  private readonly getHistory = inject(GetTransactionHistoryUseCase);
  private readonly sessionStore = inject(SessionStore);

  readonly columns = ['createdAt', 'type', 'amount', 'fee', 'balanceAfter', 'counterparty'];

  readonly transactions = signal<Transaction[]>([]);
  readonly loading = signal(true);
  readonly typeFilter = signal<TypeFilter>('ALL');
  readonly startDate = signal<Date | null>(null);
  readonly endDate = signal<Date | null>(null);

  readonly filteredTransactions = computed(() => {
    const type = this.typeFilter();
    const start = this.startDate();
    const end = this.endDate() ? endOfDay(this.endDate()!) : null;

    return this.transactions().filter((transaction) => {
      if (type !== 'ALL' && transaction.type !== type) {
        return false;
      }
      const createdAt = new Date(transaction.createdAt);
      if (start && createdAt < start) {
        return false;
      }
      if (end && createdAt > end) {
        return false;
      }
      return true;
    });
  });

  constructor() {
    const session = this.sessionStore.session();
    const phoneNumber = session?.role === 'CLIENT' ? session.phoneNumber : '';

    this.getHistory.execute(phoneNumber).subscribe({
      next: (transactions) => {
        this.transactions.set(transactions);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onTypeFilterChange(type: TypeFilter): void {
    this.typeFilter.set(type);
  }

  onStartDateChange(date: Date | null): void {
    this.startDate.set(date);
  }

  onEndDateChange(date: Date | null): void {
    this.endDate.set(date);
  }
}

function endOfDay(date: Date): Date {
  const end = new Date(date);
  end.setHours(23, 59, 59, 999);
  return end;
}
