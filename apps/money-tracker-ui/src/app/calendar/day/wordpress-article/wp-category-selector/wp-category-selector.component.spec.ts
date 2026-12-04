import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WpCategorySelectorComponent } from './wp-category-selector.component';
import { CategoryItem } from './wp-category-selector.component';

const mockCategories: CategoryItem[] = [
  { id: 1, name: 'Category One' },
  { id: 2, name: 'Category Two' },
];

describe('WpCategorySelectorComponent', () => {
  let component: WpCategorySelectorComponent;
  let fixture: ComponentFixture<WpCategorySelectorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WpCategorySelectorComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(WpCategorySelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should filter categories by query', () => {
    fixture.componentRef.setInput('availableCategories', mockCategories as unknown as CategoryItem[]);
    component._newCategoryInput.set('one');
    fixture.detectChanges();
    expect(component.filteredCategories().length).toBe(1);
    expect(component.filteredCategories()[0].name).toBe('Category One');
  });

  it('should exclude selected categories from filtered', () => {
    fixture.componentRef.setInput('availableCategories', mockCategories as unknown as CategoryItem[]);
    fixture.componentRef.setInput('selectedCategoryIds', [1]);
    fixture.detectChanges();
    expect(component.filteredCategories().length).toBe(1);
    expect(component.filteredCategories()[0].id).toBe(2);
  });
});
