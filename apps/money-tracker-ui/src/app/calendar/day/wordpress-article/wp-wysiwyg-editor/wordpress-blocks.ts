/** Converts editor HTML to WordPress block markup without discarding unknown HTML. */
export function toWordPressBlocks(html: string): string {
  const container = document.createElement('div');
  container.innerHTML = html;

  container.querySelectorAll(':scope > p').forEach((paragraph) => {
    if (paragraph.children.length === 1 && paragraph.firstElementChild?.tagName === 'IMG' && !paragraph.textContent?.trim()) {
      const figure = document.createElement('figure');
      figure.appendChild(paragraph.firstElementChild);
      paragraph.replaceWith(figure);
    }
  });

  return Array.from(container.childNodes).map((node) => {
    if (node.nodeType === Node.TEXT_NODE && !node.textContent?.trim()) return '';
    if (!(node instanceof HTMLElement)) {
      const wrapper = document.createElement('div');
      wrapper.appendChild(node.cloneNode(true));
      return `<!-- wp:html -->\n${wrapper.innerHTML}\n<!-- /wp:html -->`;
    }

    const tag = node.tagName.toLowerCase();
    if (tag === 'figure' && node.querySelectorAll('img').length === 1 && !node.querySelector('figure')) {
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      const image = node.querySelector('img')!;
      const idValue = node.getAttribute('data-media-id') || image.className.match(/(?:^|\s)wp-image-(\d+)(?:\s|$)/)?.[1];
      const id = idValue && /^\d+$/.test(idValue) ? Number(idValue) : undefined;
      node.removeAttribute('data-media-id');
      node.classList.remove('alignleft', 'alignright', 'alignwide', 'alignfull');
      node.classList.add('wp-block-image', 'aligncenter');
      image.removeAttribute('draggable');
      if (id) image.classList.add(`wp-image-${id}`);
      const caption = node.querySelector('figcaption');
      if (caption) {
        caption.removeAttribute('data-placeholder');
        caption.classList.add('wp-element-caption');
      }
      return `<!-- wp:image ${JSON.stringify({ ...(id ? { id } : {}), align: 'center' })} -->\n${node.outerHTML}\n<!-- /wp:image -->`;
    }

    if (tag === 'p' && !node.querySelector('img, figure')) {
      return `<!-- wp:paragraph -->\n${node.outerHTML}\n<!-- /wp:paragraph -->`;
    }
    if (/^h[1-6]$/.test(tag)) {
      const level = Number(tag[1]);
      const attributes = level === 2 ? '' : ` ${JSON.stringify({ level })}`;
      return `<!-- wp:heading${attributes} -->\n${node.outerHTML}\n<!-- /wp:heading -->`;
    }
    return `<!-- wp:html -->\n${node.outerHTML}\n<!-- /wp:html -->`;
  }).filter(Boolean).join('\n\n');
}
