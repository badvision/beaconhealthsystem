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
  [['section-beacon-blue', 'hero-nd-blue', 'new-design-section-blue'], 'blue'],
  [['section-beacon-purple', 'section-beacon-purple-new', 'section-beacon-purple-phone'], 'purple'],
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

// WPBakery design-options background (vc_custom_* rule in the page's inline <style>) -> style
const VC_BG_STYLES = {
  '#007298': 'blue',
  '#870e54': 'purple',
  '#c21d4a': 'berry',
  '#e75301': 'orange',
  '#cf333a': 'red',
  // landing-page story panels ('Your Cancer Care Team', TAVR rows): pale blue-grey tint
  '#d6e4e7': 'blue-grey',
};

function vcBackground(document, el) {
  const cls = el && el.classList && [...el.classList].find((c) => /^vc_custom_\d+$/.test(c));
  if (!cls) return null;
  const css = [...document.querySelectorAll('style')].map((st) => st.textContent || '').join('\n');
  const rule = css.match(new RegExp(`\\.${cls}\\s*\\{([^}]*)\\}`));
  const bg = rule && rule[1].match(/(?:^|;)\s*background-color\s*:\s*(#[0-9a-f]{3,6})/i);
  return bg ? VC_BG_STYLES[bg[1].toLowerCase()] || null : null;
}

const COLOUR_STYLES = new Set([...ROW_STYLES.map(([, s]) => s), ...Object.values(VC_BG_STYLES), 'pale-blue', 'light-gray']);

// a row colour wins over the mapped style, but the mapped style's non-colour (layout) tokens are
// kept after it (home rows: 'light-gray, home-wellness')
function withLayout(colour, mapped) {
  const extra = (mapped || '').split(',').map((s) => s.trim()).filter((s) => s && !COLOUR_STYLES.has(s));
  return [colour, ...extra].join(', ');
}

function styleFor(section, el) {
  if (el && el.classList) {
    for (let i = 0; i < ROW_STYLES.length; i += 1) {
      const [classes, style] = ROW_STYLES[i];
      if (classes.some((c) => el.classList.contains(c))) return withLayout(style, section.style);
    }
    if (el.matches && el.matches('.vc_row')) {
      const vc = vcBackground(el.ownerDocument, el);
      if (vc) return withLayout(vc, section.style);
    }
  }
  return section.style || null;
}

/**
 * Dark heading box inside a plain first row (scholarships: only the h1 text column carries a
 * coloured vc_custom background): that text column becomes its own styled section ahead of the
 * rest of the row.
 */
function headingBox(document, resolved) {
  const first = resolved.find((r) => r.el.matches && r.el.matches('#wpb-content-root > .vc_row'));
  if (!first || first.style) return null;
  const col = first.el.querySelector('.wpb_text_column[class*="vc_custom_"]');
  if (!col || !col.querySelector('h1')) return null;
  const firstText = first.el.querySelector('.wpb_text_column');
  if (firstText !== col) return null;
  const style = vcBackground(document, col);
  return style ? { owner: first, el: col, style } : null;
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
    if (/^sidebar/.test(section.style || '') && !el.textContent.trim()) return;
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

// Plain WPBakery rows (`.section-beacon`, incl. the light-gray ones) colour their body-copy links
// black on the source (`.section-beacon a:not(.button)`); other rows keep the blue theme link.
// Appended as a layout token after the colour/mapped style.
function withLinkStyle(el, style) {
  if (!el || !el.classList || !el.classList.contains('section-beacon')) return style;
  return style ? `${style}, dark-links` : 'dark-links';
}

function before(document, template) {
  const resolved = resolveSections(document, template);
  for (let i = resolved.length - 1; i >= 0; i -= 1) {
    const { section, el } = resolved[i];
    const style = withLinkStyle(el, resolved[i].style);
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
  const box = headingBox(document, resolved);
  if (box) {
    const rowEl = box.owner.el;
    let start = rowEl.previousElementSibling;
    if (!start || start.tagName !== 'HR' || !start.hasAttribute(BREAK)) {
      start = document.createElement('hr');
      start.setAttribute(FIRST, 'true');
      rowEl.before(start);
    }
    start.setAttribute(BREAK, 'heading-box');
    start.setAttribute(MARK, 'heading-box');
    start.setAttribute('data-excat-section-style', box.style);
    const end = document.createElement('div');
    end.setAttribute(END, 'heading-box');
    end.setAttribute('data-excat-section-style', box.style);
    const rest = document.createElement('hr');
    rest.setAttribute(BREAK, 'heading-box-rest');
    box.el.after(end, rest);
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
