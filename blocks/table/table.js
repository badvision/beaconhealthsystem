/*
 * Table
 * Turns authored rows/cells into a semantic, horizontally scrollable <table>.
 * The first row is the header row unless the block has the `no-header` token.
 * Ragged rows are padded so every row has the same number of cells.
 */

export default function decorate(block) {
  const rows = [...block.children].filter((row) => row.children.length);
  if (!rows.length) return;

  const hasHeader = !block.classList.contains('no-header') && rows.length > 1;
  const columnCount = Math.max(...rows.map((row) => row.children.length));

  const table = document.createElement('table');
  const thead = document.createElement('thead');
  const tbody = document.createElement('tbody');

  rows.forEach((row, rowIndex) => {
    const isHeader = hasHeader && rowIndex === 0;
    const tr = document.createElement('tr');
    const cells = [...row.children];
    for (let i = 0; i < columnCount; i += 1) {
      const cellEl = document.createElement(isHeader ? 'th' : 'td');
      if (isHeader) cellEl.setAttribute('scope', 'col');
      const cell = cells[i];
      if (cell) cellEl.append(...cell.childNodes);
      tr.append(cellEl);
    }
    (isHeader ? thead : tbody).append(tr);
  });

  if (thead.children.length) table.append(thead);
  table.append(tbody);

  const scroller = document.createElement('div');
  scroller.className = 'table-scroll';
  scroller.tabIndex = 0;
  scroller.setAttribute('role', 'region');
  const label = block.closest('.section')?.querySelector('h1, h2, h3, h4')?.textContent.trim();
  scroller.setAttribute('aria-label', label || 'Table');
  scroller.append(table);
  block.replaceChildren(scroller);
}
