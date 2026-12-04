import {
  Component,
  Input,
  Output,
  EventEmitter,
  ElementRef,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { WordpressService } from '@clematis-shared/shared-components';

export interface MediaUploadResult {
  id: number;
  source_url: string;
}

@Component({
  selector: 'app-wp-media-uploader',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './wp-media-uploader.component.html',
  styleUrl: './wp-media-uploader.component.sass',
})
export class WpMediaUploaderComponent {
  @Input() postId: number | null = null;
  @Input() date: string | undefined;
  @Input() isUploading = false;
  @Input() featuredMediaId: number | undefined = undefined;
  @Input() featuredImagePreview: string | null = null;

  @Output() inlineImageInserted = new EventEmitter<{ url: string; alt: string }>();
  @Output() featuredImageUploaded = new EventEmitter<MediaUploadResult>();
  @Output() featuredImageRemoved = new EventEmitter<void>();
  @Output() inlineImageRemoved = new EventEmitter<number>();
  @Output() uploadError = new EventEmitter<string>();
  @Output() featuredImagePasted = new EventEmitter<File>();

  @ViewChild('inlineFileInput') inlineFileInputRef?: ElementRef<HTMLInputElement>;
  @ViewChild('featuredFileInput') featuredFileInputRef?: ElementRef<HTMLInputElement>;

  constructor(private wordpressService: WordpressService) {}

  onInlineImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.item(0);
    if (!file) return;

    input.value = '';
    this.uploadInlineImage(file);
  }

  private uploadInlineImage(file: File): void {
    this.isUploading = true;
    this.wordpressService
      .uploadMedia(file, {
        postId: this.postId,
        date: this.date,
      })
      .subscribe({
        next: (media) => {
          this.isUploading = false;
          this.inlineImageInserted.emit({ url: media.source_url, alt: file.name });
        },
        error: () => {
          this.isUploading = false;
          this.uploadError.emit('Image upload failed.');
        },
      });
  }

  onFeaturedImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.item(0);
    if (!file) return;

    this.isUploading = true;
    this.wordpressService
      .uploadMedia(file, {
        postId: this.postId,
        date: this.date,
      })
      .subscribe({
        next: (media) => {
          this.isUploading = false;
          this.featuredImageUploaded.emit({ id: media.id, source_url: media.source_url });
          input.value = '';
        },
        error: () => {
          this.isUploading = false;
          this.uploadError.emit('Cover image upload failed.');
          input.value = '';
        },
      });
  }

  removeFeaturedImage(): void {
    this.featuredImageRemoved.emit();
  }

  onFeaturedImagePaste(event: ClipboardEvent): void {
    const items = event.clipboardData?.items;
    if (!items) return;

    const imageItem = Array.from(items).find((item) =>
      item.type.startsWith('image/'),
    );
    if (!imageItem) return;

    event.preventDefault();
    const blob = imageItem.getAsFile();
    if (!blob) return;

    const ext = blob.type.split('/').pop() || 'png';
    const file = new File([blob], `pasted.${ext}`, { type: blob.type });
    this.featuredImagePasted.emit(file);
  }

  removeInlineImage(mediaId: number): void {
    this.wordpressService.deleteMedia(mediaId).subscribe({
      next: () => {
        this.inlineImageRemoved.emit(mediaId);
      },
      error: () => {
        this.uploadError.emit('Failed to delete image.');
      },
    });
  }
}
