/** Converts editor HTML to WordPress block markup without discarding unknown HTML. */
export function toWordPressBlocks(html: string): string {
  const container = document.createElement('div');
  container.innerHTML = html;

  container.querySelectorAll(':scope > p').forEach((paragraph) => {
    if (paragraph.children.length === 1 && paragraph.firstElementChild?.tagName === 'IMG'
      && !paragraph.textContent?.trim()
    ) {
      const figure = document.createElement('figure');
      figure.appendChild(paragraph.firstElementChild);
      paragraph.replaceWith(figure);
    }
  });

  return Array.from(container.childNodes)
    .map(serializeNode)
    .filter(Boolean)
    .join('\n\n');
}

function block(type: string, html: string, attributes = ''): string {
  return `<!-- wp:${type}${attributes} -->\n${html}\n<!-- /wp:${type} -->`;
}

function serializeNode(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE && !node.textContent?.trim()) return '';
  if (!(node instanceof HTMLElement)) {
    const wrapper = document.createElement('div');
    wrapper.appendChild(node.cloneNode(true));
    return block('html', wrapper.innerHTML);
  }

  const tag = node.tagName.toLowerCase();
  if (tag === 'figure' && node.querySelectorAll('img').length === 1
    && node.querySelector('figcaption') && !node.querySelector('figure')
  ) {
    return serializeImage(node);
  }
  if (tag === 'p' && !node.querySelector('img, figure')) {
    return block('paragraph', node.outerHTML);
  }
  if (/^h[1-6]$/.test(tag)) {
    const level = Number(tag[1]);
    return block('heading', node.outerHTML, level === 2 ? ''
      : ` ${JSON.stringify({ level })}`
    );
  }
  return block('html', node.outerHTML);
}

function serializeImage(figure: HTMLElement): string {
  // The caller has verified that the figure contains exactly one image.
  const image = figure.querySelector('img') as HTMLImageElement;
  const idValue
    = figure.getAttribute('data-media-id')
    || image.className.match(/(?:^|\s)wp-image-(\d+)(?:\s|$)/)?.[1];

  const id
    = idValue && /^\d+$/.test(idValue) ? Number(idValue) : undefined;

  figure.removeAttribute('data-media-id');
  figure.classList.remove('alignleft', 'alignright', 'alignwide', 'alignfull');
  figure.classList.add('wp-block-image', 'aligncenter');

  image.removeAttribute('draggable');
  if (id) {
    image.classList.add(`wp-image-${id}`);
  }

  const caption = figure.querySelector('figcaption');
  if (caption) {
    caption.removeAttribute('data-placeholder');
    caption.classList.add('wp-element-caption');
  }
  return block('image', figure.outerHTML, ` ${JSON.stringify({ ...(id ? { id } : {}), align: 'center' })}`);
}
