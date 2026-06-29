import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { GetWalletByPhoneUseCase } from '@application/wallet/get-wallet-by-phone.use-case';
import { DomainError } from '@domain/shared/domain-error';
import { Wallet } from '@domain/wallet/wallet.entity';
import { LoaderComponent } from '@shared/ui/loader/loader.component';
import { PhoneFormatPipe } from '@shared/pipes/phone-format.pipe';
import { XofCurrencyPipe } from '@shared/pipes/xof-currency.pipe';

/**
 * Doubles as the "search result" screen from the PDF brief: the agent
 * search bar on WalletListComponent just navigates here with the typed
 * phone number. Deposit/withdraw forms are added here in feature/transactions.
 */
@Component({
  selector: 'app-wallet-detail',
  standalone: true,
  imports: [RouterLink, MatButtonModule, MatCardModule, LoaderComponent, DatePipe, PhoneFormatPipe, XofCurrencyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './wallet-detail.component.html',
  styleUrl: './wallet-detail.component.scss',
})
export class WalletDetailComponent {
  readonly phone = input.required<string>();

  private readonly getWalletByPhone = inject(GetWalletByPhoneUseCase);

  readonly wallet = signal<Wallet | null>(null);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);

  constructor() {
    // Re-runs whenever `phone` changes, including when the router reuses this
    // component instance for a different :phone param on the same route.
    effect(() => {
      this.load(this.phone());
    });
  }

  reload(): void {
    this.load(this.phone());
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
