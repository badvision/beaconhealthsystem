/*
 * Accordion FAQ
 * Each row is one question (first cell) and its answer (second cell).
 * Options: alt, boxed, boxed-2, divided (layout only).
 */

/**
 * Splits a row into label and body content, tolerating single-cell rows
 * (first heading/paragraph becomes the label) and extra cells (merged into the body).
 * @param {Element} row Authored row
 * @returns {{label: Node[], body: Node[]}|null}
 */
function splitRow(row) {
  const cells = [...row.children].filter((c) => c.textContent.trim() || c.querySelector('picture, iframe, video'));
  if (!cells.length) return null;
  if (cells.length === 1) {
    const cell = cells[0];
    const first = cell.querySelector(':scope > h1, :scope > h2, :scope > h3, :scope > h4, :scope > h5, :scope > h6, :scope > p')
      || null;
    if (!first) return { label: [...cell.childNodes], body: [] };
    const body = [...cell.childNodes].filter((n) => n !== first);
    return { label: [...first.childNodes], body };
  }
  const [labelCell, ...bodyCells] = cells;
  const heading = labelCell.querySelector('h1, h2, h3, h4, h5, h6');
  const label = heading && labelCell.children.length === 1
    ? [...heading.childNodes]
    : [...labelCell.childNodes];
  return { label, body: bodyCells.flatMap((c) => [...c.childNodes]) };
}

export default function decorate(block) {
  [...block.children].forEach((row) => {
    const parts = splitRow(row);
    if (!parts) {
      row.remove();
      return;
    }
    const details = document.createElement('details');
    details.className = 'accordion-faq-item';

    const summary = document.createElement('summary');
    summary.className = 'accordion-faq-item-label';
    const labelText = document.createElement('span');
    labelText.className = 'accordion-faq-item-title';
    labelText.append(...parts.label);
    const icon = document.createElement('span');
    icon.className = 'accordion-faq-item-icon';
    icon.setAttribute('aria-hidden', 'true');
    summary.append(icon, labelText);

    const body = document.createElement('div');
    body.className = 'accordion-faq-item-body';
    body.append(...parts.body);

    details.append(summary, body);
    row.replaceWith(details);
  });
}
