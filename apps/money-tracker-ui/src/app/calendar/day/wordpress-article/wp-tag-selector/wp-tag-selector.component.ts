import { Component, input, output, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface TagItem {
  id: number;
  name: string;
  slug?: string;
}

@Component({
  selector: 'app-wp-tag-selector',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './wp-tag-selector.component.html',
  styleUrl: './wp-tag-selector.component.sass',
})
export class WpTagSelectorComponent {
  readonly availableTags = input<TagItem[]>([]);
  readonly selectedTagIds = input<number[]>([]);
  readonly newTagInput = input<string>('');
  readonly readOnly = input(false);

  readonly toggleTag = output<number>();
  readonly createTag = output<string>();
  readonly newTagInputChange = output<string>();

  readonly _newTagInput = signal('');

  filteredTags = computed(() => {
    const query = this._newTagInput().trim().toLowerCase();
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

  onNewTagInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this._newTagInput.set(value);
    this.newTagInputChange.emit(value);
  }

  onEnterKey(): void {
    this.createTag.emit(this._newTagInput().trim());
  }
}
