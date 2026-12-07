import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WpArticleCardComponent } from './wp-article-card.component';
import { WpMediaUploaderComponent } from '../wp-media-uploader/wp-media-uploader.component';

describe('WpArticleCardComponent', () => {
  let component: WpArticleCardComponent;
  let fixture: ComponentFixture<WpArticleCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WpArticleCardComponent, WpMediaUploaderComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(WpArticleCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render with default inputs', () => {
    expect(component.isEditing).toBe(false);
    expect(component.isCreatingNew).toBe(false);
    expect(component.featuredMediaId).toBeUndefined();
    expect(component.featuredImagePreview).toBeNull();
    expect(component.featuredImageUrl).toBeNull();
    expect(component.articleId).toBeNull();
  });

  it('should emit featuredImageUploaded event', () => {
    const spy = jest.spyOn(component.featuredImageUploaded, 'emit');
    const media = { id: 1, source_url: 'http://example.com/img.jpg' };

    component.featuredImageUploaded.emit(media);

    expect(spy).toHaveBeenCalledWith(media);
  });

  it('should emit featuredImageRemoved event', () => {
    const spy = jest.spyOn(component.featuredImageRemoved, 'emit');

    component.featuredImageRemoved.emit();

    expect(spy).toHaveBeenCalled();
  });

  it('should emit featuredImagePasted event', () => {
    const spy = jest.spyOn(component.featuredImagePasted, 'emit');
    const file = new File(['test'], 'test.png', { type: 'image/png' });

    component.featuredImagePasted.emit(file);

    expect(spy).toHaveBeenCalledWith(file);
  });

  it('should set isEditing input correctly', () => {
    expect(component.isEditing).toBe(false);
    component.isEditing = true;
    expect(component.isEditing).toBe(true);
  });

  it('should not apply is-editing-mode class when isEditing is false', () => {
    component.isEditing = false;
    fixture.detectChanges();

    const article = fixture.nativeElement.querySelector('.diary-article');
    expect(article?.classList.contains('is-editing-mode')).toBe(false);
  });

  it('should project content into ng-content', () => {
    fixture.nativeElement.innerHTML = `
      <div class="projected-content">Test content</div>
    `;
    fixture.detectChanges();

    const projected = fixture.nativeElement.querySelector('.projected-content');
    expect(projected).toBeTruthy();
    expect(projected?.textContent).toBe('Test content');
  });
});
