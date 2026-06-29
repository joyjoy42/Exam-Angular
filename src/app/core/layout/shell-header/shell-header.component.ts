import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { BalanceStore } from '@application/state/balance.store';
import { SessionStore } from '@application/state/session.store';
import { XofCurrencyPipe } from '@shared/pipes/xof-currency.pipe';

export interface ShellNavLink {
  readonly label: string;
  readonly path: string;
}

@Component({
  selector: 'app-shell-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, MatToolbarModule, MatButtonModule, MatIconModule, XofCurrencyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './shell-header.component.html',
  styleUrl: './shell-header.component.scss',
})
export class ShellHeaderComponent {
  readonly navLinks = input<ShellNavLink[]>([]);
  readonly roleLabel = input('');
  readonly showBalance = input(false);

  readonly balanceStore = inject(BalanceStore);
  private readonly sessionStore = inject(SessionStore);
  private readonly router = inject(Router);

  logout(): void {
    this.sessionStore.clear();
    this.balanceStore.reset();
    this.router.navigateByUrl('/login');
  }
}
