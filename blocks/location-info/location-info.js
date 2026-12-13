const DAY_NAMES = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

function dayIndex(text) {
  const key = `${text}`.trim().toLowerCase().slice(0, 3);
  return DAY_NAMES.indexOf(key);
}

function isDayRow(row) {
  const cells = [...row.children];
  return cells.length === 2 && dayIndex(cells[0].textContent) >= 0
    && cells[0].textContent.trim().length <= 12;
}

/** Builds an accessible hours table from day/hours pairs. */
function buildHoursTable(pairs) {
  const table = document.createElement('table');
  table.className = 'location-info-hours-table';
  const tbody = document.createElement('tbody');
  pairs.forEach(([day, hours]) => {
    const tr = document.createElement('tr');
    const th = document.createElement('th');
    th.scope = 'row';
    th.textContent = day;
    const td = document.createElement('td');
    td.textContent = hours;
    tr.append(th, td);
    tbody.append(tr);
  });
  table.append(tbody);
  return table;
}

/** Marks today's row and moves it to the top, like the source's rolling week. */
function markToday(table) {
  const today = new Date().getDay();
  const rows = [...table.querySelectorAll('tr')];
  const idx = rows.findIndex((tr) => dayIndex(tr.firstElementChild?.textContent || '') === today);
  if (idx < 0) return;
  rows[idx].classList.add('location-info-today');
  rows[idx].setAttribute('aria-current', 'date');
  const body = rows[idx].parentElement;
  rows.slice(idx).concat(rows.slice(0, idx)).forEach((tr) => {
    if (tr.parentElement === body) body.append(tr);
  });
}

function decorateLinks(scope) {
  scope.querySelectorAll('a[href]').forEach((a) => {
    const href = a.getAttribute('href') || '';
    if (href.startsWith('tel:')) a.closest('p, li')?.classList.add('location-info-phone');
    else if (/maps|directions/i.test(href) || /directions/i.test(a.textContent)) {
      a.classList.add('location-info-directions');
    }
  });
}

export default function decorate(block) {
  const rows = [...block.children];
  const dayPairs = [];
  const panels = [];

  rows.forEach((row) => {
    if (isDayRow(row)) {
      const [d, h] = [...row.children].map((c) => c.textContent.trim());
      dayPairs.push([d, h]);
      return;
    }
    [...row.children].forEach((cell) => {
      if (cell.textContent.trim() || cell.querySelector('picture, table, a')) panels.push(cell);
    });
  });

  const wrapper = document.createElement('div');
  wrapper.className = 'location-info-columns';

  panels.forEach((cell) => {
    const hasTable = cell.querySelector('table');
    const isHours = hasTable || /^\s*hours/i.test(cell.querySelector('h1, h2, h3, h4, h5, h6')?.textContent || '');
    cell.className = isHours ? 'location-info-hours' : 'location-info-details';
    wrapper.append(cell);
  });

  if (dayPairs.length) {
    let hoursPanel = wrapper.querySelector('.location-info-hours:not(:has(table))');
    if (!hoursPanel) {
      hoursPanel = document.createElement('div');
      hoursPanel.className = 'location-info-hours';
      const h = document.createElement('h3');
      h.textContent = 'Hours';
      hoursPanel.append(h);
      wrapper.append(hoursPanel);
    }
    hoursPanel.append(buildHoursTable(dayPairs));
  }

  wrapper.querySelectorAll('.location-info-hours table').forEach(markToday);
  decorateLinks(wrapper);
  block.replaceChildren(wrapper);
}
