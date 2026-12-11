/* eslint-disable */
/* global WebImporter */

/**
 * Beacon Health System section transformer.
 *
 * beforeTransform (while parser targets still exist): resolve every template
 * section to its first matching element, insert <hr> before every non-first
 * section, mark breaks of styled sections, and drop an end placeholder after
 * each styled section element.
 *
 * afterTransform: replace each end placeholder with a Section Metadata block
 * (fallback: insert before the next section break), then remove temporary
 * markers and the first section's temporary <hr>.
 */

const MARK = 'data-excat-section-id';
const BREAK = 'data-excat-section-break';
const END = 'data-excat-section-end';
const FIRST = 'data-excat-section-first';

// WPBakery row colour class -> section style (first match wins)
const ROW_STYLES = [
  [['section-beacon-blue', 'hero-nd-blue'], 'blue'],
  [['section-beacon-purple'], 'purple'],
  [['section-beacon-berry'], 'berry'],
  [['section-beacon-orange'], 'orange'],
  [['section-beacon-light-gray', 'light-gray-section'], 'light-gray'],
  [['section-beacon-relief'], 'relief'],
];

function firstMatch(document, selectors) {
  const list = Array.isArray(selectors) ? selectors : [selectors];
  for (let i = 0; i < list.length; i += 1) {
    if (list[i]) {
      try {
        const el = document.querySelector(list[i]);
        if (el) return el;
      } catch (e) {
        // invalid selector: try next
      }
    }
  }
  return null;
}

function styleFor(section, el) {
  if (el && el.classList) {
    for (let i = 0; i < ROW_STYLES.length; i += 1) {
      const [classes, style] = ROW_STYLES[i];
      if (classes.some((c) => el.classList.contains(c))) return style;
    }
  }
  return section.style || null;
}

/** Resolve sections to unique, non-nested elements in document order. */
function resolveSections(document, template) {
  const sections = (template && template.sections) || [];
  const seen = new Set();
  const resolved = [];
  sections.forEach((section) => {
    const el = firstMatch(document, section.selector);
    if (!el || seen.has(el)) return;
    // an empty sidebar column (no nav widget on the page) does not become an empty section
    if (section.style === 'sidebar' && !el.textContent.trim()) return;
    seen.add(el);
    resolved.push({ section, el, style: styleFor(section, el) });
  });
  // drop entries nested inside another resolved section
  const flat = resolved.filter((r) => !resolved.some((o) => o !== r && o.el.contains(r.el)));
  // document order
  flat.sort((a, b) => {
    if (a.el === b.el) return 0;
    // eslint-disable-next-line no-bitwise
    return a.el.compareDocumentPosition(b.el) & 4 ? -1 : 1;
  });
  return flat;
}

function before(document, template) {
  const resolved = resolveSections(document, template);
  for (let i = resolved.length - 1; i >= 0; i -= 1) {
    const { section, el, style } = resolved[i];
    const id = section.id || section.name || String(i);
    if (style) {
      const end = document.createElement('div');
      end.setAttribute(END, id);
      end.setAttribute('data-excat-section-style', style);
      el.after(end);
    }
    if (i > 0 || style) {
      const hr = document.createElement('hr');
      hr.setAttribute(BREAK, id);
      if (style) {
        hr.setAttribute(MARK, id);
        hr.setAttribute('data-excat-section-style', style);
      }
      if (i === 0) hr.setAttribute(FIRST, 'true');
      el.before(hr);
    }
  }
}

function metadataBlock(document, style) {
  return WebImporter.Blocks.createBlock(document, {
    name: 'Section Metadata',
    cells: { style },
  });
}

function after(document) {
  const breaks = Array.from(document.querySelectorAll(`hr[${BREAK}]`));
  const markers = Array.from(document.querySelectorAll(`hr[${MARK}]`));

  for (let i = markers.length - 1; i >= 0; i -= 1) {
    const marker = markers[i];
    const id = marker.getAttribute(MARK);
    const end = Array.from(document.querySelectorAll(`[${END}]`))
      .find((n) => n.getAttribute(END) === id);
    if (end) {
      const style = end.getAttribute('data-excat-section-style');
      end.replaceWith(metadataBlock(document, style));
    } else {
      // placeholder lost: insert before the next section break, else at the end of the marker's parent
      const resolvedStyle = marker.getAttribute('data-excat-section-style');
      if (resolvedStyle) {
        const next = breaks[breaks.indexOf(marker) + 1];
        const block = metadataBlock(document, resolvedStyle);
        if (next) next.before(block);
        else (marker.parentElement || document.body).append(block);
      }
    }
  }

  // stray placeholders (no marker survived)
  document.querySelectorAll(`[${END}]`).forEach((n) => {
    const style = n.getAttribute('data-excat-section-style');
    if (style) n.replaceWith(metadataBlock(document, style));
    else n.remove();
  });

  breaks.forEach((hr) => {
    if (hr.hasAttribute(FIRST)) {
      hr.remove();
      return;
    }
    hr.removeAttribute(MARK);
    hr.removeAttribute(BREAK);
    hr.removeAttribute('data-excat-section-style');
  });
}

export default function transform(hookName, element, payload) {
  const document = (payload && payload.document) || (element && element.ownerDocument) || element;
  const template = (payload && payload.template) || {};
  if (hookName === 'beforeTransform') {
    // Late beforeTransform runs after block discovery and before parsers: drop the source's
    // hidden SEO keyword lists (`.keywords`, display:none on the live site) and slider clones,
    // so parsers never copy them into cards (and the MediaElement "Download File" fallback link).
    // Doing this here keeps catalog selectors intact.
    document.querySelectorAll('.keywords, .slick-cloned, .me-cannotplay').forEach((el) => el.remove());
    before(document, template);
  }
  if (hookName === 'afterTransform') {
    after(document);
  }
}
