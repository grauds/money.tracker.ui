import { ComponentFixture, TestBed, fakeAsync, flushMicrotasks } from '@angular/core/testing';
import { ElementRef, QueryList } from '@angular/core';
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
      {
        id: 1,
        name: 'Tag1',
        slug: ''
      },
      {
        id: 2,
        name: 'Tag2',
        slug: ''
      }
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

  // =====================================================================
  // Title editing tests
  // =====================================================================
  describe('onTitleInput', () => {
    it('should update editingTitle signal when user types', () => {
      const event = {
        target: { innerText: 'New Title' },
      } as unknown as Event;

      component.onTitleInput(event);

      expect(component.editingTitle()).toBe('New Title');
    });

    it('should not update signal if text is unchanged', () => {
      component.editingTitle.set('Same Title');

      const event = {
        target: { innerText: 'Same Title' },
      } as unknown as Event;

      component.onTitleInput(event);

      expect(component.editingTitle()).toBe('Same Title');
    });
  });

  describe('startCreate', () => {
    it('should reset all editing state', () => {
      component.articles.set([]);

      component.startCreate();

      expect(component.isCreatingNew()).toBe(true);
      expect(component.isEditing()).toBe(true);
      expect(component.editingArticleId()).toBeNull();
      expect(component.editingTitle()).toBe('');
      expect(component.editingExcerpt()).toBe('');
      expect(component.selectedTagIds()).toEqual([]);
      expect(component.selectedCategoryIds()).toEqual([]);
      expect(component.featuredMediaId()).toBeUndefined();
      expect(component.featuredImagePreview()).toBeNull();
      expect(component.errorMessage()).toBeNull();
    });

    it('should not create when articles already exist', () => {
      component.articles.set([
        { id: 1, title: { rendered: 'Existing' }, content: { rendered: '' } } as WordPressArticle,
      ]);

      component.startCreate();

      expect(component.isCreatingNew()).toBe(false);
    });
  });

  describe('startEdit', () => {
    it('sends block markup when updating an article', () => {
      component.editingArticleId.set(42);
      component.editingTitle.set('Title');
      jest.spyOn(component as any, 'getActiveEditor').mockReturnValue({
        getCleanHtml: () => '<p>Text</p><figure data-media-id="7"><img src="image.jpg"></figure>',
      });

      component.saveArticle();

      expect(mockWordpressService.updateArticle).toHaveBeenCalledWith(42, expect.objectContaining({
        content: expect.stringContaining('<!-- wp:image {"id":7,"align":"center"} -->'),
      }));
      expect(mockWordpressService.updateArticle).toHaveBeenCalledWith(42, expect.objectContaining({
        content: expect.stringContaining('<!-- wp:paragraph -->'),
      }));
    });

    it('sends an empty excerpt when clearing an existing one', () => {
      component.editingArticleId.set(42);
      component.editingTitle.set('Title');
      component.editingExcerpt.set('  ');

      component.saveArticle();

      expect(mockWordpressService.updateArticle).toHaveBeenCalledWith(42, expect.objectContaining({ excerpt: '' }));
    });

    it('should load article data into editing state', () => {
      const article = {
        id: 42,
        title: { rendered: 'Test Article' },
        content: { rendered: '<p>Content</p>' },
        excerpt: { rendered: '<p>Excerpt</p>' },
        tags: [1, 2],
        categories: [3],
        featured_media: 100,
        _embedded: {
          'wp:featuredmedia': [{ id: 100 }],
        },
      } as unknown as WordPressArticle;

      component.startEdit(article);

      expect(component.isEditing()).toBe(true);
      expect(component.isCreatingNew()).toBe(false);
      expect(component.editingArticleId()).toBe(42);
      expect(component.editingTitle()).toBe('Test Article');
      expect(component.editingExcerpt()).toBe('Excerpt');
      expect(component.selectedTagIds()).toEqual([1, 2]);
      expect(component.selectedCategoryIds()).toEqual([3]);
      expect(component.featuredMediaId()).toBe(100);
    });

    it('should handle article without featured media', () => {
      const article = {
        id: 42,
        title: { rendered: 'No Media' },
        content: { rendered: '' },
        excerpt: { rendered: '' },
        tags: [],
        categories: [],
        featured_media: undefined,
        _embedded: {},
      } as unknown as WordPressArticle;

      component.startEdit(article);

      expect(component.editingTitle()).toBe('No Media');
      expect(component.featuredMediaId()).toBeUndefined();
    });

    it('loads rendered excerpts as plain text without blank paragraphs', () => {
      component.startEdit({
        id: 42,
        title: { rendered: 'Title' },
        content: { rendered: '' },
        excerpt: { rendered: '<p>First &amp; second</p><p> </p><p>Next<br>line</p>' },
      } as WordPressArticle);

      expect(component.editingExcerpt()).toBe('First & second\nNext\nline');
    });

    it('should clear previous error message', () => {
      component.errorMessage.set('Previous error');

      const article = {
        id: 42,
        title: { rendered: 'Clean' },
        content: { rendered: '' },
        excerpt: { rendered: '' },
      } as unknown as WordPressArticle;

      component.startEdit(article);

      expect(component.errorMessage()).toBeNull();
    });
  });

  describe('syncTitleToDom', () => {
    it('should not throw when refs are undefined', () => {
      component.existingArticleTitleRefs = undefined;
      component.newArticleTitleRefs = undefined;

      expect(() => {
        component['syncTitleToDom']('Test', component.newArticleTitleRefs);
        component['syncTitleToDom']('Test', component.existingArticleTitleRefs);
      }).not.toThrow();
    });

    it('should not throw when refs are empty', () => {
      const mockRef = {
        nativeElement: { innerText: 'Test' },
      } as ElementRef;
      component.existingArticleTitleRefs = {
        forEach: (fn: (el: ElementRef) => void) => {
          fn(mockRef);
        },
      } as QueryList<ElementRef>;
      component.newArticleTitleRefs = {
        forEach: (fn: (el: ElementRef) => void) => {
          fn(mockRef);
        },
      } as QueryList<ElementRef>;

      expect(() => {
        component['syncTitleToDom']('Test', component.newArticleTitleRefs);
      }).not.toThrow();
    });
  });

  describe('scheduleTitleSync', () => {
    it('should batch multiple rapid updates into one microtask', fakeAsync(() => {
      component.editingTitle.set('First');

      flushMicrotasks();

      // After microtask, pending flag should be reset
      expect(component['pendingTitleUpdate']).toBe(false);
    }));

    it('should not schedule if already pending', fakeAsync(() => {
      component.editingTitle.set('First');

      component.editingTitle.set('Second');
      component.editingTitle.set('Third');

      flushMicrotasks();

      // After all microtasks, pending flag should be reset
      expect(component['pendingTitleUpdate']).toBe(false);
    }));
  });

  describe('restoreCursorToEnd', () => {
    it('should place cursor at the end of a contenteditable element', fakeAsync(() => {
      const mockEl = document.createElement('div');
      mockEl.contentEditable = 'true';
      mockEl.textContent = 'Test text';
      document.body.appendChild(mockEl);

      const selectSpy = jest.spyOn(window.getSelection()!, 'addRange');
      const removeAllRangesSpy = jest.spyOn(window.getSelection()!, 'removeAllRanges');

      component['restoreCursorToEnd'](mockEl);

      expect(removeAllRangesSpy).toHaveBeenCalled();
      expect(selectSpy).toHaveBeenCalled();

      document.body.removeChild(mockEl);
    }));
  });

  describe('isUserTyping flag', () => {
    it('should set isUserTyping to true during input', fakeAsync(() => {
      const event = {
        target: { innerText: 'Typing' },
      } as unknown as Event;

      component.onTitleInput(event);

      expect(component['isUserTyping']).toBe(true);

      flushMicrotasks();
      expect(component['isUserTyping']).toBe(false);
    }));
  });
});
