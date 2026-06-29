import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, effect, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { GetWalletByPhoneUseCase } from '@application/wallet/get-wallet-by-phone.use-case';
import { DepositUseCase } from '@application/transactions/deposit.use-case';
import { WithdrawUseCase } from '@application/transactions/withdraw.use-case';
import { DomainError } from '@domain/shared/domain-error';
import { PaymentMethod } from '@domain/transaction/transaction.entity';
import { Wallet } from '@domain/wallet/wallet.entity';
import { ConfirmDialogService } from '@shared/ui/confirm-dialog/confirm-dialog.service';
import { LoaderComponent } from '@shared/ui/loader/loader.component';
import { NotificationService } from '@shared/ui/toast/notification.service';
import { PhoneFormatPipe } from '@shared/pipes/phone-format.pipe';
import { XofCurrencyPipe } from '@shared/pipes/xof-currency.pipe';

/**
 * Doubles as the "search result" screen from the PDF brief: the agent
 * search bar on WalletListComponent just navigates here with the typed
 * phone number. Deposit and withdraw act on this exact wallet.
 */
@Component({
  selector: 'app-wallet-detail',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    LoaderComponent,
    DatePipe,
    PhoneFormatPipe,
    XofCurrencyPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './wallet-detail.component.html',
  styleUrl: './wallet-detail.component.scss',
})
export class WalletDetailComponent {
  readonly phone = input.required<string>();

  private readonly fb = inject(FormBuilder);
  private readonly getWalletByPhone = inject(GetWalletByPhoneUseCase);
  private readonly depositUseCase = inject(DepositUseCase);
  private readonly withdrawUseCase = inject(WithdrawUseCase);
  private readonly confirmDialog = inject(ConfirmDialogService);
  private readonly notifications = inject(NotificationService);

  readonly wallet = signal<Wallet | null>(null);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);

  readonly depositLoading = signal(false);
  readonly withdrawLoading = signal(false);

  readonly depositForm = this.fb.nonNullable.group({
    amount: [null as number | null, [Validators.required, Validators.min(0.01)]],
    paymentMethod: ['WALLET_TARGET' as PaymentMethod, [Validators.required]],
  });

  readonly withdrawForm = this.fb.nonNullable.group({
    amount: [null as number | null, [Validators.required, Validators.min(0.01)]],
  });

  constructor() {
    // Re-runs whenever `phone` changes, including when the router reuses this
    // component instance for a different :phone param on the same route.
    effect(() => {
      this.load(this.phone());
    });
  }

  submitDeposit(): void {
    const wallet = this.wallet();
    if (this.depositForm.invalid || !wallet) {
      this.depositForm.markAllAsTouched();
      return;
    }

    const { amount, paymentMethod } = this.depositForm.getRawValue();
    if (!amount) {
      return;
    }

    this.depositLoading.set(true);
    this.depositUseCase.execute({ walletId: wallet.id, amount, paymentMethod }).subscribe({
      next: (updated) => {
        this.depositLoading.set(false);
        this.wallet.set(updated);
        this.depositForm.reset({ amount: null, paymentMethod: 'WALLET_TARGET' });
        this.notifications.showSuccess(`Dépôt de ${amount} ${updated.currency} effectué.`);
      },
      error: () => this.depositLoading.set(false),
    });
  }

  submitWithdraw(): void {
    const wallet = this.wallet();
    if (this.withdrawForm.invalid || !wallet) {
      this.withdrawForm.markAllAsTouched();
      return;
    }

    const { amount } = this.withdrawForm.getRawValue();
    if (!amount) {
      return;
    }

    this.confirmDialog
      .confirm({
        title: 'Confirmer le retrait',
        message: `Retirer ${amount} ${wallet.currency} du compte de ${wallet.phoneNumber} ?`,
      })
      .subscribe((confirmed) => {
        if (!confirmed) {
          return;
        }
        this.withdrawLoading.set(true);
        this.withdrawUseCase.execute({ phoneNumber: wallet.phoneNumber, amount }).subscribe({
          next: (updated) => {
            this.withdrawLoading.set(false);
            this.wallet.set(updated);
            this.withdrawForm.reset({ amount: null });
            this.notifications.showSuccess(`Retrait de ${amount} ${updated.currency} effectué.`);
          },
          error: () => this.withdrawLoading.set(false),
        });
      });
  }

  private load(phoneNumber: string): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.wallet.set(null);

    this.getWalletByPhone.execute(phoneNumber).subscribe({
      next: (wallet) => {
        this.wallet.set(wallet);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.errorMessage.set(
          error instanceof DomainError ? error.message : 'Impossible de charger ce portefeuille.',
        );
      },
    });
  }
}
