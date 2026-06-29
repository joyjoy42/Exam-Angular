import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { BalanceStore } from '@application/state/balance.store';
import { SessionStore } from '@application/state/session.store';
import { CheckWalletExistsUseCase } from '@application/wallet/check-wallet-exists.use-case';
import { TransferUseCase } from '@application/transactions/transfer.use-case';
import { DomainError } from '@domain/shared/domain-error';
import { LoaderComponent } from '@shared/ui/loader/loader.component';
import { NotificationService } from '@shared/ui/toast/notification.service';
import { differentPhoneValidator } from '@shared/validators/different-phone.validator';
import { phoneFormatValidator } from '@shared/validators/phone.validator';
import { walletExistsValidator } from '@shared/validators/wallet-exists.validator';

@Component({
  selector: 'app-transfer',
  standalone: true,
  imports: [ReactiveFormsModule, MatButtonModule, MatCardModule, MatFormFieldModule, MatInputModule, LoaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './transfer.component.html',
  styleUrl: './transfer.component.scss',
})
export class TransferComponent {
  private readonly fb = inject(FormBuilder);
  private readonly transferUseCase = inject(TransferUseCase);
  private readonly checkWalletExists = inject(CheckWalletExistsUseCase);
  private readonly sessionStore = inject(SessionStore);
  private readonly balanceStore = inject(BalanceStore);
  private readonly notifications = inject(NotificationService);

  private readonly selfPhone = this.resolveSelfPhone();

  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = this.fb.group(
    {
      destination: this.fb.control('', {
        validators: [Validators.required, phoneFormatValidator()],
        asyncValidators: [walletExistsValidator(this.checkWalletExists)],
        updateOn: 'blur',
      }),
      amount: this.fb.control<number | null>(null, [Validators.required, Validators.min(0.01)]),
      description: this.fb.control(''),
    },
    { validators: differentPhoneValidator(this.selfPhone) },
  );

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { destination, amount } = this.form.getRawValue();
    if (!destination || !amount) {
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    this.transferUseCase.execute({ senderPhone: this.selfPhone, receiverPhone: destination, amount }).subscribe({
      next: (result) => {
        this.loading.set(false);
        this.balanceStore.set(result.sender.balance, result.sender.currency);
        this.notifications.showSuccess(`Transfert envoyé à ${destination}.`);
        this.form.reset({ destination: '', amount: null, description: '' });
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.errorMessage.set(error instanceof DomainError ? error.message : 'Transfert impossible pour le moment.');
      },
    });
  }

  private resolveSelfPhone(): string {
    const session = this.sessionStore.session();
    return session?.role === 'CLIENT' ? session.phoneNumber : '';
  }
}
