import { Component, Input } from '@angular/core';

export type SummaryHeaderAlignment = 'center' | 'top' | 'stretch';

@Component({
  selector: 'lib-summary-header',
  templateUrl: './summary-header.component.html',
  styleUrls: ['./summary-header.component.sass'],
  standalone: false
})
export class SummaryHeaderComponent {
  @Input() alignment: SummaryHeaderAlignment = 'center';
}
