import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatSelectModule } from '@angular/material/select';
import { MoneyTypeSelectorComponent } from './money-type-selector.component';
import { MoneyType } from '@clematis-shared/model';

describe('MoneyTypeSelectorComponent', () => {
  let component: MoneyTypeSelectorComponent;
  let fixture: ComponentFixture<MoneyTypeSelectorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MatSelectModule],
      declarations: [MoneyTypeSelectorComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MoneyTypeSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have default input values', () => {
    expect(component.label).toBe('');
    expect(component.disabled).toBe(false);
    expect(component.currencies).toEqual([]);
    expect(component.currency).toBeUndefined();
  });

  it('should emit currency on currency change', () => {
    const currency: MoneyType = { code: 'USD', name: 'US Dollar' } as MoneyType;
    let emittedCurrency: MoneyType | undefined;

    component.currency$.subscribe((c) => {
      emittedCurrency = c;
    });

    component.onCurrencyChange(currency);

    expect(emittedCurrency).toBe(currency);
    expect(component.currency).toBe(currency);
  });

  it('should update currency and emit on change', () => {
    const usd: MoneyType = { code: 'USD', name: 'US Dollar' } as MoneyType;
    const eur: MoneyType = { code: 'EUR', name: 'Euro' } as MoneyType;

    component.currency = usd;
    component.onCurrencyChange(eur);

    expect(component.currency).toBe(eur);
  });

  describe('compareFn', () => {
    it('should return true for same currency codes', () => {
      const currency1: MoneyType = { code: 'USD', name: 'US Dollar' } as MoneyType;
      const currency2: MoneyType = { code: 'USD', name: 'US Dollar' } as MoneyType;
      expect(component.compareFn(currency1, currency2)).toBe(true);
    });

    it('should return false for different currency codes', () => {
      const usd: MoneyType = { code: 'USD', name: 'US Dollar' } as MoneyType;
      const eur: MoneyType = { code: 'EUR', name: 'Euro' } as MoneyType;
      expect(component.compareFn(usd, eur)).toBe(false);
    });

    it('should return false when first currency is null/undefined', () => {
      const currency: MoneyType = { code: 'USD', name: 'US Dollar' } as MoneyType;
      expect(component.compareFn(null as any, currency)).toBe(false);
      expect(component.compareFn(undefined as any, currency)).toBe(false);
    });

    it('should return false when second currency is null/undefined', () => {
      const currency: MoneyType = { code: 'USD', name: 'US Dollar' } as MoneyType;
      expect(component.compareFn(currency, null as any)).toBe(false);
      expect(component.compareFn(currency, undefined as any)).toBe(false);
    });

    it('should return true when both currencies are null/undefined', () => {
      expect(component.compareFn(null as any, null as any)).toBe(true);
      expect(component.compareFn(undefined as any, undefined as any)).toBe(true);
    });

    it('should return false when one is null and other is undefined', () => {
      // null === undefined is false, so compareFn returns false
      expect(component.compareFn(null as any, undefined as any)).toBe(false);
    });
  });
});
