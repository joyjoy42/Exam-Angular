import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { XofCurrencyPipe } from '@shared/pipes/xof-currency.pipe';

export interface ChartDatum {
  readonly label: string;
  readonly value: number;
  readonly color: string;
}

/** Dependency-free horizontal bar chart — no charting library needed for two or three comparison bars. */
@Component({
  selector: 'app-simple-bar-chart',
  standalone: true,
  imports: [XofCurrencyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './simple-bar-chart.component.html',
  styleUrl: './simple-bar-chart.component.scss',
})
export class SimpleBarChartComponent {
  readonly data = input.required<ChartDatum[]>();

  private readonly maxValue = computed(() => Math.max(...this.data().map((d) => d.value), 1));

  percentOf(value: number): number {
    return (value / this.maxValue()) * 100;
  }
}
