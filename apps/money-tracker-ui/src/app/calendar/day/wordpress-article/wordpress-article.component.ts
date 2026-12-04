import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnChanges,
  SimpleChanges,
  ChangeDetectionStrategy,
  signal,
  computed,
  ViewChildren,
  QueryList,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  WordPressArticle,
  WordPressArticlePayload,
  WordPressTag,
  WordPressCategory,
} from '@clematis-shared/model';
import { WordpressService } from '@clematis-shared/shared-components';
import { DomSanitizer } from '@angular/platform-browser';

// Sub-components
import { ToolbarFormatEvent, WpToolbarComponent } from './wp-toolbar/wp-toolbar.component';
import { WpWysiwygEditorComponent } from './wp-wysiwyg-editor/wp-wysiwyg-editor.component';
import { WpTagSelectorComponent } from './wp-tag-selector/wp-tag-selector.component';
import { WpCategorySelectorComponent } from './wp-category-selector/wp-category-selector.component';
import { WpMediaUploaderComponent } from './wp-media-uploader/wp-media-uploader.component';

@Component({
  selector: 'app-wordpress-article',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    WpToolbarComponent,
    WpWysiwygEditorComponent,
    WpTagSelectorComponent,
    WpCategorySelectorComponent,
    WpMediaUploaderComponent,
  ],
  templateUrl: './wordpress-article.component.html',
  styleUrl: './wordpress-article.component.sass',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WordpressArticleComponent implements OnInit, OnChanges {
  @Input() wpArticle: WordPressArticle[] = [];
  @Input() date: string | undefined;
  @Output() articleSaved = new EventEmitter<void>();

  @ViewChildren(WpWysiwygEditorComponent) wysiwygEditors?: QueryList<WpWysiwygEditorComponent>;

  private getActiveEditor(): WpWysiwygEditorComponent | undefined {
    if (this.isCreatingNew()) {
      return this.wysiwygEditors?.toArray().find(
        (comp) => comp._isCreatingNew,
      );
    }
    const articleId = this.editingArticleId();
    if (articleId !== null) {
      return this.wysiwygEditors?.toArray().find(
        (comp) => comp._articleId === articleId,
      );
    }
    return undefined;
  }

  // Internal managed state
  articles = signal<WordPressArticle[]>([]);

  isEditing = signal(false);
  isCreatingNew = signal(false);
  editingArticleId = signal<number | null>(null);
  editingTitle = signal<string>('');
  editingExcerpt = signal<string>('');

  isSaving = signal(false);
  isUploading = signal(false);
  errorMessage = signal<string | null>(null);

  featuredMediaId = signal<number | undefined>(undefined);
  featuredImagePreview = signal<string | null>(null);
  selectedMedia = signal<HTMLElement | null>(null);

  availableTags = signal<WordPressTag[]>([]);
  selectedTagIds = signal<number[]>([]);
  newTagInput = signal('');

  availableCategories = signal<WordPressCategory[]>([]);
  selectedCategoryIds = signal<number[]>([]);
  newCategoryInput = signal('');

  filteredTags = computed(() => {
    const query = this.newTagInput().trim().toLowerCase();
    const selected = new Set(this.selectedTagIds());
    return this.availableTags().filter(
      (tag) =>
        !selected.has(tag.id) &&
        (!query || tag.name.toLowerCase().includes(query)),
    );
  });

  selectedTags = computed(() => {
    const selected = new Set(this.selectedTagIds());
    return this.availableTags().filter((tag) => selected.has(tag.id));
  });

  constructor(
    private wordpressService: WordpressService,
    private sanitizer: DomSanitizer,
  ) {}

  ngOnInit(): void {
    this.loadTags();
    this.loadCategories();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['wpArticle']) {
      this.articles.set([...this.wpArticle]);
    }
  }

  loadTags(): void {
    this.wordpressService.getTags().subscribe({
      next: (tags) => this.availableTags.set(tags),
      error: () => this.errorMessage.set('Could not load tags.'),
    });
  }

  loadCategories(): void {
    this.wordpressService.getCategories().subscribe({
      next: (categories) => this.availableCategories.set(categories),
      error: () => this.errorMessage.set('Could not load categories.'),
    });
  }

  isArticleBeingEdited(articleId: number): boolean {
    return (
      this.isEditing() &&
      !this.isCreatingNew() &&
      this.editingArticleId() === articleId
    );
  }

  // ---- Create ----

  startCreate(): void {
    if (this.articles().length > 0) return;

    this.errorMessage.set(null);
    this.isCreatingNew.set(true);
    this.editingArticleId.set(null);
    this.selectedTagIds.set([]);
    this.selectedCategoryIds.set([]);
    this.featuredMediaId.set(undefined);
    this.featuredImagePreview.set(null);
    this.editingTitle.set('');
    this.editingExcerpt.set('');
    this.isEditing.set(true);
  }

  // ---- Edit ----

  startEdit(article: WordPressArticle): void {
    this.errorMessage.set(null);
    this.isCreatingNew.set(false);
    this.editingArticleId.set(article.id);
    this.selectedTagIds.set(article.tags || []);
    this.selectedCategoryIds.set(article.categories || []);
    this.editingTitle.set(this.decodeHtml(article.title.rendered));
    this.editingExcerpt.set(this.decodeHtml(article.excerpt?.rendered || ''));

    const firstMedia = article._embedded?.['wp:featuredmedia']?.find(
      () => true,
    );
    this.featuredMediaId.set(article.featured_media || firstMedia?.id);
    this.featuredImagePreview.set(article.featuredImageUrl || null);
    this.isEditing.set(true);

    // Attach editor after change detection
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        this.getActiveEditor()?.attachEditor();
      });
    });
  }

  // ---- Cancel ----

  cancelEdit(): void {
    this.isEditing.set(false);
    this.isCreatingNew.set(false);
    this.editingArticleId.set(null);
    this.editingTitle.set('');
    this.editingExcerpt.set('');
    this.errorMessage.set(null);
  }

  // ---- Tags ----

  toggleTag(tagId: number): void {
    const current = this.selectedTagIds();
    this.selectedTagIds.set(
      current.includes(tagId)
        ? current.filter((id) => id !== tagId)
        : [...current, tagId],
    );
    this.newTagInput.set('');
  }

  addOrCreateTag(): void {
    const rawName = this.newTagInput().trim();
    if (!rawName) return;

    const existing = this.availableTags().find(
      (t) => t.name.toLowerCase() === rawName.toLowerCase(),
    );

    if (existing) {
      if (!this.selectedTagIds().includes(existing.id)) {
        this.selectedTagIds.update((ids) => [...ids, existing.id]);
      }
      this.newTagInput.set('');
      return;
    }

    this.wordpressService.createTag(rawName).subscribe({
      next: (createdTag) => {
        this.availableTags.update((tags) => [...tags, createdTag]);
        this.selectedTagIds.update((ids) => [...ids, createdTag.id]);
        this.newTagInput.set('');
      },
      error: () => this.errorMessage.set(`Failed to create tag "${rawName}".`),
    });
  }

  // ---- Categories ----

  toggleCategory(categoryId: number): void {
    const current = this.selectedCategoryIds();
    this.selectedCategoryIds.set(
      current.includes(categoryId)
        ? current.filter((id) => id !== categoryId)
        : [...current, categoryId],
    );
    this.newCategoryInput.set('');
  }

  addOrCreateCategory(): void {
    const rawName = this.newCategoryInput().trim();
    if (!rawName) return;

    const existing = this.availableCategories().find(
      (c) => c.name.toLowerCase() === rawName.toLowerCase(),
    );

    if (existing) {
      if (!this.selectedCategoryIds().includes(existing.id)) {
        this.selectedCategoryIds.update((ids) => [...ids, existing.id]);
      }
      this.newCategoryInput.set('');
      return;
    }

    this.wordpressService.createCategory(rawName).subscribe({
      next: (createdCategory) => {
        this.availableCategories.update((cats) => [...cats, createdCategory]);
        this.selectedCategoryIds.update((ids) => [...ids, createdCategory.id]);
        this.newCategoryInput.set('');
      },
      error: () =>
        this.errorMessage.set(`Failed to create category "${rawName}".`),
    });
  }

  // ---- Toolbar events ----

  handleFormat(event: ToolbarFormatEvent): void {
    this.getActiveEditor()?.handleFormat(event);
  }

  handleSave(): void {
    this.saveArticle();
  }

  handleCancel(): void {
    this.cancelEdit();
  }

  // ---- Wysiwyg events ----

  syncSelectedMedia(): void {
    const editor = this.getActiveEditor();
    this.selectedMedia.set(editor?.selectedMedia ?? null);
  }

  handleInlineImagePasted(event: ClipboardEvent): void {
    const items = event.clipboardData?.items;
    if (!items) return;

    const imageItem = Array.from(items).find((item) =>
      item.type.startsWith('image/'),
    );
    if (!imageItem) return;

    event.preventDefault();
    this.getActiveEditor()?.editor.saveSelection();

    const blob = imageItem.getAsFile();
    if (!blob) return;

    const ext = blob.type.split('/').pop() || 'png';
    const file = new File([blob], `clipboard.${ext}`, { type: blob.type });
    this.uploadAndInsertInlineImage(file);
  }

  handleRemoveSelectedMedia(): void {
    const editor = this.getActiveEditor();
    if (!editor) return;
    const selected = editor.getSelectedMedia();
    if (selected) {
      const mediaId = selected.getAttribute('data-media-id');
      if (mediaId) {
        this.wordpressService.deleteMedia(parseInt(mediaId, 10)).subscribe({
          next: () => {
            editor.triggerRemoveSelectedMedia();
          },
          error: () => this.errorMessage.set('Failed to delete image.'),
        });
      } else {
        editor.triggerRemoveSelectedMedia();
      }
    }
  }

  // ---- Featured image events ----

  handleFeaturedImageUploaded(data: { id: number; source_url: string }): void {
    this.featuredMediaId.set(data.id);
    this.featuredImagePreview.set(data.source_url);
  }

  handleFeaturedImagePasted(file: File): void {
    this.isUploading.set(true);
    this.wordpressService
      .uploadMedia(file, {
        postId: this.editingArticleId(),
        date: this.date,
      })
      .subscribe({
        next: (media) => {
          this.isUploading.set(false);
          this.featuredMediaId.set(media.id);
          this.featuredImagePreview.set(media.source_url);
        },
        error: () => {
          this.isUploading.set(false);
          this.errorMessage.set('Cover image paste failed.');
        },
      });
  }

  handleFeaturedImageRemoved(): void {
    this.featuredMediaId.set(0);
    this.featuredImagePreview.set(null);
  }

  // ---- Inline image upload helper ----

  private uploadAndInsertInlineImage(file: File): void {
    this.isUploading.set(true);
    this.wordpressService
      .uploadMedia(file, {
        postId: this.editingArticleId(),
        date: this.date,
      })
      .subscribe({
        next: (media) => {
          this.isUploading.set(false);
          this.getActiveEditor()?.editor.insertImage(media.source_url, file.name, media.id);
          if (!this.featuredMediaId()) {
            this.featuredMediaId.set(media.id);
            this.featuredImagePreview.set(media.source_url);
          }
        },
        error: () => {
          this.isUploading.set(false);
          this.errorMessage.set('Image upload failed.');
        },
      });
  }

  // ---- Save ----

  saveArticle(): void {
    const titleEl = document.querySelector(
      '.is-editing-mode .article-title.editable-rect',
    ) as HTMLElement;
    const rawTitle = titleEl?.innerText.trim() || this.editingTitle().trim() || '';
    const htmlContent = this.getActiveEditor()?.getCleanHtml() || '';
    const excerpt = this.editingExcerpt().trim();

    if (!rawTitle) {
      this.errorMessage.set('Please enter a title for your entry.');
      titleEl?.focus();
      return;
    }

    this.isSaving.set(true);
    this.errorMessage.set(null);

    const payload: WordPressArticlePayload = {
      title: rawTitle,
      content: htmlContent,
      excerpt: excerpt || undefined,
      status: 'publish',
      tags: this.selectedTagIds(),
      categories: this.selectedCategoryIds(),
      ...(this.featuredMediaId() !== undefined
        ? { featured_media: this.featuredMediaId() }
        : {}),
    };

    const id = this.editingArticleId();

    if (id) {
      this.wordpressService.updateArticle(id, payload).subscribe({
        next: () => {
          this.isSaving.set(false);
          this.cancelEdit();
          this.reFetchArticles();
        },
        error: () => {
          this.isSaving.set(false);
          this.errorMessage.set('Failed to update entry.');
        },
      });
    } else {
      payload.date = this.buildWordpressDateString(this.date);
      const optimisticArticle: WordPressArticle = {
        id: 0,
        date: payload.date,
        title: { rendered: payload.title },
        content: { rendered: payload.content, safeRendered: null },
        excerpt: { rendered: excerpt, safeRendered: null, protected: false },
        tags: payload.tags,
        categories: payload.categories,
        ...(payload.featured_media !== undefined
          ? { featured_media: payload.featured_media }
          : {}),
      };

      this.articles.update((prev) => [...prev, optimisticArticle]);

      this.wordpressService.createArticle(payload).subscribe({
        next: () => {
          this.isSaving.set(false);
          this.cancelEdit();
          this.reFetchArticles();
        },
        error: () => {
          this.isSaving.set(false);
          this.articles.update((prev) => prev.filter((a) => a.id !== 0));
          this.errorMessage.set('Failed to create entry.');
        },
      });
    }
  }

  private reFetchArticles(): void {
    if (!this.date) return;

    this.wordpressService.getArticlesByDay(this.date).subscribe({
      next: (articles) => {
        this.articles.set(
          (articles || []).map((article) => {
            const mediaItem = article._embedded?.['wp:featuredmedia']?.[0];
            const featuredImageUrl =
              mediaItem?.media_details?.sizes?.['full']?.source_url ||
              mediaItem?.source_url ||
              '';
            return {
              ...article,
              featuredImageUrl,
              content: {
                ...article.content,
                safeRendered: this.sanitizer.bypassSecurityTrustHtml(
                  article.content.rendered,
                ),
              },
              excerpt: {
                ...article.excerpt,
                safeRendered: article.excerpt?.rendered
                  ? this.sanitizer.bypassSecurityTrustHtml(
                      article.excerpt.rendered,
                    )
                  : null,
              },
            };
          }),
        );
      },
      error: () => {
        this.errorMessage.set('Failed to refresh entries.');
      },
    });
  }

  getArticleTagIds(article: WordPressArticle): number[] {
    return article.tags || [];
  }

  getArticleCategoryIds(article: WordPressArticle): number[] {
    return article.categories || [];
  }

  private buildWordpressDateString(dateStr?: string): string {
    const target = (dateStr || new Date().toISOString())
      .split('T')
      .find(() => true);
    return `${target}T12:00:00`;
  }

  private decodeHtml(html: string): string {
    const txt = document.createElement('textarea');
    txt.innerHTML = html;
    return txt.value;
  }
}
