import {
  Component,
  Input,
  Output,
  EventEmitter,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { WpTagSelectorComponent } from '../wp-tag-selector/wp-tag-selector.component';
import { WpCategorySelectorComponent } from '../wp-category-selector/wp-category-selector.component';

export type ArticleHeaderMode = 'edit' | 'view';

@Component({
  selector: 'wp-article-header',
  standalone: true,
  imports: [CommonModule, WpTagSelectorComponent, WpCategorySelectorComponent],
  templateUrl: './wp-article-header.component.html',
  styleUrl: './wp-article-header.component.sass',
})
export class WpArticleHeaderComponent implements OnChanges, AfterViewInit {
  @Input() mode: ArticleHeaderMode = 'view';
  @Input() editingTitle = '';
  @Input() editingExcerpt = '';
  @Input() title = '';
  @Input() excerpt: string | null = null;
  @Input() availableTags: { id: number; name: string }[] = [];
  @Input() selectedTagIds: number[] = [];
  @Input() tagIds: number[] = [];
  @Input() newTagInput = '';
  @Input() availableCategories: { id: number; name: string }[] = [];
  @Input() selectedCategoryIds: number[] = [];
  @Input() categoryIds: number[] = [];
  @Input() newCategoryInput = '';

  @Output() titleInput = new EventEmitter<Event>();
  @Output() excerptInput = new EventEmitter<Event>();
  @Output() toggleTag = new EventEmitter<number>();
  @Output() createTag = new EventEmitter<void>();
  @Output() newTagInputChange = new EventEmitter<string>();
  @Output() toggleCategory = new EventEmitter<number>();
  @Output() createCategory = new EventEmitter<void>();
  @Output() newCategoryInputChange = new EventEmitter<string>();
  @Output() edit = new EventEmitter<void>();

  @ViewChild('titleEl', { static: false, read: ElementRef })
  titleEl?: ElementRef<HTMLElement>;

  private pendingTitleSync = false;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['editingTitle'] && this.mode === 'edit') {
      this.scheduleTitleSync();
    }
  }

  ngAfterViewInit(): void {
    // Sync title after view is ready
    this.syncTitleToDom();
  }

  private scheduleTitleSync(): void {
    if (this.pendingTitleSync) return;
    this.pendingTitleSync = true;

    queueMicrotask(() => {
      this.pendingTitleSync = false;
      this.syncTitleToDom();
    });
  }

  private syncTitleToDom(): void {
    if (!this.titleEl || this.mode !== 'edit') return;

    const el = this.titleEl.nativeElement;
    if (el.innerText !== this.editingTitle) {
      el.innerText = this.editingTitle;
    }
  }

  onTitleInput(event: Event): void {
    const target = event.target as HTMLElement;
    this.editingTitle = target.innerText;
    this.titleInput.emit(event);
  }

  onExcerptInput(event: Event): void {
    this.excerptInput.emit(event);
  }
}
