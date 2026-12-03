import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CurrencyPipe } from '@angular/common';

import { EntityBalanceInfoComponent } from './entity-balance-info.component';
import { CurrencySpacePipe } from '../../currency-space-pipe/currency-space-pipe';
import { PurchasePricePoint } from '@clematis-shared/model';

describe('EntityBalanceInfoComponent', () => {
  let component: EntityBalanceInfoComponent;
  let fixture: ComponentFixture<EntityBalanceInfoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EntityBalanceInfoComponent],
      imports: [CurrencySpacePipe],
      providers: [CurrencyPipe],
    }).compileComponents();

    fixture = TestBed.createComponent(EntityBalanceInfoComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have default sortColumn as price', () => {
    expect(component.sortColumn).toBe('price');
  });

  it('should have default sortDirection as asc', () => {
    expect(component.sortDirection).toBe('asc');
  });

  it('should have empty purchaseHistory by default', () => {
    expect(component.purchaseHistory).toEqual([]);
  });

  it('should have input properties with default values', () => {
    expect(component.loading).toBe(false);
    expect(component.statsLoading).toBe(false);
    expect(component.incomeSum).toBe(0);
    expect(component.expensesSum).toBe(0);
  });

  describe('sortedHistory', () => {
    it('should return empty array when purchaseHistory is empty', () => {
      component.purchaseHistory = [];
      expect(component.sortedHistory).toEqual([]);
    });

    it('should sort by price ascending by default', () => {
      component.purchaseHistory = [
        { price: 100, transferDate: '2024-01-01', tradeplaceId: 'tp-1', tradeplaceName: 'Shop A' } as PurchasePricePoint,
        { price: 50, transferDate: '2024-01-02', tradeplaceId: 'tp-2', tradeplaceName: 'Shop B' } as PurchasePricePoint,
        { price: 75, transferDate: '2024-01-03', tradeplaceId: 'tp-3', tradeplaceName: 'Shop C' } as PurchasePricePoint,
      ];
      const sorted = component.sortedHistory;
      expect(sorted[0].price).toBe(50);
      expect(sorted[1].price).toBe(75);
      expect(sorted[2].price).toBe(100);
    });

    it('should sort by price descending when sortDirection is desc', () => {
      component.purchaseHistory = [
        { price: 50, transferDate: '2024-01-01', tradeplaceId: 'tp-1', tradeplaceName: 'Shop A' } as PurchasePricePoint,
        { price: 100, transferDate: '2024-01-02', tradeplaceId: 'tp-2', tradeplaceName: 'Shop B' } as PurchasePricePoint,
        { price: 75, transferDate: '2024-01-03', tradeplaceId: 'tp-3', tradeplaceName: 'Shop C' } as PurchasePricePoint,
      ];
      component.sortColumn = 'price';
      component.sortDirection = 'desc';
      const sorted = component.sortedHistory;
      expect(sorted[0].price).toBe(100);
      expect(sorted[1].price).toBe(75);
      expect(sorted[2].price).toBe(50);
    });

    it('should sort by date', () => {
      component.purchaseHistory = [
        { price: 100, transferDate: '2024-03-01', tradeplaceId: 'tp-1', tradeplaceName: 'Shop A' } as PurchasePricePoint,
        { price: 50, transferDate: '2024-01-15', tradeplaceId: 'tp-2', tradeplaceName: 'Shop B' } as PurchasePricePoint,
        { price: 75, transferDate: '2024-02-20', tradeplaceId: 'tp-3', tradeplaceName: 'Shop C' } as PurchasePricePoint,
      ];
      component.sortColumn = 'date';
      component.sortDirection = 'asc';
      const sorted = component.sortedHistory;
      expect(sorted[0].transferDate).toBe('2024-01-15');
      expect(sorted[1].transferDate).toBe('2024-02-20');
      expect(sorted[2].transferDate).toBe('2024-03-01');
    });

    it('should sort by place name', () => {
      component.purchaseHistory = [
        { price: 100, transferDate: '2024-01-01', tradeplaceId: 'tp-1', tradeplaceName: 'Charlie Shop' } as PurchasePricePoint,
        { price: 50, transferDate: '2024-01-02', tradeplaceId: 'tp-2', tradeplaceName: 'Alpha Shop' } as PurchasePricePoint,
        { price: 75, transferDate: '2024-01-03', tradeplaceId: 'tp-3', tradeplaceName: 'Beta Shop' } as PurchasePricePoint,
      ];
      component.sortColumn = 'place';
      component.sortDirection = 'asc';
      const sorted = component.sortedHistory;
      expect(sorted[0].tradeplaceName).toBe('Alpha Shop');
      expect(sorted[1].tradeplaceName).toBe('Beta Shop');
      expect(sorted[2].tradeplaceName).toBe('Charlie Shop');
    });

    it('should return unsorted when sortColumn is null', () => {
      component.purchaseHistory = [
        { price: 100, transferDate: '2024-01-01', tradeplaceId: 'tp-1', tradeplaceName: 'Shop A' } as PurchasePricePoint,
        { price: 50, transferDate: '2024-01-02', tradeplaceId: 'tp-2', tradeplaceName: 'Shop B' } as PurchasePricePoint,
      ];
      component.sortColumn = null;
      component.sortDirection = null;
      expect(component.sortedHistory).toEqual(component.purchaseHistory);
    });

    it('should handle null tradeplaceName', () => {
      component.purchaseHistory = [
        { price: 100, transferDate: '2024-01-01', tradeplaceId: 'tp-1', tradeplaceName: '' } as PurchasePricePoint,
        { price: 50, transferDate: '2024-01-02', tradeplaceId: 'tp-2', tradeplaceName: 'Shop B' } as PurchasePricePoint,
      ];
      component.sortColumn = 'place';
      component.sortDirection = 'asc';
      const sorted = component.sortedHistory;
      expect(sorted[0].tradeplaceName).toBe('');
    });
  });

  describe('toggleSort', () => {
    it('should set sortColumn and asc direction for new column', () => {
      component.sortColumn = null;
      component.sortDirection = null;
      component.toggleSort('date');
      expect(component.sortColumn).toBe('date');
      expect(component.sortDirection).toBe('asc');
    });

    it('should toggle from asc to desc for same column', () => {
      component.sortColumn = 'price';
      component.sortDirection = 'asc';
      component.toggleSort('price');
      expect(component.sortColumn).toBe('price');
      expect(component.sortDirection).toBe('desc');
    });

    it('should reset to null when toggling from desc', () => {
      component.sortColumn = 'price';
      component.sortDirection = 'desc';
      component.toggleSort('price');
      expect(component.sortColumn).toBeNull();
      expect(component.sortDirection).toBeNull();
    });

    it('should reset direction when switching columns', () => {
      component.sortColumn = 'price';
      component.sortDirection = 'desc';
      component.toggleSort('date');
      expect(component.sortColumn).toBe('date');
      expect(component.sortDirection).toBe('asc');
    });
  });

  describe('sortIndicator', () => {
    it('should return empty string when not sorted by column', () => {
      component.sortColumn = 'price';
      expect(component.sortIndicator('date')).toBe('');
    });

    it('should return asc indicator when sorted ascending', () => {
      component.sortColumn = 'price';
      component.sortDirection = 'asc';
      expect(component.sortIndicator('price')).toBe(' ▲');
    });

    it('should return desc indicator when sorted descending', () => {
      component.sortColumn = 'price';
      component.sortDirection = 'desc';
      expect(component.sortIndicator('price')).toBe(' ▼');
    });
  });

  describe('isSortedBy', () => {
    it('should return true when sorted by column', () => {
      component.sortColumn = 'price';
      expect(component.isSortedBy('price')).toBe(true);
    });

    it('should return false when not sorted by column', () => {
      component.sortColumn = 'price';
      expect(component.isSortedBy('date')).toBe(false);
    });
  });
});
