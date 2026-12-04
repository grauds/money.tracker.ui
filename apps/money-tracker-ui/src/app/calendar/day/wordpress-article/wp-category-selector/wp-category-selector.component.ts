import { Component, input, output, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface CategoryItem {
  id: number;
  name: string;
}

@Component({
  selector: 'app-wp-category-selector',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './wp-category-selector.component.html',
  styleUrl: './wp-category-selector.component.sass',
})
export class WpCategorySelectorComponent {
  readonly availableCategories = input<CategoryItem[]>([]);
  readonly selectedCategoryIds = input<number[]>([]);
  readonly newCategoryInput = input<string>('');
  readonly readOnly = input(false);

  readonly toggleCategory = output<number>();
  readonly createCategory = output<string>();
  readonly newCategoryInputChange = output<string>();

  protected readonly _newCategoryInput = signal('');

  filteredCategories = computed(() => {
    const query = this._newCategoryInput().trim().toLowerCase();
    const selected = new Set(this.selectedCategoryIds());
    return this.availableCategories().filter(
      (cat) =>
        !selected.has(cat.id) &&
        (!query || cat.name.toLowerCase().includes(query)),
    );
  });

  selectedCategories = computed(() => {
    const selected = new Set(this.selectedCategoryIds());
    return this.availableCategories().filter((cat) => selected.has(cat.id));
  });

  onNewCategoryInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this._newCategoryInput.set(value);
    this.newCategoryInputChange.emit(value);
  }

  onEnterKey(): void {
    this.createCategory.emit(this._newCategoryInput().trim());
  }
}
