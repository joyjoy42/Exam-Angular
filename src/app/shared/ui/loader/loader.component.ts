import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-loader',
  standalone: true,
  imports: [MatProgressSpinnerModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="app-loader" [class.app-loader--inline]="inline()">
      <mat-spinner [diameter]="diameter()" />
    </div>
  `,
  styles: `
    .app-loader {
      display: flex;
      justify-content: center;
      padding: 2rem;
    }
    .app-loader--inline {
      display: inline-flex;
      padding: 0;
    }
  `,
})
export class LoaderComponent {
  readonly diameter = input(40);
  readonly inline = input(false);
}
