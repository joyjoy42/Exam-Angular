import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';

/** Placeholder — replaced by the paginated table + search bar in feature/wallet-management. */
@Component({
  selector: 'app-wallet-list',
  standalone: true,
  imports: [MatCardModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <mat-card>
      <mat-card-content>Espace agent — listing des portefeuilles à venir.</mat-card-content>
    </mat-card>
  `,
})
export class WalletListComponent {}
