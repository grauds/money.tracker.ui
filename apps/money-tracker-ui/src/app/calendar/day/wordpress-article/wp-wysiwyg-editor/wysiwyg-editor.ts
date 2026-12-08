import { signal } from '@angular/core';

/**
 * Core WYSIWYG editor for WordPress content editing.
 * Manages a contenteditable DOM area with support for inline images,
 * text formatting, and keyboard navigation.
 *
 * Key features:
 * - Handles figure/image selection with visual feedback
 * - Supports inline image insertion with captions
 * - Provides text formatting (bold, italic, underline, headings, lists)
 * - Manages keyboard events for Enter, Backspace, and Delete
 * - Sanitizes output for WordPress compatibility
 */
export class WysiwygEditor {
  /** Currently selected figure/image element, or null if nothing is selected. */
  readonly selectedMedia = signal<HTMLElement | null>(null);

  /** The root contenteditable DOM element. */
  private root: HTMLElement | null = null;
  /** Saved cursor range for precise image insertion. */
  private savedRange: Range | null = null;

  /**
   * Attaches the editor to a DOM element and initializes it with HTML content.
   * Sets up figures with figcaptions, attaches event listeners, and normalizes
   * legacy <div> wrappers into <p> paragraphs.
   *
   * @param element - The DOM element to attach to. If undefined or null, the
   *                  editor is silently skipped.
   * @param html - Initial HTML content. Falls back to `<p><br></p>` if empty.
   */
  attach(element: HTMLElement | undefined, html: string): void {
    this.root = element ?? null;
    this.savedRange = null;
    this.clearSelection();

    if (!this.root) return;

    this.root.innerHTML = html.trim() || '<p><br></p>';

    // Remove any existing anchors from previous renders
    this.root.querySelectorAll('[data-figure-protect]').forEach((el) => el.remove());

    // Normalize legacy <div> wrappers into semantic <p> paragraphs
    this.root.querySelectorAll(':scope > div:not([class])').forEach((div) => {
      const p = document.createElement('p');
      p.innerHTML = div.innerHTML || '<br>';
      div.replaceWith(p);
    });

    this.root.querySelectorAll(':scope > p').forEach((paragraph) => {
      if (!paragraph.textContent?.trim() && !paragraph.querySelector(':not(br)')) {
        paragraph.remove();
      }
    });
    if (!this.root.innerHTML.trim()) {
      this.root.innerHTML = '<p><br></p>';
    }

    // Ensure every figure has an editable figcaption in edit mode
    this.root.querySelectorAll('figure').forEach((figure) => {
      figure.setAttribute('contenteditable', 'false');
      figure.querySelector('img')?.setAttribute('draggable', 'false');
      this.ensureFigcaption(figure);
    });

    if (this.root.lastElementChild?.tagName === 'FIGURE') {
      const paragraph = document.createElement('p');
      paragraph.innerHTML = '<br>';
      this.root.appendChild(paragraph);
    }

    // Block backspace/delete on root when cursor is right after a figure
    this.root.addEventListener('keydown', (event: KeyboardEvent) => {
      if (event.key === 'Backspace' || event.key === 'Delete') {
        const selection = window.getSelection();
        if (selection && selection.rangeCount > 0) {
          const range = selection.getRangeAt(0);
          const container = range.startContainer;
          if (container instanceof Node) {
            const prevSibling = container.previousSibling;
            if (prevSibling instanceof HTMLElement && prevSibling.tagName === 'FIGURE') {
              const textContent = container.textContent || '';
              if (textContent === '') {
                event.preventDefault();
              }
            }
          }
        }
      }
    });
  }

  /**
   * Detaches the editor, clearing all state and references.
   * Resets selection, saved range, and root element.
   */
  detach(): void {
    this.clearSelection();
    this.savedRange = null;
    this.root = null;
  }

  /**
   * Saves the current browser selection (cursor position) as a Range.
   * Used to restore cursor position before inserting images at the caret.
   */
  saveSelection(): void {
    const selection = window.getSelection();
    if (
      this.root &&
      selection &&
      selection.rangeCount > 0 &&
      this.root.contains(selection.anchorNode)
    ) {
      this.savedRange = selection.getRangeAt(0).cloneRange();
    } else {
      this.savedRange = null;
    }
  }

  /**
   * Executes a formatting command on the current selection.
   * Supports bold, italic, underline, formatBlock (headings, paragraphs, blockquotes),
   * and insertUnorderedList.
   *
   * @param command - The execCommand-style command name (e.g., 'bold', 'formatBlock').
   * @param value - Optional value for formatBlock commands (e.g., 'H3', 'BLOCKQUOTE').
   */
  execFormat(command: string, value?: string): void {
    if (!this.root) return;

    this.root.focus();
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    if (!this.root.contains(range.commonAncestorContainer)) return;

    switch (command) {
      case 'bold':
        this.toggleInlineTag(range, selection, 'STRONG');
        break;
      case 'italic':
        this.toggleInlineTag(range, selection, 'EM');
        break;
      case 'underline':
        this.toggleInlineTag(range, selection, 'U');
        break;
      case 'formatBlock':
        if (value) {
          this.setBlockTag(range, selection, value.toUpperCase());
        }
        break;
      case 'insertUnorderedList':
        this.toggleUnorderedList(range, selection);
        break;
    }
  }

  /**
   * Handles mouse down events to manage figure/image selection.
   * Clicking a figure selects it; clicking its caption allows text editing.
   * Clicking elsewhere clears selection.
   *
   * @param event - The mouse down event.
   */
  handleMouseDown(event: MouseEvent): void {
    if (!this.root) return;

    const target = event.target as HTMLElement;
    const caption = target.closest('figcaption') as HTMLElement | null;

    if (caption && this.root.contains(caption)) {
      this.clearSelection();
      return;
    }

    const mediaTarget =
      (target.closest('figure') as HTMLElement | null) ||
      (target.tagName === 'IMG' ? target : null);

    if (mediaTarget && this.root.contains(mediaTarget)) {
      event.preventDefault();
      this.root.focus({ preventScroll: true });
      this.selectMedia(mediaTarget);
    } else {
      this.clearSelection();
    }
  }

  /**
   * Handles keyboard events inside the editor.
   * - Inside figcaption: Enter moves cursor after the figure; deletion edits text normally.
   * - With selected media: Backspace/Delete removes the selected figure.
   * - General: Enter creates a new paragraph (Shift+Enter inserts a line break).
   *
   * @param event - The keyboard event.
   */
  handleKeyDown(event: KeyboardEvent): void {
    const target = event.target as HTMLElement | null;
    const activeCaption = target?.closest('figcaption') as HTMLElement | null;

    // Handle keys when typing inside an image caption
    if (activeCaption) {
      if (event.key === 'Enter') {
        event.preventDefault();
        this.moveCursorAfterFigure(activeCaption.closest('figure'));
      }
      return;
    }

    if (event.key === 'Enter' && !event.shiftKey && this.selectedMedia()) {
      event.preventDefault();
      this.moveCursorAfterFigure(this.selectedMedia());
      this.clearSelection();
      return;
    }

    if (
      (event.key === 'Backspace' || event.key === 'Delete') &&
      this.selectedMedia()
    ) {
      event.preventDefault();
      this.removeSelectedMedia();
      return;
    }

    // Create a new <p> block on Enter; Shift+Enter keeps an inline <br>
    if (event.key === 'Enter' && !event.shiftKey && this.root) {
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return;

      const range = selection.getRangeAt(0);
      const currentBlock = this.findTopLevelBlock(range.startContainer);

      if (
        currentBlock &&
        (currentBlock.tagName === 'UL' || currentBlock.tagName === 'OL')
      ) {
        return;
      }

      event.preventDefault();
      this.splitParagraphAtCursor(range, selection, currentBlock);
    }
  }

  /**
   * Inserts an image at the saved cursor position (or at the end of the editor).
   * Creates a WordPress-compatible <figure class="wp-block-image"> with an
   * <img> and an editable <figcaption>, which is focused for editing.
   *
   * @param url - The image source URL.
   * @param alt - The image alt text.
   * @param mediaId - Optional WordPress media ID for API tracking.
   */
  insertImage(url: string, alt: string, mediaId?: number): void {
    if (!this.root) return;

    const figure = document.createElement('figure');
    figure.className = 'wp-block-image';
    figure.setAttribute('contenteditable', 'false');
    if (mediaId) {
      figure.setAttribute('data-media-id', String(mediaId));
    }

    const img = document.createElement('img');
    img.src = url;
    img.alt = alt;
    img.setAttribute('draggable', 'false');
    figure.appendChild(img);

    const caption = this.ensureFigcaption(figure);

    const nextParagraph = document.createElement('p');
    nextParagraph.innerHTML = '<br>';

    // Add invisible protector BEFORE figure to prevent browser from deleting it
    const protector = document.createElement('span');
    protector.setAttribute('data-figure-protect', 'true');
    protector.style.cssText = 'display:inline-block;width:0;height:0;pointer-events:none;';

    if (
      this.savedRange &&
      this.root.contains(this.savedRange.commonAncestorContainer)
    ) {
      const range = this.savedRange;
      range.deleteContents();
      range.insertNode(nextParagraph);
      range.insertNode(protector);
      range.insertNode(figure);
      this.savedRange = null;
    } else {
      this.root.appendChild(protector);
      this.root.appendChild(figure);
      this.root.appendChild(nextParagraph);
    }

    this.clearSelection();
    caption.focus();
  }

  /**
   * Removes the currently selected media element (figure) from the DOM
   * and clears the selection.
   */
  removeSelectedMedia(): void {
    const mediaEl = this.selectedMedia();
    if (mediaEl) {
      // Also remove the protector before the figure
      const protector = mediaEl.previousElementSibling;
      if (protector && protector.getAttribute('data-figure-protect') === 'true') {
        protector.remove();
      }
      mediaEl.remove();
      this.selectedMedia.set(null);
    }
  }

  /**
   * Clears the visual selection (removes .is-selected class) and resets
   * the selectedMedia signal to null.
   */
  clearSelection(): void {
    this.root
      ?.querySelectorAll('.is-selected')
      .forEach((el) => el.classList.remove('is-selected'));
    this.selectedMedia.set(null);
  }

  /**
   * Returns clean HTML suitable for saving to WordPress.
   * Strips selection indicators (.is-selected), removes contenteditable
   * attributes, empty figcaptions, and internal spacers.
   *
   * @returns The sanitized HTML string.
   */
  getCleanHtml(): string {
    if (!this.root) return '';

    const clone = this.root.cloneNode(true) as HTMLElement;
    clone
      .querySelectorAll('.is-selected')
      .forEach((el) => el.classList.remove('is-selected'));
    clone
      .querySelectorAll('[contenteditable]')
      .forEach((el) => el.removeAttribute('contenteditable'));

    // Strip internal protectors used for cursor protection
    clone.querySelectorAll('[data-figure-protect]').forEach((el) => el.remove());

    // Strip empty figcaptions so unused captions are not saved to WordPress
    clone.querySelectorAll('figcaption').forEach((cap) => {
      if (!cap.textContent?.trim()) {
        cap.remove();
      }
    });

    clone.querySelectorAll('p').forEach((paragraph) => {
      if (!paragraph.textContent?.trim() && !paragraph.querySelector(':not(br)')) {
        paragraph.remove();
      }
    });

    return clone.innerHTML.trim();
  }

  /**
   * Ensures a figure element has a <figcaption> with contenteditable enabled
   * and a placeholder attribute for WordPress compatibility.
   *
   * @param figure - The figure element to enhance.
   * @returns The figcaption element (existing or newly created).
   */
  private ensureFigcaption(figure: HTMLElement): HTMLElement {
    let caption = figure.querySelector('figcaption');
    if (!caption) {
      caption = document.createElement('figcaption');
      figure.appendChild(caption);
    }
    caption.setAttribute('contenteditable', 'true');
    caption.setAttribute('data-placeholder', 'Add a caption...');

    // Allow copy/cut inside caption (prevent bubbling to figure)
    ['copy', 'cut'].forEach((event) => {
      caption.addEventListener(event, (e: Event) => {
        e.stopPropagation();
      });
    });

    return caption;
  }


  /**
   * Moves the cursor to the beginning of the next sibling block after a figure.
   * Creates a new <p> if no sibling exists.
   *
   * @param figure - The figure element after which to position the cursor.
   */
  private moveCursorAfterFigure(figure: HTMLElement | null): void {
    if (!figure || !this.root) return;

    let nextBlock = figure.nextElementSibling as HTMLElement | null;
    if (!nextBlock || nextBlock.tagName === 'FIGURE' || nextBlock.getAttribute('contenteditable') === 'false') {
      nextBlock = document.createElement('p');
      nextBlock.innerHTML = '<br>';
      figure.after(nextBlock);
    }

    this.root.focus({ preventScroll: true });
    const selection = window.getSelection();
    if (!selection) return;

    const range = document.createRange();
    range.setStart(nextBlock, 0);
    range.collapse(true);
    selection.removeAllRanges();
    selection.addRange(range);
  }

  /**
   * Selects a media element by adding the .is-selected CSS class and
   * updating the selectedMedia signal.
   *
   * @param el - The element to select.
   */
  private selectMedia(el: HTMLElement): void {
    this.clearSelection();
    el.classList.add('is-selected');
    this.selectedMedia.set(el);
  }

  /**
   * Toggles an inline tag (STRONG, EM, U) around the selection, or unwraps
   * it if the selection is already wrapped in the same tag.
   *
   * @param range - The current selection range.
   * @param selection - The current browser selection.
   * @param tagName - The tag name to toggle ('STRONG', 'EM', or 'U').
   */
  private toggleInlineTag(
    range: Range,
    selection: Selection,
    tagName: 'STRONG' | 'EM' | 'U',
  ): void {
    if (range.collapsed) return;

    const existingTag = this.findAncestorTag(
      range.commonAncestorContainer,
      tagName,
    );
    if (existingTag && existingTag.parentNode) {
      const parent = existingTag.parentNode;
      while (existingTag.firstChild) {
        parent.insertBefore(existingTag.firstChild, existingTag);
      }
      parent.removeChild(existingTag);
      return;
    }

    const wrapper = document.createElement(tagName.toLowerCase());
    wrapper.appendChild(range.extractContents());
    range.insertNode(wrapper);

    const newRange = document.createRange();
    newRange.selectNodeContents(wrapper);
    selection.removeAllRanges();
    selection.addRange(newRange);
  }

  /**
   * Wraps a block-level element with a different tag (e.g., P to H3).
   * If the block is already the target tag, it falls back to <p>.
   *
   * @param range - The current selection range.
   * @param selection - The current browser selection.
   * @param targetTag - The target tag name (e.g., 'H3', 'BLOCKQUOTE').
   */
  private setBlockTag(
    range: Range,
    selection: Selection,
    targetTag: string,
  ): void {
    const block = this.findTopLevelBlock(range.startContainer);
    if (!block) return;

    const nextTag = block.tagName === targetTag ? 'P' : targetTag;
    const replacement = document.createElement(nextTag.toLowerCase());
    replacement.innerHTML = block.innerHTML || '<br>';
    block.replaceWith(replacement);

    const newRange = document.createRange();
    newRange.selectNodeContents(replacement);
    newRange.collapse(false);
    selection.removeAllRanges();
    selection.addRange(newRange);
  }

  /**
   * Converts a paragraph into an unordered list, or unwraps an existing list
   * back into a paragraph.
   *
   * @param range - The current selection range.
   * @param selection - The current browser selection.
   */
  private toggleUnorderedList(range: Range, selection: Selection): void {
    const block = this.findTopLevelBlock(range.startContainer);
    if (!block) return;

    if (block.tagName === 'UL') {
      const p = document.createElement('p');
      p.innerHTML =
        block.querySelector('li')?.innerHTML || block.textContent || '<br>';
      block.replaceWith(p);
      return;
    }

    const ul = document.createElement('ul');
    const li = document.createElement('li');
    li.innerHTML = block.innerHTML || '<br>';
    ul.appendChild(li);
    block.replaceWith(ul);

    const newRange = document.createRange();
    newRange.selectNodeContents(li);
    newRange.collapse(false);
    selection.removeAllRanges();
    selection.addRange(newRange);
  }

  /**
   * Splits the current paragraph at the cursor position, creating a new <p>
   * element and moving the cursor into it. Handles edge cases for empty blocks
   * and list items.
   *
   * @param range - The current selection range.
   * @param selection - The current browser selection.
   * @param currentBlock - The block element containing the cursor.
   */
  private splitParagraphAtCursor(
    range: Range,
    selection: Selection,
    currentBlock: HTMLElement | null,
  ): void {
    if (!this.root) return;

    range.deleteContents();
    const newP = document.createElement('p');

    if (currentBlock && currentBlock !== this.root) {
      const tailRange = document.createRange();
      tailRange.setStart(range.endContainer, range.endOffset);
      tailRange.setEndAfter(currentBlock.lastChild || currentBlock);

      newP.appendChild(tailRange.extractContents());

      if (
        !currentBlock.textContent?.trim() &&
        !currentBlock.querySelector('img')
      ) {
        currentBlock.textContent = '';
        currentBlock.appendChild(document.createElement('br'));
      }
      if (!newP.textContent?.trim() && !newP.querySelector('img')) {
        newP.textContent = '';
        newP.appendChild(document.createElement('br'));
      }

      currentBlock.after(newP);
    } else {
      newP.appendChild(document.createElement('br'));
      this.root.appendChild(newP);
    }

    const cursorRange = document.createRange();
    cursorRange.setStart(newP, 0);
    cursorRange.collapse(true);
    selection.removeAllRanges();
    selection.addRange(cursorRange);
  }

  /**
   * Finds the top-level block element directly under the root contenteditable.
   * Traverses up from the given node until it finds an element whose parent is the root.
   *
   * @param node - The starting node.
   * @returns The top-level block element, or null if not found.
   */
  private findTopLevelBlock(node: Node | null): HTMLElement | null {
    let current: Node | null = node;
    while (current && current !== this.root) {
      if (current.parentNode === this.root && current instanceof HTMLElement) {
        return current;
      }
      current = current.parentNode;
    }
    return null;
  }

  /**
   * Finds an ancestor element with the specified tag name.
   *
   * @param node - The starting node.
   * @param tagName - The tag name to search for (e.g., 'STRONG', 'EM').
   * @returns The matching element, or null if not found.
   */
  private findAncestorTag(
    node: Node | null,
    tagName: string,
  ): HTMLElement | null {
    let current: Node | null = node;
    while (current && current !== this.root) {
      if (current instanceof HTMLElement && current.tagName === tagName) {
        return current;
      }
      current = current.parentNode;
    }
    return null;
  }
}
