import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WpMediaUploaderComponent } from '../wp-media-uploader/wp-media-uploader.component';

export interface MediaUploadResult {
  id: number;
  source_url: string;
}

@Component({
  selector: 'wp-article-card',
  standalone: true,
  imports: [CommonModule, WpMediaUploaderComponent],
  templateUrl: './wp-article-card.component.html',
  styleUrl: './wp-article-card.component.sass',
})
export class WpArticleCardComponent {
  @Input() isEditing = false;
  @Input() isCreatingNew = false;
  @Input() date: string | undefined;
  @Input() isUploading = false;
  @Input() featuredMediaId: number | undefined = undefined;
  @Input() featuredImagePreview: string | null = null;
  @Input() featuredImageUrl: string | null = null;
  @Input() articleId: number | null = null;

  @Output() featuredImageUploaded = new EventEmitter<MediaUploadResult>();
  @Output() featuredImageRemoved = new EventEmitter<void>();
  @Output() featuredImagePasted = new EventEmitter<File>();
}
