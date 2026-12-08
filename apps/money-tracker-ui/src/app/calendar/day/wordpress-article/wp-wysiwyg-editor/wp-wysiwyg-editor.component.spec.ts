import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WpWysiwygEditorComponent } from './wp-wysiwyg-editor.component';

describe('WpWysiwygEditorComponent', () => {
  let component: WpWysiwygEditorComponent;
  let fixture: ComponentFixture<WpWysiwygEditorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WpWysiwygEditorComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(WpWysiwygEditorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have an editor instance', () => {
    expect(component.editor).toBeTruthy();
  });

  it('omits empty editing paragraphs from saved HTML without removing media', () => {
    const root = fixture.nativeElement.querySelector('.wp-body') as HTMLElement;
    component.editor.attach(root, '<p> </p><p><br></p><p>&nbsp;</p><p>Text</p><p><img src="image.jpg"></p><figure><img src="photo.jpg"></figure>');

    expect(component.editor.getCleanHtml()).toBe('<p>Text</p><p><img src="image.jpg"></p><figure><img src="photo.jpg" draggable="false"></figure>');
  });

  describe('caption keyboard handling', () => {
    let root: HTMLElement;

    beforeEach(() => {
      root = fixture.nativeElement.querySelector('.wp-body');
      component.editor.attach(root, '<figure><img src="image.jpg"><figcaption><strong>Caption</strong></figcaption></figure>');
    });

    it.each(['Backspace', 'Delete'])('keeps the image when %s is pressed in a caption', (key) => {
      const captionText = root.querySelector('figcaption strong') as HTMLElement;
      captionText.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
      captionText.dispatchEvent(event);

      expect(event.defaultPrevented).toBe(false);
      expect(root.querySelector('figure img')).not.toBeNull();
      expect(root.querySelector('figcaption')?.textContent).toBe('Caption');
    });

    it.each(['Backspace', 'Delete'])('removes explicitly selected media on %s', (key) => {
      const image = root.querySelector('img') as HTMLElement;
      image.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
      root.dispatchEvent(event);

      expect(event.defaultPrevented).toBe(true);
      expect(root.querySelector('figure')).toBeNull();
    });

    it.each(['Backspace', 'Delete'])('allows %s in a newly inserted caption', (key) => {
      component.editor.insertImage('new.jpg', 'new image');
      const figure = root.querySelectorAll('figure')[1];
      const caption = figure.querySelector('figcaption') as HTMLElement;
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
      caption.dispatchEvent(event);

      expect(event.defaultPrevented).toBe(false);
      expect(root.contains(figure)).toBe(true);
    });

    it('moves the cursor out of the caption on Enter', () => {
      const caption = root.querySelector('figcaption') as HTMLElement;
      const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
      caption.dispatchEvent(event);

      expect(event.defaultPrevented).toBe(true);
      expect(window.getSelection()?.anchorNode).toBe(root.querySelector('figure')?.nextElementSibling);
    });
  });
});
