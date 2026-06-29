import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { GetCurrentFacturesUseCase } from '@application/billing/get-current-factures.use-case';
import { PayCurrentBillUseCase } from '@application/billing/pay-current-bill.use-case';
import { PaySelectedFacturesUseCase } from '@application/billing/pay-selected-factures.use-case';
import { BalanceStore } from '@application/state/balance.store';
import { ClientSession, SessionStore } from '@application/state/session.store';
import { Facture, ServiceName } from '@domain/billing/facture.entity';
import { Wallet } from '@domain/wallet/wallet.entity';
import { LoaderComponent } from '@shared/ui/loader/loader.component';
import { NotificationService } from '@shared/ui/toast/notification.service';
import { FactureStatusLabelPipe } from '@shared/pipes/facture-status-label.pipe';
import { XofCurrencyPipe } from '@shared/pipes/xof-currency.pipe';

type SupplierFilter = ServiceName | 'ALL';

/**
 * Two payment paths, both real backend capabilities (pay-factures vs pay):
 * check exact factures and pay their sum in one click (primary flow), or
 * pay a free amount toward one supplier's current bill (secondary, only
 * available once a single supplier is selected — the backend requires one
 * serviceName per pay-by-amount call).
 */
@Component({
  selector: 'app-bills-current',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    LoaderComponent,
    FactureStatusLabelPipe,
    XofCurrencyPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './bills-current.component.html',
  styleUrl: './bills-current.component.scss',
})
export class BillsCurrentComponent {
  private readonly getCurrentFactures = inject(GetCurrentFacturesUseCase);
  private readonly payCurrentBill = inject(PayCurrentBillUseCase);
  private readonly paySelectedFactures = inject(PaySelectedFacturesUseCase);
  private readonly sessionStore = inject(SessionStore);
  private readonly balanceStore = inject(BalanceStore);
  private readonly notifications = inject(NotificationService);
  private readonly fb = inject(FormBuilder);

  private readonly session = this.sessionStore.session() as ClientSession;

  readonly factures = signal<Facture[]>([]);
  readonly loading = signal(true);
  readonly paying = signal(false);
  readonly supplierFilter = signal<SupplierFilter>('ALL');
  readonly selectedReferences = signal<ReadonlySet<string>>(new Set());

  readonly amountForm = this.fb.nonNullable.group({
    amount: [null as number | null, [Validators.required, Validators.min(0.01)]],
  });

  readonly filteredFactures = computed(() => {
    const filter = this.supplierFilter();
    return this.factures().filter((facture) => filter === 'ALL' || facture.serviceName === filter);
  });

  readonly selectedFactures = computed(() => {
    const selected = this.selectedReferences();
    return this.factures().filter((facture) => selected.has(facture.reference));
  });

  readonly selectedTotal = computed(() => this.selectedFactures().reduce((sum, f) => sum + f.amountDue, 0));

  private readonly selectedServiceNames = computed(() => new Set(this.selectedFactures().map((f) => f.serviceName)));

  readonly hasMixedSuppliersSelected = computed(() => this.selectedServiceNames().size > 1);

  readonly canPaySelection = computed(
    () => this.selectedReferences().size > 0 && this.selectedServiceNames().size === 1,
  );

  constructor() {
    this.loadFactures();
  }

  onSupplierFilterChange(filter: SupplierFilter): void {
    this.supplierFilter.set(filter);
  }

  toggleSelection(reference: string, checked: boolean): void {
    const next = new Set(this.selectedReferences());
    if (checked) {
      next.add(reference);
    } else {
      next.delete(reference);
    }
    this.selectedReferences.set(next);
  }

  paySelection(): void {
    if (!this.canPaySelection()) {
      return;
    }
    const serviceName = [...this.selectedServiceNames()][0];
    const factureReferences = [...this.selectedReferences()];

    this.paying.set(true);
    this.paySelectedFactures
      .execute({ phoneNumber: this.session.phoneNumber, serviceName, factureReferences })
      .subscribe({
        next: (wallet) =>
          this.onPaymentSuccess(wallet, `Paiement de ${factureReferences.length} facture(s) effectué.`),
        error: () => this.paying.set(false),
      });
  }

  payAmount(): void {
    const supplier = this.supplierFilter();
    if (supplier === 'ALL' || this.amountForm.invalid) {
      this.amountForm.markAllAsTouched();
      return;
    }
    const { amount } = this.amountForm.getRawValue();
    if (!amount) {
      return;
    }

    this.paying.set(true);
    this.payCurrentBill.execute({ phoneNumber: this.session.phoneNumber, serviceName: supplier, amount }).subscribe({
      next: (wallet) => this.onPaymentSuccess(wallet, `Paiement de ${amount} ${wallet.currency} effectué.`),
      error: () => this.paying.set(false),
    });
  }

  private onPaymentSuccess(wallet: Wallet, message: string): void {
    this.paying.set(false);
    this.balanceStore.set(wallet.balance, wallet.currency);
    this.notifications.showSuccess(message);
    this.selectedReferences.set(new Set());
    this.amountForm.reset({ amount: null });
    this.loadFactures();
  }

  private loadFactures(): void {
    this.loading.set(true);
    this.getCurrentFactures.execute({ walletCode: this.session.walletCode }).subscribe({
      next: (factures) => {
        this.factures.set(factures);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
