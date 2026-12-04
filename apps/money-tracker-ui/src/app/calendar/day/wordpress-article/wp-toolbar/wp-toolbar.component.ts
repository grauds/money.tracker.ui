import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface ToolbarFormatEvent {
  command: string;
  value?: string;
}

@Component({
  selector: 'app-wp-toolbar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './wp-toolbar.component.html',
  styleUrl: './wp-toolbar.component.sass',
})
export class WpToolbarComponent {
  @Input() isSaving = false;
  @Input() isUploading = false;
  @Input() selectedMedia: HTMLElement | null = null;

  @Output() format = new EventEmitter<ToolbarFormatEvent>();
  @Output() save = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();
  @Output() removeSelectedMedia = new EventEmitter<void>();
  @Output() inlineImageSelected = new EventEmitter<Event>();

  execFormat(command: string, value?: string): void {
    this.format.emit({ command, value });
  }
}
