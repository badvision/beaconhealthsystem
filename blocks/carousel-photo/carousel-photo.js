import { createOptimizedPicture } from '../../scripts/aem.js';

let instanceCount = 0;

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ media: '(min-width: 600px)', width: '1600' }, { width: '750' }]));
  });
}

/**
 * Builds a slide from a row: [image] | [caption]. Either cell may be missing;
 * a row with a single mixed cell keeps the picture as media and the rest as caption.
 */
function buildSlide(row, idx, total, id) {
  const slide = document.createElement('li');
  slide.className = 'carousel-photo-slide';
  slide.id = `carousel-photo-${id}-slide-${idx}`;
  slide.setAttribute('role', 'group');
  slide.setAttribute('aria-roledescription', 'slide');
  slide.setAttribute('aria-label', `${idx + 1} of ${total}`);

  const media = document.createElement('div');
  media.className = 'carousel-photo-slide-media';
  const caption = document.createElement('div');
  caption.className = 'carousel-photo-slide-caption';

  [...row.children].forEach((cell) => {
    const pic = cell.querySelector('picture');
    if (pic && !media.childElementCount) {
      media.append(pic);
      // drop the now-empty paragraph wrapper
      cell.querySelectorAll('p').forEach((p) => { if (!p.innerHTML.trim()) p.remove(); });
    }
    if (cell.textContent.trim() || cell.querySelector('picture, a')) caption.append(...cell.childNodes);
  });

  if (media.childElementCount) slide.append(media);
  if (caption.textContent.trim()) slide.append(caption);
  return slide;
}

/**
 * Photo carousel: one slide per row, previous/next buttons, slide dots,
 * keyboard arrows and scroll-snap. No autoplay.
 * Options: alt (dot navigation only, no arrows).
 * @param {Element} block Block element
 */
export default function decorate(block) {
  instanceCount += 1;
  const id = instanceCount;
  const rows = [...block.children].filter((r) => r.textContent.trim() || r.querySelector('picture'));
  const isAlt = block.classList.contains('alt');

  block.setAttribute('role', 'region');
  block.setAttribute('aria-roledescription', 'carousel');
  if (!block.getAttribute('aria-label')) block.setAttribute('aria-label', 'Photo gallery');

  const viewport = document.createElement('div');
  viewport.className = 'carousel-photo-viewport';
  const track = document.createElement('ul');
  track.className = 'carousel-photo-slides';
  track.id = `carousel-photo-${id}-slides`;
  track.setAttribute('aria-live', 'polite');
  rows.forEach((row, idx) => track.append(buildSlide(row, idx, rows.length, id)));
  viewport.append(track);
  optimizeImages(track);

  const slides = [...track.children];
  block.replaceChildren(viewport);
  if (slides.length < 2) {
    block.classList.add('carousel-photo-single');
    return;
  }

  let current = 0;
  const dots = document.createElement('ol');
  dots.className = 'carousel-photo-dots';

  const setActive = (index) => {
    current = index;
    slides.forEach((s, i) => {
      const active = i === index;
      s.toggleAttribute('inert', !active);
      s.setAttribute('aria-hidden', `${!active}`);
      s.classList.toggle('is-active', active);
    });
    [...dots.querySelectorAll('button')].forEach((b, i) => {
      if (i === index) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    });
  };

  const goTo = (index) => {
    const target = (index + slides.length) % slides.length;
    track.scrollTo({ left: slides[target].offsetLeft, behavior: 'smooth' });
    setActive(target);
  };

  slides.forEach((s, i) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-label', `Show slide ${i + 1} of ${slides.length}`);
    btn.setAttribute('aria-controls', s.id);
    btn.addEventListener('click', () => goTo(i));
    li.append(btn);
    dots.append(li);
  });

  const nav = document.createElement('nav');
  nav.className = 'carousel-photo-controls';
  nav.setAttribute('aria-label', 'Carousel controls');

  if (!isAlt) {
    const prev = document.createElement('button');
    prev.type = 'button';
    prev.className = 'carousel-photo-prev';
    prev.setAttribute('aria-label', 'Previous slide');
    prev.setAttribute('aria-controls', track.id);
    prev.addEventListener('click', () => goTo(current - 1));
    const next = document.createElement('button');
    next.type = 'button';
    next.className = 'carousel-photo-next';
    next.setAttribute('aria-label', 'Next slide');
    next.setAttribute('aria-controls', track.id);
    next.addEventListener('click', () => goTo(current + 1));
    viewport.append(prev, next);
  }
  nav.append(dots);
  block.append(nav);

  block.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(current - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(current + 1); }
  });

  // keep state in sync with touch/trackpad scrolling
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) setActive(slides.indexOf(entry.target));
    });
  }, { root: track, threshold: 0.6 });
  slides.forEach((s) => observer.observe(s));

  setActive(0);
}
