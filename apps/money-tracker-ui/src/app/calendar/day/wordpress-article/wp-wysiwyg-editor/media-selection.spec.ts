import { WysiwygEditor } from './wysiwyg-editor';

describe('WysiwygEditor media selection', () => {
  let editor: WysiwygEditor;
  let root: HTMLElement;

  beforeEach(() => {
    root = document.createElement('div');
    root.contentEditable = 'true';
    root.tabIndex = 0;
    document.body.appendChild(root);
    editor = new WysiwygEditor();
    editor.attach(root, '<figure><img src="image.jpg"><figcaption>Caption</figcaption></figure>');
  });

  afterEach(() => {
    editor.detach();
    root.remove();
  });

  it('moves focus from the caption to the editor when an image is selected', () => {
    const caption = root.querySelector('figcaption') as HTMLElement;
    caption.tabIndex = 0;
    caption.focus();
    const focus = jest.spyOn(root, 'focus');
    const image = root.querySelector('img') as HTMLElement;
    image.addEventListener('mousedown', (event) => editor.handleMouseDown(event));
    image.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));

    expect(document.activeElement).toBe(root);
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
    expect(editor.selectedMedia()).toBe(root.querySelector('figure'));
  });

  it('deselects an image when editing its caption', () => {
    const image = root.querySelector('img') as HTMLElement;
    const caption = root.querySelector('figcaption') as HTMLElement;
    root.addEventListener('mousedown', (event) => editor.handleMouseDown(event));
    image.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
    caption.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));

    expect(editor.selectedMedia()).toBeNull();
  });

  it('creates an editable paragraph after a selected image on Enter', () => {
    const image = root.querySelector('img') as HTMLElement;
    image.addEventListener('mousedown', (event) => editor.handleMouseDown(event));
    image.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
    const event = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true });
    editor.handleKeyDown(event);

    const paragraph = root.querySelector('figure')?.nextElementSibling;
    expect(event.defaultPrevented).toBe(true);
    expect(paragraph?.tagName).toBe('P');
    expect(window.getSelection()?.anchorNode).toBe(paragraph);
    expect(editor.selectedMedia()).toBeNull();
  });

  it('moves from a caption to a paragraph before a following figure', () => {
    editor.attach(root, '<figure><img src="first.jpg"><figcaption>Caption</figcaption></figure><figure><img src="second.jpg"></figure>');
    const caption = root.querySelector('figcaption') as HTMLElement;
    caption.focus();
    const focus = jest.spyOn(root, 'focus');
    const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    caption.addEventListener('keydown', (keyEvent) => editor.handleKeyDown(keyEvent));
    caption.dispatchEvent(event);

    const paragraph = root.querySelector('figure')?.nextElementSibling;
    expect(paragraph?.tagName).toBe('P');
    expect(paragraph?.nextElementSibling?.tagName).toBe('FIGURE');
    expect(document.activeElement).toBe(root);
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
    expect(window.getSelection()?.anchorNode).toBe(paragraph);
  });

  it('provides a trailing editing paragraph for a post ending in an image', () => {
    expect(root.querySelector('figure')?.nextElementSibling?.tagName).toBe('P');
    expect(editor.getCleanHtml()).not.toContain('<p>');
  });
});