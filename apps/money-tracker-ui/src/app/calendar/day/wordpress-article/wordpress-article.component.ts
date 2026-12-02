import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  ViewChild,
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

@Component({
  selector: 'app-wordpress-article',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './wordpress-article.component.html',
  styleUrl: './wordpress-article.component.sass',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WordpressArticleComponent implements OnInit {
  @Input() wpArticle: WordPressArticle[] = [];
  @Input() date: string | undefined;
  @Output() articleSaved = new EventEmitter<void>();

  @ViewChild('titleArea') titleArea?: ElementRef<HTMLHeadingElement>;
  @ViewChild('editorArea') editorArea?: ElementRef<HTMLDivElement>;

  readonly editor = new WysiwygEditor();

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

  constructor(private wordpressService: WordpressService) {}

  ngOnInit(): void {
    this.loadTags();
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
    if (this.wpArticle && this.wpArticle.length > 0) return;

    this.errorMessage.set(null);
    this.isCreatingNew.set(true);
    this.editingArticleId.set(null);
    this.selectedTagIds.set([]);
    this.featuredMediaId.set(undefined);
    this.featuredImagePreview.set(null);
    this.isEditing.set(true);

    setTimeout(() => {
      if (this.titleArea) {
        this.titleArea.nativeElement.innerText = '';
        this.titleArea.nativeElement.focus();
      }
      this.editor.attach(this.editorArea?.nativeElement, '<p><br></p>');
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

    setTimeout(() => {
      if (this.titleArea) {
        this.titleArea.nativeElement.innerText = this.decodeHtml(
          article.title.rendered,
        );
      }
      this.editor.attach(
        this.editorArea?.nativeElement,
        article.content.rendered || '<p><br></p>',
      );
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
    const rawTitle = this.titleArea?.nativeElement.innerText.trim() || '';
    const htmlContent = this.editor.getCleanHtml();

    if (!rawTitle) {
      this.errorMessage.set('Please enter a title for your entry.');
      this.titleArea?.nativeElement.focus();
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
      this.wordpressService.updateArticle(id, payload).subscribe({
        next: () => {
          this.isSaving.set(false);
          this.cancelEdit();
          this.articleSaved.emit();
        },
        error: () => {
          this.isSaving.set(false);
          this.errorMessage.set('Failed to update entry.');
        },
      });
    } else {
      payload.date = this.buildWordpressDateString(this.date);

      this.wordpressService.createArticle(payload).subscribe({
        next: () => {
          this.isSaving.set(false);
          this.cancelEdit();
          this.articleSaved.emit();
        },
        error: () => {
          this.isSaving.set(false);
          this.errorMessage.set('Failed to create entry.');
        },
      });
    }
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
