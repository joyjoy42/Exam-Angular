import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTableModule } from '@angular/material/table';
import { GetFacturesByPeriodUseCase } from '@application/billing/get-factures-by-period.use-case';
import { ClientSession, SessionStore } from '@application/state/session.store';
import { Facture } from '@domain/billing/facture.entity';
import { LoaderComponent } from '@shared/ui/loader/loader.component';
import { FactureStatusLabelPipe } from '@shared/pipes/facture-status-label.pipe';
import { XofCurrencyPipe } from '@shared/pipes/xof-currency.pipe';

/** Shows every facture issued in the selected period, any status — the backend has no "paid only" filter. */
@Component({
  selector: 'app-bills-history',
  standalone: true,
  imports: [
    MatCardModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatInputModule,
    MatTableModule,
    LoaderComponent,
    DatePipe,
    FactureStatusLabelPipe,
    XofCurrencyPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './bills-history.component.html',
  styleUrl: './bills-history.component.scss',
})
export class BillsHistoryComponent {
  private readonly getFacturesByPeriod = inject(GetFacturesByPeriodUseCase);
  private readonly sessionStore = inject(SessionStore);

  private readonly session = this.sessionStore.session() as ClientSession;

  readonly columns = ['issuedAt', 'serviceName', 'period', 'amount', 'amountDue', 'status'];
  readonly factures = signal<Facture[]>([]);
  readonly loading = signal(true);
  readonly startDate = signal(sixMonthsAgo());
  readonly endDate = signal(new Date());

  constructor() {
    this.load();
  }

  onStartDateChange(date: Date | null): void {
    if (date) {
      this.startDate.set(date);
      this.load();
    }
  }

  onEndDateChange(date: Date | null): void {
    if (date) {
      this.endDate.set(date);
      this.load();
    }
  }

  private load(): void {
    this.loading.set(true);
    this.getFacturesByPeriod
      .execute({
        walletCode: this.session.walletCode,
        start: toIsoDate(this.startDate()),
        end: toIsoDate(this.endDate()),
      })
      .subscribe({
        next: (factures) => {
          this.factures.set(factures);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }
}

function sixMonthsAgo(): Date {
  const date = new Date();
  date.setMonth(date.getMonth() - 6);
  return date;
}

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}
