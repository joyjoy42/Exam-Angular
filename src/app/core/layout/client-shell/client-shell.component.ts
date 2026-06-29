import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ShellHeaderComponent, ShellNavLink } from '@core/layout/shell-header/shell-header.component';
import { SessionStore } from '@application/state/session.store';
import { PhoneFormatPipe } from '@shared/pipes/phone-format.pipe';

const CLIENT_NAV_LINKS: ShellNavLink[] = [
  { label: 'Tableau de bord', path: '/dashboard' },
  { label: 'Transférer', path: '/transfer' },
  { label: 'Factures', path: '/bills/current' },
  { label: 'Historique', path: '/transactions' },
];

@Component({
  selector: 'app-client-shell',
  standalone: true,
  imports: [RouterOutlet, ShellHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-shell-header [navLinks]="navLinks" [roleLabel]="roleLabel()" [showBalance]="true" />
    <main class="shell-content">
      <router-outlet />
    </main>
  `,
  styles: `
    .shell-content {
      max-width: 1080px;
      margin: 0 auto;
      padding: 1.5rem;
    }
  `,
})
export class ClientShellComponent {
  readonly navLinks = CLIENT_NAV_LINKS;

  private readonly sessionStore = inject(SessionStore);
  private readonly phoneFormat = new PhoneFormatPipe();

  roleLabel(): string {
    const session = this.sessionStore.session();
    return session?.role === 'CLIENT' ? this.phoneFormat.transform(session.phoneNumber) : '';
  }
}
