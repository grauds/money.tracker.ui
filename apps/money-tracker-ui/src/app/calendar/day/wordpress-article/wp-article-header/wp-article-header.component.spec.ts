import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WpArticleHeaderComponent } from './wp-article-header.component';
import { WpTagSelectorComponent } from '../wp-tag-selector/wp-tag-selector.component';
import { WpCategorySelectorComponent } from '../wp-category-selector/wp-category-selector.component';

describe('WpArticleHeaderComponent', () => {
  let component: WpArticleHeaderComponent;
  let fixture: ComponentFixture<WpArticleHeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        WpArticleHeaderComponent,
        WpTagSelectorComponent,
        WpCategorySelectorComponent,
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(WpArticleHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have default mode "view"', () => {
    expect(component.mode).toBe('view');
  });

  describe('input properties', () => {
    it('should have default input values', () => {
      expect(component.editingTitle).toBe('');
      expect(component.editingExcerpt).toBe('');
      expect(component.title).toBe('');
      expect(component.excerpt).toBeNull();
      expect(component.availableTags).toEqual([]);
      expect(component.selectedTagIds).toEqual([]);
      expect(component.tagIds).toEqual([]);
      expect(component.newTagInput).toBe('');
      expect(component.availableCategories).toEqual([]);
      expect(component.selectedCategoryIds).toEqual([]);
      expect(component.categoryIds).toEqual([]);
      expect(component.newCategoryInput).toBe('');
    });

    it('should accept edit mode inputs', () => {
      component.mode = 'edit';
      component.editingTitle = 'Test Title';
      component.editingExcerpt = 'Test Excerpt';
      component.availableTags = [{ id: 1, name: 'Tag1' }];
      component.selectedTagIds = [1];
      component.newTagInput = 'new';
      component.availableCategories = [{ id: 1, name: 'Cat1' }];
      component.selectedCategoryIds = [1];
      component.newCategoryInput = 'new cat';

      expect(component.mode).toBe('edit');
      expect(component.editingTitle).toBe('Test Title');
      expect(component.editingExcerpt).toBe('Test Excerpt');
    });

    it('should accept view mode inputs', () => {
      component.mode = 'view';
      component.title = 'View Title';
      component.excerpt = '<p>View Excerpt</p>';
      component.tagIds = [1, 2];
      component.categoryIds = [3];

      expect(component.mode).toBe('view');
      expect(component.title).toBe('View Title');
      expect(component.excerpt).toBe('<p>View Excerpt</p>');
      expect(component.tagIds).toEqual([1, 2]);
      expect(component.categoryIds).toEqual([3]);
    });
  });

  describe('onTitleInput', () => {
    it('should update editingTitle and emit event', () => {
      const spy = jest.spyOn(component.titleInput, 'emit');
      component.editingTitle = 'Old Title';

      const mockTarget = { innerText: 'New Title' };
      const mockEvent = {
        target: mockTarget,
      } as unknown as Event;

      component.onTitleInput(mockEvent);

      expect(component.editingTitle).toBe('New Title');
      expect(spy).toHaveBeenCalledWith(mockEvent);
    });
  });

  describe('onExcerptInput', () => {
    it('should emit event with original event', () => {
      const spy = jest.spyOn(component.excerptInput, 'emit');
      const mockEvent = new Event('input');

      component.onExcerptInput(mockEvent);

      expect(spy).toHaveBeenCalledWith(mockEvent);
    });
  });

  describe('output events', () => {
    it('should emit toggleTag event', () => {
      const spy = jest.spyOn(component.toggleTag, 'emit');
      component.toggleTag.emit(42);
      expect(spy).toHaveBeenCalledWith(42);
    });

    it('should emit createTag event', () => {
      const spy = jest.spyOn(component.createTag, 'emit');
      component.createTag.emit();
      expect(spy).toHaveBeenCalled();
    });

    it('should emit newTagInputChange event', () => {
      const spy = jest.spyOn(component.newTagInputChange, 'emit');
      component.newTagInputChange.emit('new tag');
      expect(spy).toHaveBeenCalledWith('new tag');
    });

    it('should emit toggleCategory event', () => {
      const spy = jest.spyOn(component.toggleCategory, 'emit');
      component.toggleCategory.emit(99);
      expect(spy).toHaveBeenCalledWith(99);
    });

    it('should emit createCategory event', () => {
      const spy = jest.spyOn(component.createCategory, 'emit');
      component.createCategory.emit();
      expect(spy).toHaveBeenCalled();
    });

    it('should emit newCategoryInputChange event', () => {
      const spy = jest.spyOn(component.newCategoryInputChange, 'emit');
      component.newCategoryInputChange.emit('new category');
      expect(spy).toHaveBeenCalledWith('new category');
    });

    it('should emit edit event', () => {
      const spy = jest.spyOn(component.edit, 'emit');
      component.edit.emit();
      expect(spy).toHaveBeenCalled();
    });
  });
});
