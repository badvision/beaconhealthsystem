import { getMetadata } from '../../scripts/aem.js';

const DATE_RE = /^(published\s*:?\s*)?((jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{1,2},?\s+\d{4}|\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}\/\d{2,4})$/i;
const AUTHOR_RE = /^(by|author\s*:?)\s+/i;

function parseDate(value) {
  if (!value) return null;
  const cleaned = `${value}`.replace(/^published\s*:?\s*/i, '').trim();
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(cleaned) ? `${cleaned}T12:00:00` : cleaned);
  return Number.isNaN(d.getTime()) ? null : d;
}

function formatDate(d) {
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: '2-digit' });
}

/**
 * News post header: title, published date and author byline.
 * Reads authored cells first, falls back to page metadata.
 */
export default function decorate(block) {
  const cells = [...block.querySelectorAll(':scope > div > div')];
  let title = block.querySelector('h1, h2, h3');
  let dateText = '';
  let authorText = '';
  let authorHref = '';
  const extras = [];

  cells.forEach((cell) => {
    [...cell.children.length ? cell.children : [cell]].forEach((el) => {
      if (el === title) return;
      const text = el.textContent.trim();
      if (!text && !el.querySelector('picture, img, video, iframe')) return;
      if (!dateText && DATE_RE.test(text)) {
        dateText = text;
      } else if (!authorText && AUTHOR_RE.test(text)) {
        authorText = text.replace(AUTHOR_RE, '').trim();
        const a = el.querySelector('a[href]');
        if (a) authorHref = a.getAttribute('href');
      } else if (!el.contains(title)) {
        extras.push(el);
      }
    });
  });

  if (!title) {
    const text = getMetadata('og:title') || document.querySelector('main h1')?.textContent || document.title;
    title = document.createElement('h1');
    title.textContent = (text || '').trim();
  } else if (title.tagName !== 'H1' && !document.querySelector('main h1')) {
    const h1 = document.createElement('h1');
    h1.append(...title.childNodes);
    title = h1;
  }
  title.classList.add('article-header-title');

  const date = parseDate(dateText)
    || parseDate(getMetadata('publication-date'))
    || parseDate(getMetadata('article:published_time'))
    || parseDate(getMetadata('date'));
  if (!authorText) authorText = getMetadata('author');

  const meta = document.createElement('p');
  meta.className = 'article-header-meta';
  if (date) {
    const label = document.createElement('span');
    label.className = 'article-header-date';
    label.append('Published ');
    const time = document.createElement('time');
    time.dateTime = date.toISOString().slice(0, 10);
    time.textContent = formatDate(date);
    label.append(time);
    meta.append(label);
  }
  if (authorText) {
    const byline = document.createElement('span');
    byline.className = 'article-header-author';
    byline.append('By ');
    if (authorHref) {
      const a = document.createElement('a');
      a.href = authorHref;
      a.textContent = authorText;
      byline.append(a);
    } else {
      byline.append(authorText);
    }
    meta.append(byline);
  }

  const children = [title];
  if (meta.children.length) children.push(meta);
  if (extras.length) {
    const body = document.createElement('div');
    body.className = 'article-header-body';
    body.append(...extras);
    children.push(body);
  }
  block.replaceChildren(...children);
}
