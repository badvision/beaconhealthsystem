/* eslint-disable */
/* global WebImporter */

/**
 * table parser.
 * Source: plain <table> elements in the main column (div.column2 table): CPT/charge tables with
 * a <th> header row, staff directories whose first row is bold-only header text, and one-row
 * multi-column address lists (instances disagree on the repeating unit: tr in multi-row tables,
 * td in the one-row lists; both come out as rows x cells). Rows are read in thead, tbody (or
 * bare tr), tfoot order.
 * Output: one block row per source row, one cell per column. colspan/rowspan are expanded into
 * empty cells and ragged rows are padded so every row has the same column count.
 * Cell content keeps inline links/formatting; loose inline runs mixed with <p> are wrapped in
 * paragraphs and empty paragraphs dropped.
 * Options: first row = header when it is all <th> or every non-empty cell is wholly bold, or
 * the table has one row only (the block renders a lone row as body anyway); otherwise the
 * table has no header -> "table (no-header)". A <caption> is kept as a paragraph before the block.
 */

const BLOCK_TAGS = 'p, ul, ol, h1, h2, h3, h4, h5, h6, div, blockquote';

function clean(t) {
  return (t || '').replace(/[\s ]+/g, ' ').trim();
}

function sourceRows(table) {
  const own = (sel) => [...table.querySelectorAll(sel)].filter((tr) => tr.closest('table') === table);
  return [
    ...own(':scope > thead > tr'),
    ...own(':scope > tbody > tr, :scope > tr'),
    ...own(':scope > tfoot > tr'),
  ];
}

function cellsOf(tr) {
  return [...tr.children].filter((c) => c.matches('td, th'));
}

/** Whole cell text is bold (strong/b), i.e. a visual header cell. */
function isBoldCell(cell) {
  const text = clean(cell.textContent);
  if (!text) return true;
  const bold = [...cell.querySelectorAll('strong, b')]
    .filter((b) => !b.parentElement.closest('strong, b'))
    .map((b) => clean(b.textContent)).join(' ');
  return clean(bold) === text;
}

function isHeaderRow(tr) {
  const cells = cellsOf(tr);
  if (!cells.length) return false;
  if (cells.every((c) => c.tagName === 'TH')) return true;
  return cells.some((c) => clean(c.textContent)) && cells.every(isBoldCell);
}

/** Normalised cell content: block children kept, inline runs wrapped in <p>. */
function cellContent(document, cell, header) {
  cell.querySelectorAll('script, style').forEach((n) => n.remove());
  if (header) {
    // header cells render as <th>; drop a bold wrapper that spans the whole text
    cell.querySelectorAll('strong, b').forEach((b) => {
      if (clean(b.textContent) === clean(cell.textContent)) b.replaceWith(...b.childNodes);
    });
  }
  const hasBlocks = [...cell.children].some((c) => c.matches(BLOCK_TAGS));
  if (!hasBlocks) {
    if (!clean(cell.textContent) && !cell.querySelector('img')) return '';
    return [...cell.childNodes];
  }
  const out = [];
  let run = null;
  [...cell.childNodes].forEach((n) => {
    if (n.nodeType === 1 && n.matches(BLOCK_TAGS)) {
      run = null;
      if (clean(n.textContent) || n.querySelector('img')) out.push(n);
      return;
    }
    if (n.nodeType === 1 && n.tagName === 'BR') {
      run = null;
      return;
    }
    if (!run) {
      if (n.nodeType === 3 && !clean(n.textContent)) return;
      run = document.createElement('p');
      out.push(run);
    }
    run.append(n);
  });
  const kept = out.filter((p) => clean(p.textContent) || p.querySelector('img'));
  return kept.length ? kept : '';
}

export default function parse(element, { document }) {
  const table = element.matches('table') ? element : element.querySelector('table');
  if (!table) return;
  const trs = sourceRows(table);
  if (!trs.length) return;

  const header = trs.length === 1 || isHeaderRow(trs[0]);

  // grid with colspan/rowspan expansion
  const grid = [];
  const pending = []; // pending[col] = remaining rowspan rows
  trs.forEach((tr, r) => {
    const row = [];
    let col = 0;
    const skipSpanned = () => {
      while (pending[col] > 0) {
        row[col] = '';
        pending[col] -= 1;
        col += 1;
      }
    };
    cellsOf(tr).forEach((cell) => {
      skipSpanned();
      const span = Math.max(1, parseInt(cell.getAttribute('colspan'), 10) || 1);
      const rspan = Math.max(1, parseInt(cell.getAttribute('rowspan'), 10) || 1);
      row[col] = cellContent(document, cell, header && r === 0);
      for (let i = 0; i < span; i += 1) {
        if (i > 0) row[col + i] = '';
        if (rspan > 1) pending[col + i] = rspan - 1;
      }
      col += span;
    });
    skipSpanned();
    grid.push(row);
  });

  const width = Math.max(...grid.map((r) => r.length));
  if (!width) return;
  const cells = grid
    .map((r) => Array.from({ length: width }, (_, i) => (r[i] === undefined ? '' : r[i])))
    .filter((r, i) => i === 0 || r.some((c) => c !== ''));

  const caption = table.querySelector(':scope > caption');
  if (caption && clean(caption.textContent)) {
    const p = document.createElement('p');
    p.append(...caption.childNodes);
    element.before(p);
  }

  const name = header ? 'table' : 'table (no-header)';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
