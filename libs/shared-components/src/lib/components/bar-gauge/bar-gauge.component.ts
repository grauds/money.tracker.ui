import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTooltipModule } from '@angular/material/tooltip';

export interface GaugeItem {
  value: number;
  label: string;
  color: string;
}

@Component({
  selector: 'lib-bar-gauge',
  standalone: true,
  imports: [CommonModule, MatTooltipModule],
  templateUrl: './bar-gauge.component.html',
  styleUrls: ['./bar-gauge.component.sass'],
})
export class BarGaugeComponent {
  @Input() items: GaugeItem[] = [];

  getTotal(): number {
    return this.items.reduce((sum, item) => sum + item.value, 0);
  }

  getPercent(value: number): string {
    const total = this.getTotal();
    if (total === 0) return '0';
    return String((value / total) * 100);
  }
}
