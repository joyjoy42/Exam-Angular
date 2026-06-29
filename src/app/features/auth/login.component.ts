import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { GetWalletByPhoneUseCase } from '@application/wallet/get-wallet-by-phone.use-case';
import { BalanceStore } from '@application/state/balance.store';
import { Role, SessionStore } from '@application/state/session.store';
import { DomainError } from '@domain/shared/domain-error';
import { LoaderComponent } from '@shared/ui/loader/loader.component';
import { phoneFormatValidator } from '@shared/validators/phone.validator';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatButtonToggleModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    LoaderComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly getWalletByPhone = inject(GetWalletByPhoneUseCase);
  private readonly sessionStore = inject(SessionStore);
  private readonly balanceStore = inject(BalanceStore);
  private readonly router = inject(Router);

  readonly role = signal<Role>('CLIENT');
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly clientForm = this.fb.nonNullable.group({
    phoneNumber: ['', [Validators.required, phoneFormatValidator()]],
  });

  onRoleChange(role: Role): void {
    this.role.set(role);
    this.errorMessage.set(null);
  }

  continueAsClient(): void {
    if (this.clientForm.invalid) {
      this.clientForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);
    const phoneNumber = this.clientForm.getRawValue().phoneNumber.trim();

    this.getWalletByPhone.execute(phoneNumber).subscribe({
      next: (wallet) => {
        this.sessionStore.startClientSession(wallet.phoneNumber, wallet.id, wallet.code);
        this.balanceStore.set(wallet.balance, wallet.currency);
        this.router.navigateByUrl('/dashboard');
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.errorMessage.set(
          error instanceof DomainError ? error.message : 'Impossible de vérifier ce numéro pour le moment.',
        );
      },
    });
  }

  continueAsAgent(): void {
    this.sessionStore.startAgentSession();
    this.router.navigateByUrl('/admin/wallets');
  }
}
