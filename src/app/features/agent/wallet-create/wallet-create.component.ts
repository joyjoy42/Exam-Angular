import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { CreateWalletUseCase } from '@application/wallet/create-wallet.use-case';
import { DomainError } from '@domain/shared/domain-error';
import { LoaderComponent } from '@shared/ui/loader/loader.component';
import { NotificationService } from '@shared/ui/toast/notification.service';
import { phoneFormatValidator } from '@shared/validators/phone.validator';

@Component({
  selector: 'app-wallet-create',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    LoaderComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './wallet-create.component.html',
  styleUrl: './wallet-create.component.scss',
})
export class WalletCreateComponent {
  private readonly fb = inject(FormBuilder);
  private readonly createWallet = inject(CreateWalletUseCase);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    phoneNumber: ['', [Validators.required, phoneFormatValidator()]],
    email: ['', [Validators.required, Validators.email]],
    initialBalance: [0, [Validators.required, Validators.min(0)]],
    code: ['', [Validators.required]],
    currency: ['XOF', [Validators.required]],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    this.createWallet.execute(this.form.getRawValue()).subscribe({
      next: (wallet) => {
        this.loading.set(false);
        this.notifications.showSuccess(`Portefeuille ${wallet.code} créé avec succès.`);
        this.router.navigate(['/admin/wallets', wallet.phoneNumber]);
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.errorMessage.set(error instanceof DomainError ? error.message : 'Création impossible pour le moment.');
      },
    });
  }
}
