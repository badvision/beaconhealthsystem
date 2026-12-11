/* eslint-disable */
/* global WebImporter */

/**
 * accordion-faq parser.
 * Rows: [question, answer] per blocks/accordion-faq README.
 * Source shapes handled:
 *  - Yext FAQ: #yext-faq > div > div.yext-question-container (one match per question;
 *    the first match creates the block, consecutive sibling matches append a row to it)
 *  - WPBakery/Qode: div.q_accordion_holder > h5.title-holder + div.accordion_content
 *  - Raw HTML FAQ: section.faq-container > div.faq-item > details > summary + .faq-answer
 *    (variant boxed-2)
 *  - Generic details/summary fallback
 */

function textHeading(document, text, tag = 'h4') {
  const h = document.createElement(tag);
  h.textContent = text.replace(/\s+/g, ' ').trim();
  return h;
}

function contentOf(container) {
  if (!container) return '';
  // unwrap WPBakery wrappers so the cell holds the real content elements
  const wrappers = container.querySelectorAll('.wpb_wrapper');
  const source = wrappers.length ? [...wrappers].filter((w) => !w.querySelector('.wpb_wrapper')) : [container];
  const nodes = [];
  source.forEach((w) => {
    [...w.childNodes].forEach((n) => {
      if (n.nodeType === 3 && !n.textContent.trim()) return;
      if (n.nodeType === 8) return;
      nodes.push(n);
    });
  });
  return nodes.length ? nodes : '';
}

function yextRow(document, q) {
  const qEl = q.querySelector('.question h1, .question h2, .question h3, .question h4, .question h5, .question h6')
    || q.querySelector('.question');
  const title = qEl ? textHeading(document, qEl.textContent) : '';
  const answer = contentOf(q.querySelector('.question-answer'));
  return [title, answer];
}

// blocks created from a Yext question container (per document run)
const YEXT_BLOCKS = new WeakSet();
// last block created from raw-code .accordion-item questions
const ITEM_BLOCKS = { last: null };
const DETAILS_BLOCKS = new WeakSet();

export default function parse(element, { document }) {
  if (!element.parentElement) return;

  const cells = [];
  let name = 'accordion-faq';

  if (element.matches('.yext-question-container')) {
    // Yext emits one container per question, each matched separately. The first one
    // creates the block; following consecutive siblings append their row to it.
    const row = yextRow(document, element);
    const prev = element.previousElementSibling;
    if (prev && YEXT_BLOCKS.has(prev)) {
      const tmp = WebImporter.Blocks.createBlock(document, { name, cells: [row] });
      const rows = tmp.querySelectorAll('tr');
      const body = prev.querySelector('tbody') || prev;
      body.append(rows[rows.length - 1]);
      element.remove();
      return;
    }
    const block = WebImporter.Blocks.createBlock(document, { name, cells: [row] });
    YEXT_BLOCKS.add(block);
    element.replaceWith(block);
    return;
  }
  // Raw-code <details> FAQ (/manage-your-care/ #faq-section: h3 group headings + div.faq-item >
  // details > summary + .faq-answer), one catalog instance per question: consecutive questions
  // form one block; a group heading between them (default content) starts the next block.
  if (element.matches('.faq-item') || (element.matches('details') && element.querySelector(':scope > summary'))) {
    const det = element.matches('details') ? element : element.querySelector('details');
    const sum = det && det.querySelector(':scope > summary');
    if (sum) {
      const answer = det.querySelector('.faq-answer') || (() => {
        const d = document.createElement('div');
        [...det.childNodes].filter((n) => n !== sum).forEach((n) => d.append(n));
        return d;
      })();
      const row = [textHeading(document, sum.textContent), contentOf(answer)];
      // same look as a whole .faq-item list (boxed-2, see the details branch below)
      name = 'accordion-faq (boxed-2)';
      const prev = element.previousElementSibling;
      if (prev && DETAILS_BLOCKS.has(prev)) {
        const tmp = WebImporter.Blocks.createBlock(document, { name, cells: [row] });
        const rows = tmp.querySelectorAll('tr');
        const body = prev.querySelector('tbody') || prev;
        body.append(rows[rows.length - 1]);
        element.remove();
        return;
      }
      const block = WebImporter.Blocks.createBlock(document, { name, cells: [row] });
      DETAILS_BLOCKS.add(block);
      element.replaceWith(block);
      return;
    }
  }
  // Qode accordion (div.qode-accordion-holder: h4.qode-title-holder .qode-tab-title-inner +
  // div.qode-accordion-content > .qode-accordion-content-inner), claimed as its whole WPBakery row:
  // only the holder becomes the block (boxed), the row's heading/text stay default content.
  const qodeHolders = element.matches('.qode-accordion-holder') ? [element] : [...element.querySelectorAll('.qode-accordion-holder')];
  if (qodeHolders.length) {
    // WPBakery emits one holder per question: all holders of the claimed element form one block
    // at the first holder's place
    const rows = qodeHolders.flatMap((holder) => [...holder.querySelectorAll(':scope > .qode-title-holder')].map((h) => {
      const t = h.querySelector('.qode-tab-title-inner') || h.querySelector('.qode-tab-title') || h;
      let content = h.nextElementSibling;
      if (content && !content.matches('.qode-accordion-content')) content = null;
      const inner = content && (content.querySelector('.qode-accordion-content-inner') || content);
      return [textHeading(document, t.textContent), contentOf(inner)];
    }));
    if (rows.length) {
      qodeHolders[0].replaceWith(WebImporter.Blocks.createBlock(document, { name: 'accordion-faq (boxed)', cells: rows }));
      qodeHolders.slice(1).forEach((h) => h.remove());
    }
    return;
  }
  // Raw-code accordion items (div.accordion-item > .heading-section .section-title + .body-section),
  // one catalog instance per question: group consecutive questions in the same WPBakery row.
  const item = element.matches('.accordion-item') ? element : element.querySelector('.accordion-item');
  if (item && !element.querySelector('.q_accordion_holder, .yext-question-container')) {
    const rows = [...(element.matches('.accordion-item') ? [element] : element.querySelectorAll('.accordion-item'))]
      .map((it) => {
        const t = it.querySelector('.section-title') || it.querySelector('.heading-section');
        return [t ? textHeading(document, t.textContent) : '', contentOf(it.querySelector('.body-section'))];
      });
    const scope = element.closest('.vc_row') || element.parentElement;
    const last = ITEM_BLOCKS.last;
    if (last && last.isConnected && scope && scope.contains(last)) {
      const tmp = WebImporter.Blocks.createBlock(document, { name, cells: rows });
      const body = last.querySelector('tbody') || last;
      [...tmp.querySelectorAll('tr')].slice(1).forEach((tr) => body.append(tr));
      element.remove();
      return;
    }
    const block = WebImporter.Blocks.createBlock(document, { name, cells: rows });
    ITEM_BLOCKS.last = block;
    element.replaceWith(block);
    return;
  }
  if (element.matches('ul.FAQ-list') || element.querySelector('ul.FAQ-list')) {
    // Yext Pages location FAQ: li.FAQ-listItem > button .FAQ-questionText + .FAQ-answerText
    // (answer paragraphs plus an optional .FAQ-ctaWrapper button link)
    name = 'accordion-faq (divided)';
    const list = element.matches('ul.FAQ-list') ? element : element.querySelector('ul.FAQ-list');
    [...list.querySelectorAll(':scope > li')].forEach((li) => {
      const q = li.querySelector('.FAQ-questionText') || li.querySelector('.FAQ-question');
      const answer = li.querySelector('.FAQ-answerText');
      if (answer) {
        answer.querySelectorAll('.sr-only').forEach((s) => s.remove());
        answer.querySelectorAll('.FAQ-ctaWrapper').forEach((w) => {
          const p = document.createElement('p');
          w.querySelectorAll('a[href]').forEach((a) => {
            const strong = document.createElement('strong');
            const link = document.createElement('a');
            link.href = a.getAttribute('href');
            link.textContent = a.textContent.replace(/\s+/g, ' ').trim();
            strong.append(link);
            p.append(strong);
          });
          w.replaceWith(p);
        });
      }
      if (q) cells.push([textHeading(document, q.textContent), contentOf(answer)]);
    });
  } else if (element.querySelector('.yext-question-container')) {
    [...element.querySelectorAll('.yext-question-container')].forEach((q) => cells.push(yextRow(document, q)));
  } else if (element.matches('.q_accordion_holder') || element.querySelector('.q_accordion_holder')) {
    const holder = element.matches('.q_accordion_holder') ? element : element.querySelector('.q_accordion_holder');
    [...holder.querySelectorAll(':scope > .title-holder')].forEach((h) => {
      const t = h.querySelector('.tab-title') || h;
      let content = h.nextElementSibling;
      if (content && !content.matches('.accordion_content')) content = null;
      const inner = content && (content.querySelector('.accordion_content_inner') || content);
      cells.push([textHeading(document, t.textContent), contentOf(inner)]);
    });
  } else {
    const items = element.querySelectorAll('.faq-item');
    if (items.length) name = 'accordion-faq (boxed-2)';
    const detailsList = items.length
      ? [...items].map((i) => i.querySelector('details')).filter(Boolean)
      : [...element.querySelectorAll('details')];
    detailsList.forEach((d) => {
      const summary = d.querySelector('summary');
      const answer = d.querySelector('.faq-answer')
        || (() => {
          const div = document.createElement('div');
          [...d.childNodes].forEach((n) => { if (n !== summary) div.append(n.cloneNode(true)); });
          return div;
        })();
      cells.push([summary ? textHeading(document, summary.textContent) : '', contentOf(answer)]);
    });
  }

  if (!cells.length) return;
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
