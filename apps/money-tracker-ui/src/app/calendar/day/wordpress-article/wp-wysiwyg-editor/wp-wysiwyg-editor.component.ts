import {
  Component,
  Input,
  Output,
  EventEmitter,
  ViewChild,
  ElementRef,
  AfterViewInit,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { WysiwygEditor } from './wysiwyg-editor';
import { ToolbarFormatEvent } from '../wp-toolbar/wp-toolbar.component';

/**
 * Angular component wrapping the WysiwygEditor class.
 * Provides a contenteditable area for WordPress article content editing
 * with support for images, formatting, and keyboard navigation.
 *
 * This component acts as a bridge between Angular's reactive state and
 * the raw DOM-based editor. It emits events for HTML changes, formatting,
 * media selection, and image pasting.
 */
@Component({
  selector: 'app-wp-wysiwyg-editor',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './wp-wysiwyg-editor.component.html',
  styleUrl: './wp-wysiwyg-editor.component.sass',
})
export class WpWysiwygEditorComponent implements AfterViewInit, OnChanges {
  // ---- Inputs ----

  /** Initial HTML content to render in the editor. */
  @Input() initialHtml = '';

  /** Whether the editor is in edit mode. When set to false, the editor is detached. */
  @Input() isEditing = false;

  /** Internal flag indicating a new article is being created. */
  @Input() _isCreatingNew = false;

  /** Internal flag with the ID of the article being edited. */
  @Input() _articleId: number | null = null;

  // ---- Outputs ----

  /** Emits clean HTML string whenever the editor content changes. */
  @Output() htmlChange = new EventEmitter<string>();

  /** Emits formatting commands from the toolbar (bold, italic, headings, etc.). */
  @Output() format = new EventEmitter<ToolbarFormatEvent>();

  /** Emits the currently selected media element (figure) or null when deselected. */
  @Output() selectedMediaChange = new EventEmitter<HTMLElement | null>();

  /** Emits clipboard paste events for handling image pasting. */
  @Output() inlineImagePasted = new EventEmitter<ClipboardEvent>();

  /** Emits file selection events for inline image upload from toolbar. */
  @Output() inlineImageSelected = new EventEmitter<Event>();

  /** Emits when the user requests to remove the selected media. */
  @Output() removeSelectedMedia = new EventEmitter<void>();

  // ---- ViewChild ----

  /** Reference to the contenteditable DOM element managed by the editor. */
  @ViewChild('editorArea') editorAreaRef?: ElementRef<HTMLDivElement>;

  // ---- Editor instance ----

  /** The core editor instance handling all DOM manipulation and logic. */
  readonly editor = new WysiwygEditor();

  /** Getter for the currently selected media element. */
  get selectedMedia(): HTMLElement | null {
    return this.editor.selectedMedia();
  }

  // ---- Lifecycle ----

  /**
   * Handles Angular lifecycle changes. When isEditing changes to false,
   * the editor is detached to clean up state.
   */
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isEditing'] && !changes['isEditing'].firstChange) {
      const isEditing = changes['isEditing'].currentValue;
      if (!isEditing) {
        this.editor.detach();
      }
    }
  }

  /**
   * Attaches the editor to the DOM after view initialization.
   * Uses double requestAnimationFrame to ensure the DOM is fully rendered.
   */
  ngAfterViewInit(): void {
    if (this.isEditing) {
      this.attachEditor();
    }
  }

  // ---- Editor methods ----

  /**
   * Attaches the WysiwygEditor to the contenteditable element.
   * Delayed via requestAnimationFrame to avoid race conditions.
   */
  attachEditor(): void {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (this.editorAreaRef) {
          this.editor.attach(this.editorAreaRef.nativeElement, this.initialHtml || '<p><br></p>');
        }
      });
    });
  }

  /**
   * Delegates formatting commands to the editor instance.
   * @param event - The format event containing command and optional value.
   */
  handleFormat(event: ToolbarFormatEvent): void {
    this.editor.execFormat(event.command, event.value);
  }

  /**
   * Handles mouse down events: delegates to editor and emits selection state.
   * @param event - The mouse event.
   */
  handleMouseDown(event: Event): void {
    this.editor.handleMouseDown(event as MouseEvent);
    this.selectedMediaChange.emit(this.editor.selectedMedia());
  }

  /**
   * Returns the currently selected media element from the editor.
   * @returns The selected HTMLElement or null.
   */
  getSelectedMedia(): HTMLElement | null {
    return this.editor.selectedMedia();
  }

  /**
   * Triggers removal of the selected media from the editor.
   */
  triggerRemoveSelectedMedia(): void {
    this.editor.removeSelectedMedia();
  }

  /**
   * Returns clean HTML from the editor, ready for saving to WordPress.
   * @returns Sanitized HTML string.
   */
  getCleanHtml(): string {
    return this.editor.getCleanHtml();
  }

  /** Emits the clean HTML to the parent component. */
  handleHtmlChange(): void {
    const html = this.editor.getCleanHtml();
    this.htmlChange.emit(html);
  }

  /**
   * Handles paste events. If the paste target is a figcaption, the event
   * is allowed through for normal text editing. Otherwise, it's emitted
   * for image paste handling.
   * @param event - The clipboard event.
   */
  handlePaste(event: ClipboardEvent): void {
    const target = event.target as HTMLElement;
    // Allow normal text paste in figcaption
    if (target.closest('figcaption')) {
      return;
    }
    this.inlineImagePasted.emit(event);
  }

  /**
   * Emits file selection event for inline image upload.
   * @param event - The file input change event.
   */
  handleImageSelect(event: Event): void {
    this.inlineImageSelected.emit(event);
  }

  /**
   * Emits the removeSelectedMedia event to the parent component.
   */
  handleRemoveSelectedMedia(): void {
    this.removeSelectedMedia.emit();
  }

  /**
   * Handles keyboard events: delegates to the editor and emits selection
   * state change if the selected media was removed.
   * @param event - The keyboard event.
   */
  handleKeyDown(event: KeyboardEvent): void {
    const target = event.target as HTMLElement;
    const caption = target.closest('figcaption');
    // Allow normal editing in figcaption - don't interfere
    if (caption) {
      return;
    }

    const wasSelected = this.editor.selectedMedia() !== null;
    this.editor.handleKeyDown(event);
    // Emit selection change if something was selected and now removed
    if (wasSelected && !this.editor.selectedMedia()) {
      this.selectedMediaChange.emit(null);
    }
  }
}
