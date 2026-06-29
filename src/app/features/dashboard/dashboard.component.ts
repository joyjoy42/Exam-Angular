import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { GetTransactionHistoryUseCase } from '@application/transactions/get-transaction-history.use-case';
import { GetWalletBalanceUseCase } from '@application/wallet/get-wallet-balance.use-case';
import { BalanceStore } from '@application/state/balance.store';
import { SessionStore } from '@application/state/session.store';
import { Transaction } from '@domain/transaction/transaction.entity';
import { ChartDatum, SimpleBarChartComponent } from '@shared/ui/chart/simple-bar-chart.component';
import { LoaderComponent } from '@shared/ui/loader/loader.component';
import { XofCurrencyPipe } from '@shared/pipes/xof-currency.pipe';

const INCOME_TYPES = new Set(['DEPOSIT', 'TRANSFER_IN']);
const EXPENSE_TYPES = new Set(['WITHDRAW', 'TRANSFER_OUT', 'PAYMENT']);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, MatButtonModule, MatCardModule, MatIconModule, SimpleBarChartComponent, LoaderComponent, XofCurrencyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {
  readonly balanceStore = inject(BalanceStore);
  private readonly getHistory = inject(GetTransactionHistoryUseCase);
  private readonly getBalance = inject(GetWalletBalanceUseCase);
  private readonly sessionStore = inject(SessionStore);

  readonly loading = signal(true);
  private readonly transactions = signal<Transaction[]>([]);

  readonly chartData = computed<ChartDatum[]>(() => {
    const income = sumByType(this.transactions(), INCOME_TYPES);
    const expense = sumByType(this.transactions(), EXPENSE_TYPES);
    return [
      { label: 'Revenus', value: income, color: '#2e7d32' },
      { label: 'Dépenses', value: expense, color: '#b3261e' },
    ];
  });

  constructor() {
    const session = this.sessionStore.session();
    const phoneNumber = session?.role === 'CLIENT' ? session.phoneNumber : '';

    // The balance shown here must be authoritative, not whatever BalanceStore
    // happened to hold (e.g. stale after a page refresh resumes the session
    // without going through Login again).
    this.getBalance.execute(phoneNumber).subscribe({
      next: (balance) => this.balanceStore.set(balance.balance, balance.currency),
    });

    this.getHistory.execute(phoneNumber).subscribe({
      next: (transactions) => {
        this.transactions.set(transactions);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}

function sumByType(transactions: Transaction[], types: ReadonlySet<string>): number {
  return transactions.filter((t) => types.has(t.type)).reduce((sum, t) => sum + t.amount, 0);
}
