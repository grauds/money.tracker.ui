import { WysiwygEditor } from './wysiwyg-editor';

describe('WysiwygEditor regression coverage', () => {
  let editor: WysiwygEditor;
  let root: HTMLElement;

  function select(node: Node, start: number, end = start): void {
    const range = document.createRange();
    range.setStart(node, start);
    range.setEnd(node, end);
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    const selection = window.getSelection()!;
    selection.removeAllRanges();
    selection.addRange(range);
  }

  beforeEach(() => {
    root = document.createElement('div');
    root.tabIndex = 0;
    document.body.appendChild(root);
    root.focus();
    editor = new WysiwygEditor();
  });

  afterEach(() => {
    editor.detach();
    window.getSelection()?.removeAllRanges();
    root.remove();
  });

  it('normalizes top-level content and cleans a clone without modifying the editor', () => {
    editor.attach(
      root,
      '<div>Text</div><div class="keep">Keep</div><p><br></p><blockquote><p><br></p></blockquote><figure><img src="a.jpg"><figcaption> Caption </figcaption></figure>',
    );

    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    const figure = root.querySelector('figure')!;
    figure.classList.add('is-selected');
    const before = root.innerHTML;

    expect(root.firstElementChild?.outerHTML).toBe('<p>Text</p>');
    expect(root.querySelector('div.keep')).not.toBeNull();
    expect(root.querySelector('blockquote p')).not.toBeNull();
    expect(figure.getAttribute('contenteditable')).toBe('false');
    expect(
      figure.querySelector('figcaption')?.getAttribute('contenteditable'),
    ).toBe('true');
    expect(editor.getCleanHtml()).toBe(
      '<p>Text</p><div class="keep">Keep</div><blockquote></blockquote><figure class=""><img src="a.jpg" draggable="false"><figcaption data-placeholder="Add a caption..."> Caption </figcaption></figure>',
    );
    expect(root.innerHTML).toBe(before);
  });

  it('inserts at a saved selection and strips editing-only nodes from output', () => {
    editor.attach(root, '<p>hello world</p>');
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    select(root.querySelector('p')!.firstChild!, 6, 11);
    editor.saveSelection();
    editor.insertImage('photo.jpg', 'Photo', 42);

    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    const figure = root.querySelector('figure')!;
    expect(figure.getAttribute('data-media-id')).toBe('42');
    expect(root.querySelector('[data-figure-protect]')).not.toBeNull();
    expect(root.textContent).toBe('hello ');
    expect(editor.getCleanHtml()).not.toMatch(
      /data-figure-protect|contenteditable|figcaption/,
    );
  });

  it('toggles inline and block formatting and maintains the selection', () => {
    editor.attach(root, '<p>hello world</p>');
    select(root.querySelector('p')!.firstChild!, 0, 5);
    editor.execFormat('bold');
    expect(root.innerHTML).toBe('<p><strong>hello</strong> world</p>');
    expect(window.getSelection()?.toString()).toBe('hello');
    editor.execFormat('bold');
    expect(root.innerHTML).toBe('<p>hello world</p>');
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    select(root.querySelector('p')!.firstChild!, 0);
    editor.execFormat('formatBlock', 'h3');
    expect(root.innerHTML).toBe('<h3>hello world</h3>');
    editor.execFormat('formatBlock', 'h3');
    expect(root.innerHTML).toBe('<p>hello world</p>');
  });

  it.each(['Backspace', 'Delete'])('protects a figure from %s at an empty adjacent node', (key) => {
    editor.attach(root, '<figure><img src="a.jpg"></figure><p>text</p>');
    const empty = document.createTextNode('');
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    root.querySelector('figure')!.after(empty);
    select(empty, 0);
    const event = new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
    });
    root.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);

    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    select(root.querySelector('p')!.firstChild!, 1);
    const textEvent = new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
    });
    root.dispatchEvent(textEvent);
    expect(textEvent.defaultPrevented).toBe(false);
  });

  it('splits paragraphs on Enter but leaves list and Shift+Enter handling to the browser', () => {
    editor.attach(root, '<p>hello</p><ul><li>item</li></ul>');
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    select(root.querySelector('p')!.firstChild!, 2);
    const enter = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true });
    editor.handleKeyDown(enter);
    expect(enter.defaultPrevented).toBe(true);
    expect(root.innerHTML).toBe('<p>he</p><p>llo</p><ul><li>item</li></ul>');
    expect(window.getSelection()?.anchorNode).toBe(root.querySelectorAll('p')[1]);

    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    select(root.querySelector('li')!.firstChild!, 2);
    const listEnter = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true });
    editor.handleKeyDown(listEnter);
    const shiftEnter = new KeyboardEvent('keydown', { key: 'Enter', shiftKey: true, cancelable: true });
    editor.handleKeyDown(shiftEnter);
    expect(listEnter.defaultPrevented).toBe(false);
    expect(shiftEnter.defaultPrevented).toBe(false);
  });
});
