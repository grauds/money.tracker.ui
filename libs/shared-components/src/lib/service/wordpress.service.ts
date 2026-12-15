import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { EnvironmentService } from './environment.service';
import {
  WordPressArticle,
  WordPressArticlePayload,
  WordPressMedia,
  WordPressTag,
  WordPressCategory,
} from '@clematis-shared/model';

@Injectable()
export class WordpressService {
  constructor(
    private http: HttpClient,
    private environmentService: EnvironmentService,
  ) {}

  /**
   * Fetches articles published on a specific day.
   * @param date ISO string or Date object (e.g., '2026-07-21' or new Date())
   */
  getArticlesByDay(date: string | Date): Observable<WordPressArticle[]> {
    // Create fresh date instances to prevent reference mutation issues
    const baseDateStart =
      typeof date === 'string' ? new Date(date) : new Date(date.getTime());
    const baseDateEnd =
      typeof date === 'string' ? new Date(date) : new Date(date.getTime());

    // Create correct start and end ISO bounds
    const startOfDay = new Date(
      baseDateStart.setHours(0, 0, 0, 0),
    ).toISOString();
    const endOfDay = new Date(
      baseDateEnd.setHours(23, 59, 59, 999),
    ).toISOString();

    // Set WordPress API query parameters
    const params = new HttpParams()
      .set('after', startOfDay)
      .set('before', endOfDay)
      .set('_embed', 'true'); // Includes featured images and author data

    return this.http.get<WordPressArticle[]>(this.getUrl('/wp/v2/posts'), {
      params,
    });
  }

  createArticle(
    payload: WordPressArticlePayload,
  ): Observable<WordPressArticle> {
    return this.http.post<WordPressArticle>(
      this.getUrl('/wp/v2/posts'),
      payload,
      { headers: this.getAuthHeaders() },
    );
  }

  updateArticle(
    id: number,
    payload: Partial<WordPressArticlePayload>,
  ): Observable<WordPressArticle> {
    return this.http.put<WordPressArticle>(
      this.getUrl(`/wp/v2/posts/${id}`),
      payload,
      { headers: this.getAuthHeaders() },
    );
  }

  getTags(): Observable<WordPressTag[]> {
    const params = new HttpParams().set('per_page', '100');
    return this.http.get<WordPressTag[]>(this.getUrl('/wp/v2/tags'), {
      params,
    });
  }

  createTag(name: string): Observable<WordPressTag> {
    return this.http.post<WordPressTag>(
      this.getUrl('/wp/v2/tags'),
      { name },
      { headers: this.getAuthHeaders() },
    );
  }

  getCategories(): Observable<WordPressCategory[]> {
    const params = new HttpParams().set('per_page', '100');
    return this.http.get<WordPressCategory[]>(this.getUrl('/wp/v2/categories'), {
      params,
    });
  }

  createCategory(name: string): Observable<WordPressCategory> {
    return this.http.post<WordPressCategory>(
      this.getUrl('/wp/v2/categories'),
      { name },
      { headers: this.getAuthHeaders() },
    );
  }

  deleteMedia(id: number): Observable<void> {
    const params = new HttpParams().set('force', 'true');
    return this.http.delete<void>(
      this.getUrl(`/wp/v2/media/${id}`),
      { headers: this.getAuthHeaders(), params },
    );
  }

  uploadMedia(
    file: File,
    options?: { postId?: number | null; date?: string },
  ): Observable<WordPressMedia> {
    const isWideGamut =
      file.type === 'image/jpeg' ||
      file.type === 'image/webp' ||
      file.type === 'image/png';

    const originalFileName = file.name;

    const source = isWideGamut
      ? this.normalizeToSrgb(file)
      : Promise.resolve(file);

    return new Observable<WordPressMedia>((observer) => {
      source
        .then((normalizedFile) => {
          const day = (options?.date || new Date().toISOString())
            .split('T')
            .find(() => true);

          const targetFileName = this.buildDatedFileName(
            originalFileName,
            day,
          );

          const formData = new FormData();
          formData.append('file', normalizedFile, targetFileName);

          if (options?.postId) {
            formData.append('post', String(options.postId));
          }

          if (day) {
            formData.append('date', new Date().toISOString());
          }

          this.http
            .post<WordPressMedia>(
              this.getUrl('/wp/v2/media'),
              formData,
              { headers: this.getAuthHeaders() },
            )
            .subscribe({
              next: (media) => observer.next(media),
              error: (err) => observer.error(err),
            });
        })
        .catch((err) => observer.error(err));
    });
  }

  /**
   * Converts wide-gamut images (Display P3) to standard sRGB.
   * Fixes the "dull colors after scaling" issue on WordPress thumbnails.
   * iPhone/Mac photos are often in Display P3 — WordPress doesn't handle
   * the ICC profile correctly during thumbnail generation.
   */
  private normalizeToSrgb(file: File): Promise<Blob> {
    return createImageBitmap(file).then((bitmap) => {
      const canvas = document.createElement('canvas');
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('Failed to get 2D canvas context');
      }

      ctx.drawImage(bitmap, 0, 0);
      bitmap.close();

      return new Promise<Blob>((resolve, reject) => {
        const outputType =
          file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error('Canvas toBlob conversion failed'));
            }
          },
          outputType,
          0.92,
        );
      });
    });
  }

  private buildDatedFileName(originalName: string, day?: string): string {
    if (!day) {
      return originalName;
    }

    // don't change if already in format YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}[-_]/.test(originalName)) {
      return originalName;
    }

    const lastDot = originalName.lastIndexOf('.');
    const ext =
      lastDot > 0 ? originalName.slice(lastDot).toLowerCase() : '.webp';
    const base = lastDot > 0 ? originalName.slice(0, lastDot) : originalName;

    // sanitize
    const sanitizedBase = base
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^a-zA-Z0-9_-]/g, '');

    return `${day}-${sanitizedBase || 'photo'}${ext}`;
  }

  getUrl(path: string): string {
    const baseUrl = this.environmentService.getValue('wordpressUrl');
    // Prevents double-slashes if the baseUrl accidentally ends with one
    return `${baseUrl.replace(/\/$/, '')}${path}`;
  }

  private getAuthHeaders(): HttpHeaders {
    const token = this.environmentService.getValue('wordpressAuthToken');
    return token
      ? new HttpHeaders({ Authorization: `Basic ${token}` })
      : new HttpHeaders();
  }
}
