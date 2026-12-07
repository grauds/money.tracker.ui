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

@Component({
  selector: 'app-wp-wysiwyg-editor',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './wp-wysiwyg-editor.component.html',
  styleUrl: './wp-wysiwyg-editor.component.sass',
})
export class WpWysiwygEditorComponent implements AfterViewInit, OnChanges {
  @Input() initialHtml = '';
  @Input() isEditing = false;
  @Input() _isCreatingNew = false;
  @Input() _articleId: number | null = null;

  @Output() htmlChange = new EventEmitter<string>();
  @Output() format = new EventEmitter<ToolbarFormatEvent>();
  @Output() selectedMediaChange = new EventEmitter<HTMLElement | null>();
  @Output() inlineImagePasted = new EventEmitter<ClipboardEvent>();
  @Output() inlineImageSelected = new EventEmitter<Event>();
  @Output() removeSelectedMedia = new EventEmitter<void>();

  @ViewChild('editorArea') editorAreaRef?: ElementRef<HTMLDivElement>;

  readonly editor = new WysiwygEditor();

  get selectedMedia(): HTMLElement | null {
    return this.editor.selectedMedia();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isEditing'] && !changes['isEditing'].firstChange) {
      const isEditing = changes['isEditing'].currentValue;
      if (!isEditing) {
        this.editor.detach();
      }
    }
  }

  ngAfterViewInit(): void {
    if (this.isEditing) {
      this.attachEditor();
    }
  }

  attachEditor(): void {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (this.editorAreaRef) {
          this.editor.attach(this.editorAreaRef.nativeElement, this.initialHtml || '<p><br></p>');
        }
      });
    });
  }

  handleFormat(event: ToolbarFormatEvent): void {
    this.editor.execFormat(event.command, event.value);
  }

  handleMouseDown(event: Event): void {
    this.editor.handleMouseDown(event as MouseEvent);
    this.selectedMediaChange.emit(this.editor.selectedMedia());
  }

  getSelectedMedia(): HTMLElement | null {
    return this.editor.selectedMedia();
  }

  triggerRemoveSelectedMedia(): void {
    this.editor.removeSelectedMedia();
  }

  getCleanHtml(): string {
    return this.editor.getCleanHtml();
  }

  handleHtmlChange(): void {
    const html = this.editor.getCleanHtml();
    this.htmlChange.emit(html);
  }

  handlePaste(event: ClipboardEvent): void {
    this.inlineImagePasted.emit(event);
  }

  handleImageSelect(event: Event): void {
    this.inlineImageSelected.emit(event);
  }

  handleRemoveSelectedMedia(): void {
    this.removeSelectedMedia.emit();
  }

  handleKeyDown(event: KeyboardEvent): void {
    const wasSelected = this.editor.selectedMedia() !== null;
    this.editor.handleKeyDown(event);
    // Emit selection change if something was selected and now removed
    if (wasSelected && !this.editor.selectedMedia()) {
      this.selectedMediaChange.emit(null);
    }
  }
}
