/* eslint-disable */
/* global WebImporter */

/**
 * Beacon Health System news post transformer (WordPress single posts: article.post with
 * h1.entry_title). Does nothing on other pages.
 *
 * beforeTransform (preprocess, while the Yoast JSON-LD <script> still exists): reads the post's
 * facts once into params.beaconPost: title, publication date, byline, featured image,
 * description, categories (Yoast articleSection, else the article's category-* classes) and tags
 * (.single_tags links, else Yoast keywords).
 *
 * afterTransform: WordPress oEmbed cards (iframe.wp-embedded-content, a hidden blockquote holds
 * the link) become a plain link paragraph; WPBakery text separators become h3 headings; tag links
 * point at the news listing filtered by tag (`/news?tag=<slug>`; tag archives are not migrated;
 * news-filter/article-list read ?tag=).
 *
 * afterMetadata (after WebImporter.rules.createMetadata): the page metadata block is rebuilt with
 * the columns the query index needs: Title (post title), Description, Image (featured image when
 * present), Date (ISO yyyy-mm-dd), Author (when shown), Category, Tags, Template.
 */

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const SKIP_CATEGORIES = ['uncategorized'];

function clean(t) {
  return (t || '').replace(/[\s ]+/g, ' ').trim();
}

const pad = (n) => String(n).padStart(2, '0');

/** "Published Aug 18, 2014" / "August 18, 2014" -> "2014-08-18" (no timezone shift). */
function isoFromText(text) {
  const m = clean(text).replace(/^published\s*:?\s*/i, '').match(/^([a-z]{3})[a-z]*\.?\s+(\d{1,2}),?\s+(\d{4})/i);
  if (!m) return '';
  const month = MONTHS.indexOf(m[1].toLowerCase());
  if (month < 0) return '';
  return `${m[3]}-${pad(month + 1)}-${pad(m[2])}`;
}

function isoFromUrl(url) {
  const m = (url || '').match(/\/news\/(\d{4})\/(\d{2})\/(\d{2})\//);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : '';
}

function meta(document, name) {
  const el = document.querySelector(`meta[name="${name}"], meta[property="${name}"]`);
  return el ? clean(el.getAttribute('content')) : '';
}

function absolute(src, base) {
  if (!src) return '';
  try {
    return new URL(src, base || 'https://www.beaconhealthsystem.org/').href;
  } catch (e) {
    return src;
  }
}

function imageSrc(img) {
  if (!img) return '';
  const attr = (n) => {
    const v = img.getAttribute(n);
    return v && !/^data:/.test(v) ? v.trim() : '';
  };
  return attr('src') || attr('data-src') || attr('data-lazy-src');
}

/** The Yoast schema Article node (articleSection, keywords). */
function yoastArticle(document) {
  const scripts = [...document.querySelectorAll('script[type="application/ld+json"]')];
  for (let i = 0; i < scripts.length; i += 1) {
    try {
      const data = JSON.parse(scripts[i].textContent);
      const graph = Array.isArray(data['@graph']) ? data['@graph'] : [data];
      const node = graph.find((n) => n && [].concat(n['@type'] || []).some((t) => /Article/.test(t)));
      if (node) return node;
    } catch (e) {
      // ignore malformed JSON-LD
    }
  }
  return null;
}

function splitList(value) {
  return [].concat(value || []).flatMap((v) => String(v).split(',')).map(clean).filter(Boolean);
}

function unique(list) {
  const seen = new Set();
  return list.filter((v) => {
    const k = v.toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

function humanize(slug) {
  return slug.split('-').map((w) => (/^(i|ii|iii|iv)$/i.test(w) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1))).join(' ');
}

function firstParagraph(article) {
  const p = [...article.querySelectorAll('.post_text_inner p, .post_text p')]
    .map((n) => clean(n.textContent)).find((t) => t.length > 40);
  if (!p) return '';
  if (p.length <= 160) return p;
  const cut = p.slice(0, 157);
  return `${cut.slice(0, cut.lastIndexOf(' ') > 100 ? cut.lastIndexOf(' ') : 157)}...`;
}

function collect(document, url) {
  // single posts only: a post listing (/news-archive/ masonry blog_holder) also holds article.post
  // teasers with .entry_title, which must not turn the listing page into a post
  const article = [...document.querySelectorAll('article.post')]
    .find((a) => !a.closest('.blog_holder') || a.closest('.blog_single'));
  const title = article && article.querySelector('.entry_title, .entry-title');
  if (!title) return null;
  const info = article.querySelector('.post_info, .post-info');
  const dateText = clean(info && (info.querySelector('.entry_date.published, .entry_date, .date') || {}).textContent);
  const published = meta(document, 'article:published_time');
  const date = isoFromText(dateText) || isoFromUrl(url) || (published.match(/^\d{4}-\d{2}-\d{2}/) || [''])[0];
  const authorEl = info && info.querySelector('.post_author_link, a[itemprop="author"], .post_author');
  const author = clean(authorEl && authorEl.textContent).replace(/^by\s+/i, '');

  const featured = imageSrc(article.querySelector('.post_image img'));
  const yoast = yoastArticle(document);
  let categories = splitList(yoast && yoast.articleSection);
  if (!categories.length) {
    categories = [...article.classList].filter((c) => /^category-/.test(c)).map((c) => humanize(c.slice(9)));
  }
  categories = unique(categories.filter((c) => !SKIP_CATEGORIES.includes(c.toLowerCase())));
  let tags = [...article.querySelectorAll('.single_tags a[rel~="tag"], .single-tags a[rel~="tag"], .tags_text a')]
    .map((a) => clean(a.textContent));
  if (!tags.length) tags = splitList(yoast && yoast.keywords);

  return {
    title: clean(title.textContent),
    date,
    author,
    image: absolute(featured, url),
    ogImage: absolute(meta(document, 'og:image'), url),
    description: meta(document, 'description') || meta(document, 'og:description') || firstParagraph(article),
    categories,
    tags: unique(tags),
  };
}

function afterTransform(main, document) {
  // WordPress oEmbed cards: drop the sandboxed iframe, keep the hidden fallback link
  main.querySelectorAll('iframe.wp-embedded-content').forEach((f) => {
    const p = f.parentElement;
    f.remove();
    if (p && p.tagName === 'P' && !clean(p.textContent) && !p.querySelector('img, iframe, video')) p.remove();
  });
  main.querySelectorAll('blockquote.wp-embedded-content').forEach((bq) => {
    const links = [...bq.querySelectorAll('a[href]')];
    if (!links.length) {
      bq.remove();
      return;
    }
    const p = document.createElement('p');
    links.forEach((a, i) => {
      const link = document.createElement('a');
      link.href = a.getAttribute('href');
      link.textContent = clean(a.textContent) || a.getAttribute('href');
      if (i) p.append(' ');
      p.append(link);
    });
    bq.replaceWith(p);
  });

  // WordPress alignleft / alignright images: the image goes to the start (left) or end (right) of
  // the text paragraph it wraps, which the site's news-post styles float. An aligned image alone
  // in its paragraph joins the next text paragraph. Captioned images (.wp-caption) stay as they are.
  main.querySelectorAll('img.alignleft, img.alignright').forEach((img) => {
    if (img.closest('.wp-caption, figure, table, li, .block, [class*="-block"]')) return;
    const link = img.parentElement && img.parentElement.tagName === 'A' && !clean(img.parentElement.textContent)
      ? img.parentElement : null;
    const node = link || img;
    const right = img.classList.contains('alignright');
    const p = node.parentElement && node.parentElement.tagName === 'P' ? node.parentElement : null;
    if (!p) return;
    const place = (target) => (right ? target.append(node) : target.prepend(node));
    if (clean(p.textContent)) {
      place(p);
      return;
    }
    const next = p.nextElementSibling;
    if (next && next.tagName === 'P' && clean(next.textContent) && !next.querySelector('img, iframe, video')
      && p.querySelectorAll('img').length === 1) {
      place(next);
      if (!clean(p.textContent) && !p.querySelector('img, iframe, video')) p.remove();
    }
  });

  // WPBakery text separator (coloured bar with a label) -> heading
  main.querySelectorAll('.vc_text_separator').forEach((sep) => {
    const text = clean(sep.textContent);
    if (!text) {
      sep.remove();
      return;
    }
    const h = document.createElement('h3');
    h.textContent = text;
    sep.replaceWith(h);
  });

  // tag links -> news listing filtered by tag (news-filter compares slugs, scripts/news.js)
  main.querySelectorAll('.single_tags a[href], .single-tags a[href], a[rel~="tag"][href]').forEach((a) => {
    const name = clean(a.textContent);
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (slug) a.setAttribute('href', `/news?tag=${slug}`);
  });
}

function findMetadataTable(main) {
  return [...main.querySelectorAll('table')].reverse().find((t) => {
    const first = t.querySelector('tr');
    return first && clean(first.textContent).toLowerCase() === 'metadata';
  });
}

function afterMetadata(main, document, post, templateName) {
  const base = WebImporter.Blocks.getMetadata(document) || {};
  const out = {};
  out.Title = post.title || base.Title;
  const description = post.description || base.Description;
  if (description) out.Description = description;
  const imageUrl = post.image || post.ogImage;
  if (imageUrl) {
    const img = document.createElement('img');
    img.src = imageUrl;
    img.alt = '';
    out.Image = img;
  } else if (base.Image) {
    out.Image = base.Image;
  }
  if (post.date) out.Date = post.date;
  if (post.author) out.Author = post.author;
  if (post.categories.length) out.Category = post.categories.join(', ');
  if (post.tags.length) out.Tags = post.tags.join(', ');
  if (templateName) out.Template = templateName;

  const block = WebImporter.Blocks.getMetadataBlock(document, out);
  const existing = findMetadataTable(main);
  if (existing) existing.replaceWith(block);
  else main.append(block);
}

export default function transform(hookName, element, payload) {
  const document = (payload && payload.document) || (element && element.ownerDocument);
  if (!document) return;
  const params = (payload && payload.params) || {};
  const url = params.originalURL || (payload && payload.url) || '';

  if (hookName === 'beforeTransform') {
    if (!params.beaconPost) {
      const post = collect(document, url);
      if (post) params.beaconPost = post;
    }
    return;
  }
  const post = params.beaconPost;
  if (!post) return;
  if (hookName === 'afterTransform') {
    afterTransform(element, document);
  } else if (hookName === 'afterMetadata') {
    const templateName = (payload.template && payload.template.name) || '';
    afterMetadata(element, document, post, templateName);
  }
}
