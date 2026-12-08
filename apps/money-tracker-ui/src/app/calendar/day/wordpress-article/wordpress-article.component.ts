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
  ElementRef,
  ChangeDetectorRef,
  OnDestroy,
} from '@angular/core';
import { Subscription } from 'rxjs';
import { toObservable } from '@angular/core/rxjs-interop';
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
import { toWordPressBlocks } from './wp-wysiwyg-editor/wordpress-blocks';
import { WpArticleCardComponent } from './wp-article-card/wp-article-card.component';
import { WpArticleHeaderComponent } from './wp-article-header/wp-article-header.component';

/** Coordinates article editing, WordPress media and taxonomy operations, and the day view. */
@Component({
  selector: 'app-wordpress-article',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    WpToolbarComponent,
    WpWysiwygEditorComponent,
    WpArticleCardComponent,
    WpArticleHeaderComponent,
  ],
  templateUrl: './wordpress-article.component.html',
  styleUrl: './wordpress-article.component.sass',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WordpressArticleComponent implements OnInit, OnChanges, OnDestroy {
  @Input() wpArticle: WordPressArticle[] = [];
  @Input() date: string | undefined;
  @Output() articleSaved = new EventEmitter<void>();

  @ViewChildren(WpWysiwygEditorComponent) wysiwygEditors?: QueryList<WpWysiwygEditorComponent>;
  @ViewChildren('newArticleTitle') newArticleTitleRefs?: QueryList<ElementRef<HTMLElement>>;
  @ViewChildren('existingArticleTitle') existingArticleTitleRefs?: QueryList<ElementRef<HTMLElement>>;

  private pendingTitleUpdate = false;
  private isUserTyping = false;
  private titleSubscription?: Subscription;

  /** Finds the editor for the current create or edit session, if it is rendered. */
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
    private cdr: ChangeDetectorRef,
  ) {
    // Subscribe to title changes and sync to DOM without Angular re-rendering
    // Skip sync when user is typing (DOM is already up-to-date)
    this.titleSubscription = toObservable(this.editingTitle).subscribe(() => {
      if (!this.isUserTyping) {
        this.scheduleTitleSync();
      }
    });
  }

  ngOnInit(): void {
    this.loadTags();
    this.loadCategories();
  }

  ngOnDestroy(): void {
    this.titleSubscription?.unsubscribe();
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

  // ---- Create / Edit / Cancel ----

  /** Starts a new entry only when the day has no articles. */
  startCreate(): void {
    if (this.articles().length > 0) return;
    this.resetEditingState();
    this.isCreatingNew.set(true);
    this.isEditing.set(true);

    requestAnimationFrame(() => {
      this.syncTitleToDom('', this.newArticleTitleRefs);
    });
  }

  /** Loads an article into editing state and attaches its editor after rendering. */
  startEdit(article: WordPressArticle): void {
    this.resetEditingState();
    this.isCreatingNew.set(false);
    this.editingArticleId.set(article.id);
    this.selectedTagIds.set(article.tags || []);
    this.selectedCategoryIds.set(article.categories || []);

    const decodedTitle = this.decodeHtml(article.title.rendered);
    this.editingTitle.set(decodedTitle);
    this.editingExcerpt.set(this.excerptToText(article.excerpt?.rendered || ''));

    const firstMedia = article._embedded?.['wp:featuredmedia']?.[0];
    this.featuredMediaId.set(article.featured_media || firstMedia?.id);
    this.featuredImagePreview.set(article.featuredImageUrl || null);
    this.isEditing.set(true);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        this.getActiveEditor()?.attachEditor();
        this.syncTitleToDom(decodedTitle, this.newArticleTitleRefs);
        this.syncTitleToDom(decodedTitle, this.existingArticleTitleRefs);
      });
    });
  }

  cancelEdit(): void {
    this.isEditing.set(false);
    this.isCreatingNew.set(false);
    this.editingArticleId.set(null);
    this.editingTitle.set('');
    this.editingExcerpt.set('');
    this.errorMessage.set(null);
  }

  private resetEditingState(): void {
    this.errorMessage.set(null);
    this.editingArticleId.set(null);
    this.selectedTagIds.set([]);
    this.selectedCategoryIds.set([]);
    this.featuredMediaId.set(undefined);
    this.featuredImagePreview.set(null);
    this.editingTitle.set('');
    this.editingExcerpt.set('');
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

  /** Selects a matching tag or creates and selects a new one. */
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

  /** Selects a matching category or creates and selects a new one. */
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

  handleInlineImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input?.files?.[0];
    if (!file) return;
    input.value = '';
    this.uploadAndInsertInlineImage(file);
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

  /** Removes the selected image locally even if deleting its remote media fails. */
  handleRemoveSelectedMedia(): void {
    const editor = this.getActiveEditor();
    if (!editor) return;
    const selected = editor.getSelectedMedia();
    if (!selected) return;

    const mediaId = selected.getAttribute('data-media-id');
    const deleteImage = () => {
      editor.triggerRemoveSelectedMedia();
      this.syncSelectedMedia();
    };

    if (mediaId) {
      this.wordpressService.deleteMedia(parseInt(mediaId, 10)).subscribe({
        next: deleteImage,
        error: () => {
          this.errorMessage.set('Failed to delete image.');
          deleteImage();
        },
      });
    } else {
      deleteImage();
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

  /** Uploads an inline image and uses it as the cover when none is selected. */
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

  /** Validates and publishes the current entry, then refreshes the day on success. */
  saveArticle(): void {
    const rawTitle = this.editingTitle().trim();
    const htmlContent = toWordPressBlocks(this.getActiveEditor()?.getCleanHtml() || '');
    const excerpt = this.editingExcerpt().trim();

    if (!rawTitle) {
      this.errorMessage.set('Please enter a title for your entry.');
      return;
    }

    this.isSaving.set(true);
    this.errorMessage.set(null);

    const payload: WordPressArticlePayload = {
      title: rawTitle,
      content: htmlContent,
      excerpt,
      status: 'publish',
      tags: this.selectedTagIds(),
      categories: this.selectedCategoryIds(),
      ...(this.featuredMediaId() !== undefined
        ? { featured_media: this.featuredMediaId() }
        : {}),
    };

    const id = this.editingArticleId();

    if (!id) {
      payload.date = this.buildWordpressDateString(this.date);
    }

    const request = id
      ? this.wordpressService.updateArticle(id, payload)
      : this.wordpressService.createArticle(payload);
    request.subscribe({
      next: () => {
        this.isSaving.set(false);
        this.cancelEdit();
        this.reFetchArticles();
      },
      error: () => {
        this.isSaving.set(false);
        this.errorMessage.set(id ? 'Failed to update entry.' : 'Failed to create entry.');
      },
    });
  }

  /** Refreshes the current day and prepares its rendered content for display. */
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

  /** Uses noon on the supplied day, or on today's UTC date when none is supplied. */
  private buildWordpressDateString(dateStr?: string): string {
    const target = (dateStr || new Date().toISOString()).split('T')[0];
    return `${target}T12:00:00`;
  }

  private decodeHtml(html: string): string {
    const txt = document.createElement('textarea');
    txt.innerHTML = html;
    return txt.value;
  }

  private excerptToText(html: string): string {
    const container = document.createElement('div');
    container.innerHTML = html;
    container.querySelectorAll('br').forEach((br) => br.replaceWith('\n'));
    container.querySelectorAll('p').forEach((paragraph) => paragraph.after('\n'));
    return (container.textContent || '')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .join('\n');
  }

  // ---- Title editing (DOM-managed, no Angular re-render inside contenteditable) ----

  /** Records contenteditable input without immediately rewriting the title DOM. */
  onTitleInput(event: Event): void {
    this.isUserTyping = true;
    const target = event.target as HTMLElement;
    const text = target.innerText;

    // Update signal without triggering DOM sync
    this.editingTitle.set(text);

    // Reset flag after microtask to allow programmatic updates
    queueMicrotask(() => {
      this.isUserTyping = false;
    });
  }

  private syncTitleToDom(
    title: string,
    refs: QueryList<ElementRef<HTMLElement>> | undefined,
  ): void {
    if (!refs || refs.length === 0) return;
    refs.forEach((ref) => {
      const el = ref.nativeElement;
      // Only update if the DOM content differs — avoids cursor jump
      if (el.innerText !== title) {
        el.innerText = title;
        // Restore cursor to end after programmatic update
        this.restoreCursorToEnd(el);
      }
    });
  }

  private restoreCursorToEnd(el: HTMLElement): void {
    // Place cursor at the end of the contenteditable element
    const range = document.createRange();
    const sel = window.getSelection();
    range.selectNodeContents(el);
    range.collapse(false); // collapse to end
    sel?.removeAllRanges();
    sel?.addRange(range);
  }

  /** Batches programmatic title changes and marks the OnPush view for checking. */
  private scheduleTitleSync(): void {
    if (this.pendingTitleUpdate) return;
    this.pendingTitleUpdate = true;

    // Use microtask to batch multiple signal updates
    queueMicrotask(() => {
      this.pendingTitleUpdate = false;
      const title = this.editingTitle();
      this.syncTitleToDom(title, this.newArticleTitleRefs);
      this.syncTitleToDom(title, this.existingArticleTitleRefs);
      // Trigger change detection for OnPush strategy (for other bindings)
      this.cdr.markForCheck();
    });
  }
}
