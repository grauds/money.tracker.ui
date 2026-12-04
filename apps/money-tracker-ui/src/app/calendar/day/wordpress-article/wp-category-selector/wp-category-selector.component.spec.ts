import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WpCategorySelectorComponent } from './wp-category-selector.component';
import { WordPressCategory } from '@clematis-shared/model';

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
    component.availableCategories = [
      { id: 1, name: 'Category One', slug: 'category-one' },
      { id: 2, name: 'Category Two', slug: 'category-two' },
    ];
    component.newCategoryInputSignal.set('one');
    fixture.detectChanges();
    expect(component.filteredCategories().length).toBe(1);
    expect(component.filteredCategories()[0].name).toBe('Category One');
  });

  it('should exclude selected categories from filtered', () => {
    component.availableCategories = [
      { id: 1, name: 'Category One', slug: 'category-one' },
      { id: 2, name: 'Category Two', slug: 'category-two' },
    ];
    component.selectedCategoryIds = [1];
    fixture.detectChanges();
    expect(component.filteredCategories().length).toBe(1);
    expect(component.filteredCategories()[0].id).toBe(2);
  });
});
