import { WysiwygEditor } from './wysiwyg-editor';
import { toWordPressBlocks } from './wordpress-blocks';

describe('WordPress block serialization', () => {
  it('serializes editor text and centered uploaded images as blocks', () => {
    const root = document.createElement('div');
    const editor = new WysiwygEditor();
    editor.attach(root, '<p>Hello <strong>world</strong></p><h3>Heading</h3>');
    editor.insertImage('https://example.com/image.jpg', 'Photo', 42);
    const caption = root.querySelector('figcaption')!;
    caption.textContent = 'A caption';

    const result = toWordPressBlocks(editor.getCleanHtml());

    expect(result).toContain('<!-- wp:paragraph -->\n<p>Hello <strong>world</strong></p>\n<!-- /wp:paragraph -->');
    expect(result).toContain('<!-- wp:heading {"level":3} -->');
    expect(result).toContain('<!-- wp:image {"id":42,"align":"center"} -->');
    expect(result).toContain('<figure class="wp-block-image aligncenter"><img src="https://example.com/image.jpg" alt="Photo" class="wp-image-42"><figcaption class="wp-element-caption">A caption</figcaption></figure>');
    expect(result).not.toContain('data-placeholder');
    expect(result).not.toContain('draggable');
    editor.detach();
  });

  it('centers existing standalone images and preserves unsupported markup', () => {
    const result = toWordPressBlocks('<p><img src="photo.jpg" class="wp-image-12"></p><ul><li>Item</li></ul>');
    expect(result).toContain('<!-- wp:image {"id":12,"align":"center"} -->');
    expect(result).toContain('<!-- wp:html -->\n<ul><li>Item</li></ul>\n<!-- /wp:html -->');
  });

  it('does not turn a gallery into a single image block', () => {
    const html = '<figure class="gallery"><img src="a.jpg"><img src="b.jpg"></figure>';
    expect(toWordPressBlocks(html)).toBe(`<!-- wp:html -->\n${html}\n<!-- /wp:html -->`);
  });
});