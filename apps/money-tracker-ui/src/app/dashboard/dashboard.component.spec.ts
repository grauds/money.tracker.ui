import { TestBed } from '@angular/core/testing';
import { NEVER, of } from 'rxjs';
import { DashboardComponent } from './dashboard.component';

describe('DashboardComponent borrowing summary', () => {
  let component: DashboardComponent;

  beforeEach(() => {
    component = TestBed.runInInjectionContext(() => new DashboardComponent(
      {} as never,
      { getInfoAbout: () => of(undefined) } as never,
      { getSelectedMoneyType: () => ({ code: 'USD' }), selectedMoneyType$: NEVER } as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
    ));
  });

  it('formats currency with the application locale', () => {
    expect(component.formatCurrency(1234.5)).toBe('$1,234.50');
  });

  it('shows all borrowing statistics in the tooltip only when data is available', () => {
    expect(component.getBorrowingTooltip()).toBe('');
    component.borrowingSummary = {
      totalBorrowed: 100, totalIncreased: 20, totalWrittenOff: 10,
      totalPaidPrincipal: 30, totalPaidInterest: 5, remainingBalance: 80,
    };
    expect(component.getBorrowingTooltip()).toBe([
      'Total borrowed: $100.00',
      'Total increased: $20.00',
      'Total written off: $10.00',
      'Total paid principal: $30.00',
      'Total paid interest: $5.00',
      'Remaining balance: $80.00',
    ].join('\n'));
    component.borrowingSummary = { ...component.borrowingSummary, remainingBalance: 0 };
    expect(component.getBorrowingTooltip()).toContain('Remaining balance: $0.00');
    component.borrowingSummaryLoading = true;
    expect(component.getBorrowingTooltip()).toBe('');
  });

  it('updates both gauges when borrowing data arrives and changes', () => {
    expect(component.leftGaugeItems()).toEqual([]);
    expect(component.rightGaugeItems()).toEqual([]);
    component.borrowingSummary = {
      totalBorrowed: 100, totalIncreased: 20, totalWrittenOff: 10,
      totalPaidPrincipal: 30, totalPaidInterest: 5, remainingBalance: 80,
    };
    expect(component.leftGaugeItems().map(item => item.value)).toEqual([100, 20]);
    expect(component.rightGaugeItems().map(item => item.value)).toEqual([10, 30]);
    component.borrowingSummary = { ...component.borrowingSummary, totalBorrowed: 200 };
    expect(component.leftGaugeItems()[0].value).toBe(200);
  });
});