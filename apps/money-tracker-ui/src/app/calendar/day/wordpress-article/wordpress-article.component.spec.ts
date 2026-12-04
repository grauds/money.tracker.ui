import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WordpressArticleComponent } from './wordpress-article.component';
import { WordpressService } from '@clematis-shared/shared-components';
import { of, throwError } from 'rxjs';
import { WordPressArticle, WordPressTag } from '@clematis-shared/model';

describe('WordpressArticleComponent', () => {
  let component: WordpressArticleComponent;
  let fixture: ComponentFixture<WordpressArticleComponent>;

  const mockWordpressService = {
    getTags: jest.fn().mockReturnValue(of([])),
    createTag: jest.fn().mockReturnValue(of({})),
    getCategories: jest.fn().mockReturnValue(of([])),
    createCategory: jest.fn().mockReturnValue(of({})),
    uploadMedia: jest.fn().mockReturnValue(of({})),
    updateArticle: jest.fn().mockReturnValue(of({})),
    createArticle: jest.fn().mockReturnValue(of({})),
    getArticlesByDay: jest.fn().mockReturnValue(of([])),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WordpressArticleComponent],
      providers: [
        { provide: WordpressService, useValue: mockWordpressService }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WordpressArticleComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with empty articles', () => {
    expect(component.articles().length).toBe(0);
  });

  it('should initialize with isEditing false', () => {
    expect(component.isEditing()).toBe(false);
  });

  it('should initialize with isCreatingNew false', () => {
    expect(component.isCreatingNew()).toBe(false);
  });

  it('should initialize with empty errorMessage', () => {
    expect(component.errorMessage()).toBeNull();
  });

  it('should sync wpArticle input to articles signal on ngOnChanges', () => {
    const testArticles: WordPressArticle[] = [
      { id: 1, title: { rendered: 'Test' }, content: { rendered: '' }, excerpt: { rendered: '' } } as WordPressArticle,
    ];
    component.wpArticle = testArticles;
    component.ngOnChanges({
      wpArticle: {
        currentValue: testArticles,
        previousValue: [],
        firstChange: false,
        isFirstChange: () => false,
      },
    });
    expect(component.articles().length).toBe(1);
    expect(component.articles()[0].id).toBe(1);
  });

  it('should initialize tags from service on ngOnInit', () => {
    const mockTags: WordPressTag[] = [
      { id: 1, name: 'Tag1' },
      { id: 2, name: 'Tag2' },
    ];
    mockWordpressService.getTags.mockReturnValue(of(mockTags));

    component.ngOnInit();
    expect(component.availableTags().length).toBe(2);
    expect(component.availableTags()[0].name).toBe('Tag1');
  });

  it('should set error message when tag loading fails', (done) => {
    mockWordpressService.getTags.mockReturnValue(throwError(() => new Error('Tag load failed')));
    component.ngOnInit();
    setTimeout(() => {
      expect(component.errorMessage()).toBe('Could not load tags.');
      done();
    }, 0);
  });

  it('should toggle tag selection', () => {
    mockWordpressService.getTags.mockReturnValue(of([
      { id: 1, name: 'Tag1' },
      { id: 2, name: 'Tag2' },
    ]));
    component.ngOnInit();

    component.toggleTag(1);
    expect(component.selectedTagIds()).toContain(1);

    component.toggleTag(1);
    expect(component.selectedTagIds()).not.toContain(1);
  });

  it('should clear newTagInput after toggling tag', () => {
    mockWordpressService.getTags.mockReturnValue(of([
      { id: 1, name: 'Tag1' },
    ]));
    component.ngOnInit();
    component.newTagInput.set('Tag1');

    component.toggleTag(1);
    expect(component.newTagInput()).toBe('');
  });

  it('should reset state on cancelEdit', () => {
    component.isEditing.set(true);
    component.isCreatingNew.set(true);
    component.editingArticleId.set(42);
    component.editingTitle.set('Some title');
    component.editingExcerpt.set('Some excerpt');
    component.errorMessage.set('Some error');

    component.cancelEdit();

    expect(component.isEditing()).toBe(false);
    expect(component.isCreatingNew()).toBe(false);
    expect(component.editingArticleId()).toBeNull();
    expect(component.editingTitle()).toBe('');
    expect(component.editingExcerpt()).toBe('');
    expect(component.errorMessage()).toBeNull();
  });

  it('should return true from isArticleBeingEdited for matching article', () => {
    component.isEditing.set(true);
    component.isCreatingNew.set(false);
    component.editingArticleId.set(42);

    expect(component.isArticleBeingEdited(42)).toBe(true);
  });

  it('should return false from isArticleBeingEdited for non-matching article', () => {
    component.isEditing.set(true);
    component.isCreatingNew.set(false);
    component.editingArticleId.set(42);

    expect(component.isArticleBeingEdited(99)).toBe(false);
  });

  it('should return false from isArticleBeingEdited when creating new', () => {
    component.isEditing.set(true);
    component.isCreatingNew.set(true);
    component.editingArticleId.set(null);

    expect(component.isArticleBeingEdited(42)).toBe(false);
  });

  it('should remove featured image', () => {
    component.featuredMediaId.set(123);
    component.featuredImagePreview.set('http://example.com/image.jpg');

    component.handleFeaturedImageRemoved();

    expect(component.featuredMediaId()).toBe(0);
    expect(component.featuredImagePreview()).toBeNull();
  });

  describe('filteredTags computed', () => {
    it('should filter tags by query', () => {
      mockWordpressService.getTags.mockReturnValue(of([
        { id: 1, name: 'Apple' },
        { id: 2, name: 'Banana' },
        { id: 3, name: 'Cherry' },
      ]));
      component.ngOnInit();
      component.newTagInput.set('a');

      const filtered = component.filteredTags();
      expect(filtered.map(t => t.name)).toContain('Apple');
      expect(filtered.map(t => t.name)).toContain('Banana');
      expect(filtered.map(t => t.name)).not.toContain('Cherry');
    });

    it('should exclude already selected tags from filtered', () => {
      mockWordpressService.getTags.mockReturnValue(of([
        { id: 1, name: 'Apple' },
        { id: 2, name: 'Banana' },
      ]));
      component.ngOnInit();
      component.selectedTagIds.set([1]);

      const filtered = component.filteredTags();
      expect(filtered.map(t => t.id)).not.toContain(1);
      expect(filtered.map(t => t.name)).toContain('Banana');
    });
  });

  describe('selectedTags computed', () => {
    it('should return only selected tags', () => {
      mockWordpressService.getTags.mockReturnValue(of([
        { id: 1, name: 'Apple' },
        { id: 2, name: 'Banana' },
        { id: 3, name: 'Cherry' },
      ]));
      component.ngOnInit();
      component.selectedTagIds.set([1, 3]);

      const selected = component.selectedTags();
      expect(selected.map(t => t.id)).toEqual([1, 3]);
      expect(selected.map(t => t.name)).toEqual(['Apple', 'Cherry']);
    });
  });
});
