import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Represents a formatting command emitted by the toolbar.
 */
export interface ToolbarFormatEvent {
  /** The command to execute (e.g., 'bold', 'italic', 'formatBlock'). */
  command: string;
  /** Optional value for the command (e.g., 'H3' for formatBlock). */
  value?: string;
}

/**
 * Toolbar component for the WordPress WYSIWYG editor.
 * Provides formatting buttons (bold, italic, underline, headings, lists),
 * image upload button, and selected image removal.
 *
 * The toolbar is displayed above the editor and communicates with the
 * parent component via events. The "Remove selected image" button is
 * conditionally shown only when an image is selected.
 */
@Component({
  selector: 'app-wp-toolbar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './wp-toolbar.component.html',
  styleUrl: './wp-toolbar.component.sass',
})
export class WpToolbarComponent {
  // ---- Inputs ----

  /** Whether the save button is currently in a saving state. */
  @Input() isSaving = false;

  /** Whether an image upload is in progress. */
  @Input() isUploading = false;

  /** Currently selected media element (figure). If null, the remove button is hidden. */
  @Input() selectedMedia: HTMLElement | null = null;

  // ---- Outputs ----

  /** Emits formatting commands to the editor. */
  @Output() format = new EventEmitter<ToolbarFormatEvent>();

  /** Emits when the user clicks the Save button. */
  @Output() save = new EventEmitter<void>();

  /** Emits when the user clicks the Cancel button. */
  @Output() cancel = new EventEmitter<void>();

  /** Emits when the user clicks the "Remove selected image" button. */
  @Output() removeSelectedMedia = new EventEmitter<void>();

  /** Emits file selection event for inline image upload from the toolbar. */
  @Output() inlineImageSelected = new EventEmitter<Event>();

  /**
   * Emits a formatting command to the parent component.
   * @param command - The formatting command name.
   * @param value - Optional value (e.g., heading level).
   */
  execFormat(command: string, value?: string): void {
    this.format.emit({ command, value });
  }
}
