/* eslint-disable */
/* global WebImporter */

/**
 * Beacon button links: the boilerplate's decorateButtons only buttonizes links authored with
 * formatting, so wrap the source's button-styled links in <strong> (primary) or <em> (secondary).
 * Runs in beforeTransform, before parsers, so block cells carry the formatting. Wrapping an <a>
 * in <strong> keeps element sibling counts, so catalog :nth-child selectors are unaffected.
 */
const PRIMARY = 'a.button, a.qbutton, a.orangeInputBtn, a.orgInputBtn, a.donateInputBtn, a.proInspireBtn, a.bluInspireBtn, a.PNKbtn, a.cta-footer, a.provider-card-button, a.Button--primary';
const SECONDARY_CLASSES = ['button-white'];

// eslint-disable-next-line no-unused-vars
export default function transform(hookName, element, payload) {
  if (hookName !== 'beforeTransform') return;
  const doc = element.ownerDocument || element;
  const root = doc.body || element;
  root.querySelectorAll(PRIMARY).forEach((a) => {
    if (a.closest('strong, em, header, footer, nav')) return;
    // right-sidebar 'View All ... Providers' card: its Beacon star icon is decorative
    if (a.matches('.provider-card-button') && a.textContent.trim()) a.querySelectorAll('img').forEach((i) => i.remove());
    if (a.querySelector('img') || !a.textContent.trim()) return;
    const secondary = SECONDARY_CLASSES.some((c) => a.classList.contains(c));
    const wrap = doc.createElement(secondary ? 'em' : 'strong');
    a.replaceWith(wrap);
    wrap.append(a);
    // a bare button link in a div (e.g. two links in a raw-HTML .flex row) gets its own paragraph,
    // since decorateButtons only buttonizes a link that is alone in its paragraph
    const parent = wrap.parentElement;
    if (parent && !/^(P|LI|TD|TH|H[1-6])$/.test(parent.tagName)) {
      const para = doc.createElement('p');
      wrap.replaceWith(para);
      para.append(wrap);
    }
  });
  // a paragraph holding only several wrapped button links (home careers row: Apply Now + Learn
  // about our Great Workplace) is split into one paragraph per button
  root.querySelectorAll('p').forEach((p) => {
    if (p.closest('header, footer, nav')) return;
    const kids = [...p.children];
    if (kids.length < 2 || !kids.every((k) => /^(STRONG|EM)$/.test(k.tagName) && k.children.length === 1 && k.firstElementChild.tagName === 'A')) return;
    const loose = [...p.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (loose) return;
    kids.forEach((k) => {
      const para = doc.createElement('p');
      para.append(k);
      p.before(para);
    });
    p.remove();
  });
}
