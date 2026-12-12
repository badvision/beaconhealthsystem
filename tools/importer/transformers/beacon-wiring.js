/* eslint-disable */
/* global WebImporter */

/**
 * beacon-wiring transformer (Wire Blocks Phase C, docs/wiring.md).
 *
 * afterTransform: the newsletter call to action (a paragraph holding only the link to the
 *   Salesforce Marketing Cloud signup page, outside block tables) becomes a newsletter-signup
 *   wiring slot.
 * afterMetadata (after the section breaks and the metadata block exist):
 *   - every wiring slot (tools/importer/wiring/slot.js) is removed; a section that only held
 *     the slot is dropped with its section metadata and one section break. The slot is
 *     recorded in `params.wiring` (page report `wiring`): its blocks + config, `at` (the
 *     new section goes after section `at` of the final document, -1 = before the first) and
 *     `style` (the style of the section the slot was in, for the new section);
 *   - a `[data-wiring-sidebar]` holder (the /news "Media Resources" sidebar) gives its
 *     section that style and is unwrapped;
 *   - the metadata block gets `Template` (the import template) and the `{meta:}` values the
 *     wiring rows read (Venue / Organizer / Series, `params.wiringMeta`) when it lacks them.
 */
import { SLOT_ATTR, SIDEBAR_ATTR, wiringSlot } from '../wiring/slot.js';

const NEWSLETTER = /cloud\.e\.beaconhealthsystem\.org\/newsletter-signup/i;
const FOLLOWING = 4; // Node.DOCUMENT_POSITION_FOLLOWING

function clean(t) {
  return (t || '').replace(/\s+/g, ' ').trim();
}

function tableName(table) {
  const first = table.querySelector('tr');
  return clean(first && first.textContent).toLowerCase();
}

function newsletterSlots(main, document) {
  [...main.querySelectorAll('a[href]')].forEach((a) => {
    if (!NEWSLETTER.test(a.getAttribute('href') || '') || a.closest('table')) return;
    const text = clean(a.textContent);
    let node = a;
    while (node.parentElement && /^(EM|STRONG|B|I|U|SPAN)$/.test(node.parentElement.tagName)
      && clean(node.parentElement.textContent) === text) node = node.parentElement;
    const p = node.parentElement;
    if (!p || p.tagName !== 'P' || clean(p.textContent) !== text) return;
    p.replaceWith(wiringSlot(document, [{ name: 'newsletter-signup', config: { fallbackLabel: text } }]));
  });
}

/** Section breaks around a node: the last <hr> before it and the first after it. */
function bounds(main, node) {
  let prev = null;
  let next = null;
  const hrs = [...main.querySelectorAll('hr')];
  for (let i = 0; i < hrs.length; i += 1) {
    // eslint-disable-next-line no-bitwise
    if (hrs[i].compareDocumentPosition(node) & FOLLOWING) prev = hrs[i];
    else { next = hrs[i]; break; }
  }
  return { prev, next };
}

function sectionRange(document, main, prev, next) {
  const r = document.createRange();
  if (prev) r.setStartAfter(prev); else r.setStart(main, 0);
  if (next) r.setEndBefore(next); else r.setEnd(main, main.childNodes.length);
  return r;
}

/** Does a fragment hold content besides section metadata, slots and empty wrappers? */
function hasContent(frag) {
  frag.querySelectorAll('table').forEach((t) => { if (tableName(t) === 'section metadata') t.remove(); });
  frag.querySelectorAll(`[${SLOT_ATTR}], [data-wiring-mark]`).forEach((n) => n.remove());
  return !!clean(frag.textContent) || !!frag.querySelector('img, picture, video, iframe, table');
}

function sectionMetadataIn(root) {
  return [...root.querySelectorAll('table')].find((t) => tableName(t) === 'section metadata') || null;
}

function styleOf(table) {
  if (!table) return '';
  const row = [...table.querySelectorAll('tr')]
    .find((tr) => tr.children.length > 1 && clean(tr.children[0].textContent).toLowerCase() === 'style');
  return row ? clean(row.children[1].textContent) : '';
}

function processSlots(main, document) {
  const entries = [];
  [...main.querySelectorAll(`[${SLOT_ATTR}]`)].forEach((slot, i) => {
    let data = null;
    try { data = JSON.parse(slot.getAttribute(SLOT_ATTR)); } catch (e) { /* bad slot */ }
    const { prev, next } = bounds(main, slot);
    const range = sectionRange(document, main, prev, next);
    const style = styleOf(sectionMetadataIn(range.cloneContents()));
    const others = range.cloneContents().querySelectorAll(`[${SLOT_ATTR}]`).length > 1;
    const before = document.createRange();
    before.setStart(range.startContainer, range.startOffset);
    before.setEndBefore(slot);
    const after = document.createRange();
    after.setStartAfter(slot);
    after.setEnd(range.endContainer, range.endOffset);
    const hasBefore = hasContent(before.cloneContents());
    let hasAfter = hasContent(after.cloneContents());
    // a news strip followed (in its own section) by just one link paragraph ("News and Media
    // Center" on the homepage): that link is the list's more link
    const list = data && (data.blocks || []).find((b) => b.name === 'article-list');
    if (list && !hasBefore && hasAfter) {
      const frag = after.cloneContents();
      hasContent(frag); // strips section metadata and slots from the copy
      const links = frag.querySelectorAll('a[href]');
      const paras = frag.querySelectorAll('p');
      if (links.length === 1 && paras.length === 1 && clean(paras[0].textContent) === clean(links[0].textContent)) {
        const live = [...main.querySelectorAll('p')].find((p) => after.intersectsNode(p) && p.querySelector('a[href]'));
        if (live) {
          list.config = { ...list.config, moreLink: links[0].getAttribute('href'), moreLabel: clean(links[0].textContent) };
          live.remove();
          hasAfter = false;
        }
      }
    }
    const mark = document.createElement('span');
    mark.setAttribute('data-wiring-mark', String(i));
    slot.replaceWith(mark);
    let side;
    if (!hasBefore && !hasAfter && !others) {
      // the section only held the slot: drop it (contents, its metadata, one break)
      sectionRange(document, main, prev, next).deleteContents();
      if (prev) {
        prev.replaceWith(mark);
        side = 'gap';
      } else {
        if (next) next.remove();
        main.prepend(mark);
        side = 'start';
      }
    } else {
      side = hasBefore ? 'after' : 'before';
    }
    entries.push({ mark, side, style, blocks: (data && data.blocks) || [] });
  });
  return entries.map(({ mark, side, style, blocks }) => {
    const k = bounds(main, mark).prev ? [...main.querySelectorAll('hr')]
      // eslint-disable-next-line no-bitwise
      .filter((hr) => hr.compareDocumentPosition(mark) & FOLLOWING).length : 0;
    let at = k;
    if (side === 'before') at = k - 1;
    if (side === 'start') at = -1;
    mark.remove();
    return { at, side, style, blocks };
  });
}

function processSidebars(main, document) {
  [...main.querySelectorAll(`[${SIDEBAR_ATTR}]`)].forEach((holder) => {
    const name = holder.getAttribute(SIDEBAR_ATTR);
    const { prev, next } = bounds(main, holder);
    const frag = sectionRange(document, main, prev, next).cloneContents();
    const existing = sectionMetadataIn(frag);
    if (existing) {
      // the live table: same position among the section's tables
      const live = [...main.querySelectorAll('table')].find((t) => tableName(t) === 'section metadata'
        && (!prev || prev.compareDocumentPosition(t) & FOLLOWING) // eslint-disable-line no-bitwise
        && (!next || t.compareDocumentPosition(next) & FOLLOWING)); // eslint-disable-line no-bitwise
      const row = live && [...live.querySelectorAll('tr')]
        .find((tr) => tr.children.length > 1 && clean(tr.children[0].textContent).toLowerCase() === 'style');
      if (row) row.children[1].textContent = `${clean(row.children[1].textContent)}, ${name}`;
    } else {
      const table = WebImporter.Blocks.createBlock(document, { name: 'Section Metadata', cells: { style: name } });
      holder.after(table);
    }
    holder.replaceWith(...holder.childNodes);
  });
}

function addMetadata(main, document, values) {
  const table = [...main.querySelectorAll('table')].reverse().find((t) => tableName(t) === 'metadata');
  if (!table) return;
  const keys = new Set([...table.querySelectorAll('tr')]
    .map((tr) => clean(tr.children[0] && tr.children[0].textContent).toLowerCase()));
  Object.entries(values).forEach(([k, v]) => {
    if (!v || keys.has(k.toLowerCase())) return;
    const tr = document.createElement('tr');
    [k, v].forEach((text) => {
      const td = document.createElement('td');
      td.textContent = text;
      tr.append(td);
    });
    (table.querySelector('tbody') || table).append(tr);
  });
}

export default function transform(hookName, element, payload) {
  const document = (payload && payload.document) || (element && element.ownerDocument);
  if (!document || !element) return;
  const params = (payload && payload.params) || {};
  if (hookName === 'afterTransform') {
    // only the page itself (fragments are finalized with afterTransform too)
    if (element === document.body) newsletterSlots(element, document);
    return;
  }
  if (hookName !== 'afterMetadata') return;
  params.wiring = processSlots(element, document);
  processSidebars(element, document);
  const templateName = (payload.template && payload.template.name) || '';
  addMetadata(element, document, { Template: templateName, ...(params.wiringMeta || {}) });
}
