import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnChanges,
  SimpleChanges,
  ElementRef,
  ChangeDetectionStrategy,
  signal,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  WordPressArticle,
  WordPressArticlePayload,
  WordPressTag,
} from '@clematis-shared/model';
import { WordpressService } from '@clematis-shared/shared-components';
import { WysiwygEditor } from './wysiwyg-editor';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
  selector: 'app-wordpress-article',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './wordpress-article.component.html',
  styleUrl: './wordpress-article.component.sass',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WordpressArticleComponent implements OnInit, OnChanges {
  @Input() wpArticle: WordPressArticle[] = [];
  @Input() date: string | undefined;
  @Output() articleSaved = new EventEmitter<void>();

  private getActiveTitleArea(): HTMLElement | undefined {
    if (this.isCreatingNew()) {
      return document.querySelector(
        '.is-editing-mode .article-title.editable-rect',
      ) as HTMLElement;
    }
    const articleId = this.editingArticleId();
    if (articleId !== null) {
      return document.querySelector(
        `.article-title.editable-rect[data-article-id="${articleId}"]`,
      ) as HTMLElement;
    }
    return undefined;
  }

  private getActiveEditorArea(): HTMLElement | undefined {
    if (this.isCreatingNew()) {
      return document.querySelector(
        '.is-editing-mode .wp-body.wysiwyg-blocks-container',
      ) as HTMLElement;
    }
    const articleId = this.editingArticleId();
    if (articleId !== null) {
      return document.querySelector(
        `.wp-body.wysiwyg-blocks-container[data-article-id="${articleId}"]`,
      ) as HTMLElement;
    }
    return undefined;
  }

  readonly editor = new WysiwygEditor();

  // Internal managed state — owns the articles list
  articles = signal<WordPressArticle[]>([]);

  isEditing = signal(false);
  isCreatingNew = signal(false);
  editingArticleId = signal<number | null>(null);

  isSaving = signal(false);
  isUploading = signal(false);
  errorMessage = signal<string | null>(null);

  featuredMediaId = signal<number | undefined>(undefined);
  featuredImagePreview = signal<string | null>(null);

  availableTags = signal<WordPressTag[]>([]);
  selectedTagIds = signal<number[]>([]);
  newTagInput = signal('');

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

  isArticleBeingEdited(articleId: number): boolean {
    return (
      this.isEditing() &&
      !this.isCreatingNew() &&
      this.editingArticleId() === articleId
    );
  }

  startCreate(): void {
    if (this.articles().length > 0) return;

    this.errorMessage.set(null);
    this.isCreatingNew.set(true);
    this.editingArticleId.set(null);
    this.selectedTagIds.set([]);
    this.featuredMediaId.set(undefined);
    this.featuredImagePreview.set(null);
    this.isEditing.set(true);

    // Wait for Angular to render the editing UI before accessing DOM
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const titleEl = this.getActiveTitleArea();
        if (titleEl) {
          titleEl.innerText = '';
          titleEl.focus();
        }
        this.editor.attach(this.getActiveEditorArea(), '<p><br></p>');
      });
    });
  }

  startEdit(article: WordPressArticle): void {
    this.errorMessage.set(null);
    this.isCreatingNew.set(false);
    this.editingArticleId.set(article.id);
    this.selectedTagIds.set(article.tags || []);

    const firstMedia = article._embedded?.['wp:featuredmedia']?.find(
      () => true,
    );
    this.featuredMediaId.set(article.featured_media || firstMedia?.id);
    this.featuredImagePreview.set(article.featuredImageUrl || null);
    this.isEditing.set(true);

    // Wait for Angular to render the editing UI before accessing DOM
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const titleEl = this.getActiveTitleArea();
        if (titleEl) {
          titleEl.innerText = this.decodeHtml(article.title.rendered);
        }
        this.editor.attach(
          this.getActiveEditorArea(),
          article.content.rendered || '<p><br></p>',
        );
      });
    });
  }

  cancelEdit(): void {
    this.editor.detach();
    this.isEditing.set(false);
    this.isCreatingNew.set(false);
    this.editingArticleId.set(null);
    this.errorMessage.set(null);
  }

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

  onEditorPaste(event: ClipboardEvent): void {
    const items = event.clipboardData?.items;
    if (!items) return;

    const imageItem = Array.from(items).find((item) =>
      item.type.startsWith('image/'),
    );
    if (!imageItem) return;

    event.preventDefault();
    this.editor.saveSelection();

    const blob = imageItem.getAsFile();
    if (!blob) return;

    const ext = blob.type.split('/').pop() || 'png';
    const file = new File([blob], `clipboard.${ext}`, { type: blob.type });
    this.uploadAndInsertInlineImage(file);
  }

  onInlineImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.item(0);
    if (!file) return;

    this.editor.saveSelection();
    this.uploadAndInsertInlineImage(file, () => {
      input.value = '';
    });
  }

  private uploadAndInsertInlineImage(
    file: File,
    onComplete?: () => void,
  ): void {
    this.isUploading.set(true);
    this.wordpressService
      .uploadMedia(file, {
        postId: this.editingArticleId(),
        date: this.date,
      })
      .subscribe({
        next: (media) => {
          this.isUploading.set(false);
          this.editor.insertImage(media.source_url, file.name);
          if (!this.featuredMediaId()) {
            this.featuredMediaId.set(media.id);
            this.featuredImagePreview.set(media.source_url);
          }
          onComplete?.();
        },
        error: () => {
          this.isUploading.set(false);
          this.errorMessage.set('Image upload failed.');
          onComplete?.();
        },
      });
  }

  onFeaturedImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.item(0);
    if (!file) return;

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
          input.value = '';
        },
        error: () => {
          this.isUploading.set(false);
          this.errorMessage.set('Cover image upload failed.');
          input.value = '';
        },
      });
  }

  removeFeaturedImage(): void {
    this.featuredMediaId.set(0);
    this.featuredImagePreview.set(null);
  }

  saveArticle(): void {
    const rawTitle = this.getActiveTitleArea()?.innerText.trim() || '';
    const htmlContent = this.editor.getCleanHtml();

    if (!rawTitle) {
      this.errorMessage.set('Please enter a title for your entry.');
      this.getActiveTitleArea()?.focus();
      return;
    }

    this.isSaving.set(true);
    this.errorMessage.set(null);

    const payload: WordPressArticlePayload = {
      title: rawTitle,
      content: htmlContent,
      status: 'publish',
      tags: this.selectedTagIds(),
      ...(this.featuredMediaId() !== undefined
        ? { featured_media: this.featuredMediaId() }
        : {}),
    };

    const id = this.editingArticleId();

    if (id) {
      // Update existing article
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
      // Create new article — optimistically add it first
      payload.date = this.buildWordpressDateString(this.date);
      const optimisticArticle: WordPressArticle = {
        id: 0,
        date: payload.date,
        title: { rendered: payload.title },
        content: { rendered: payload.content, safeRendered: null },
        excerpt: { rendered: '', safeRendered: null, protected: false },
        tags: payload.tags,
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
          // Roll back optimistic article on failure
          this.articles.update((prev) => prev.filter((a) => a.id !== 0));
          this.errorMessage.set('Failed to create entry.');
        },
      });
    }
  }

  /** Re-fetches articles from the server and updates the internal list. */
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

  getArticleTags(article: WordPressArticle): WordPressTag[] {
    return article._embedded?.['wp:term']?.find(() => true) || [];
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
