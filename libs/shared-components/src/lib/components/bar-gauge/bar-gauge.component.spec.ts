import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatTooltipModule } from '@angular/material/tooltip';

import { BarGaugeComponent, GaugeItem } from './bar-gauge.component';

describe('BarGaugeComponent', () => {
  let component: BarGaugeComponent;
  let fixture: ComponentFixture<BarGaugeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BarGaugeComponent, MatTooltipModule],
    }).compileComponents();

    fixture = TestBed.createComponent(BarGaugeComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render an empty gauge when items is empty', () => {
    component.items = [];
    fixture.detectChanges();
    const el = fixture.nativeElement;
    expect(el.querySelector('.bar-gauge.empty')).not.toBeNull();
    expect(el.querySelectorAll('.bar-segment').length).toBe(0);
  });

  it('should render an empty gauge when the total is zero', () => {
    component.items = [{ value: 0, label: 'Zero', color: '#c47a00' }];
    fixture.detectChanges();
    const el = fixture.nativeElement;
    expect(el.querySelector('.bar-gauge.empty')).not.toBeNull();
    expect(el.querySelectorAll('.bar-segment').length).toBe(0);
  });

  it('should render segments for provided items', () => {
    const items: GaugeItem[] = [
      { value: 60, label: 'A', color: '#1a7a2e' },
      { value: 40, label: 'B', color: '#4a9eff' },
    ];
    component.items = items;
    fixture.detectChanges();

    const el = fixture.nativeElement;
    expect(el.querySelector('.bar-gauge')).not.toBeNull();
    expect(el.querySelectorAll('.bar-segment').length).toBe(2);
  });

  it('should render single segment', () => {
    component.items = [{ value: 100, label: 'Only', color: '#c47a00' }];
    fixture.detectChanges();

    const el = fixture.nativeElement;
    expect(el.querySelectorAll('.bar-segment').length).toBe(1);
  });
});
