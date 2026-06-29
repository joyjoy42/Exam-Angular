import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ShellHeaderComponent, ShellNavLink } from '@core/layout/shell-header/shell-header.component';

const AGENT_NAV_LINKS: ShellNavLink[] = [
  { label: 'Portefeuilles', path: '/admin/wallets' },
  { label: 'Nouveau client', path: '/admin/wallets/new' },
];

@Component({
  selector: 'app-agent-shell',
  standalone: true,
  imports: [RouterOutlet, ShellHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-shell-header [navLinks]="navLinks" roleLabel="Agent de guichet" [showBalance]="false" />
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
export class AgentShellComponent {
  readonly navLinks = AGENT_NAV_LINKS;
}
