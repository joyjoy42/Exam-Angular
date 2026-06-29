import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import { ListWalletsUseCase } from '@application/wallet/list-wallets.use-case';
import { Wallet } from '@domain/wallet/wallet.entity';
import { LoaderComponent } from '@shared/ui/loader/loader.component';
import { PhoneFormatPipe } from '@shared/pipes/phone-format.pipe';
import { XofCurrencyPipe } from '@shared/pipes/xof-currency.pipe';

@Component({
  selector: 'app-wallet-list',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
    MatTableModule,
    LoaderComponent,
    PhoneFormatPipe,
    XofCurrencyPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './wallet-list.component.html',
  styleUrl: './wallet-list.component.scss',
})
export class WalletListComponent {
  private readonly listWallets = inject(ListWalletsUseCase);
  private readonly router = inject(Router);

  readonly columns = ['code', 'phoneNumber', 'email', 'balance', 'actions'];
  readonly searchControl = new FormControl('', { nonNullable: true });

  readonly wallets = signal<Wallet[]>([]);
  readonly totalElements = signal(0);
  readonly pageSize = signal(10);
  readonly pageIndex = signal(0);
  readonly loading = signal(false);

  constructor() {
    this.loadPage(0, this.pageSize());
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
    this.loadPage(event.pageIndex, event.pageSize);
  }

  search(): void {
    const phoneNumber = this.searchControl.value.trim();
    if (phoneNumber) {
      this.router.navigate(['/admin/wallets', phoneNumber]);
    }
  }

  private loadPage(pageNumber: number, pageSize: number): void {
    this.loading.set(true);
    this.listWallets.execute({ pageNumber, pageSize }).subscribe({
      next: (page) => {
        this.wallets.set(page.items);
        this.totalElements.set(page.totalElements);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
