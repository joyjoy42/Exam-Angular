import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { BalanceStore } from '@application/state/balance.store';
import { XofCurrencyPipe } from '@shared/pipes/xof-currency.pipe';

/**
 * Minimal balance card for now — the income/expense chart and shortcut
 * links land in feature/dashboard-and-charts once transaction history
 * exists to aggregate.
 */
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [MatCardModule, XofCurrencyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <mat-card>
      <mat-card-header>
        <mat-card-title>Solde actuel</mat-card-title>
      </mat-card-header>
      <mat-card-content>
        <p class="dashboard-balance">{{ balanceStore.balance() | xof }}</p>
      </mat-card-content>
    </mat-card>
  `,
  styles: `
    .dashboard-balance {
      font-size: 2rem;
      font-weight: 700;
      margin: 0;
    }
  `,
})
export class DashboardComponent {
  readonly balanceStore = inject(BalanceStore);
}
