import { readBlockConfig, toClassName } from '../../scripts/aem.js';

/**
 * Section metadata: applies the block's key/value rows to its parent section.
 * `Style` adds one class per comma-separated value; other keys become data attributes.
 * The vendored aem.js in this project does not read section metadata itself.
 * @param {Element} block The section-metadata block element
 */
export default function decorate(block) {
  const section = block.closest('.section');
  if (section) {
    const meta = readBlockConfig(block);
    Object.entries(meta).forEach(([key, value]) => {
      if (key === 'style') {
        String(value)
          .split(',')
          .map((style) => toClassName(style.trim()))
          .filter(Boolean)
          .forEach((style) => section.classList.add(style));
      } else {
        section.dataset[toClassName(key).replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = value;
      }
    });
  }
  const wrapper = block.parentElement;
  block.remove();
  if (wrapper && wrapper.classList.contains('section-metadata-wrapper') && !wrapper.children.length) {
    wrapper.remove();
  }
}
