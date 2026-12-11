/* eslint-disable */
var CustomImportScript = (() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // tools/importer/import-landing-page.js
  var import_landing_page_exports = {};
  __export(import_landing_page_exports, {
    default: () => import_landing_page_default
  });

  // tools/importer/parsers/alert-banner.js
  function isHidden(el) {
    const style = (el.getAttribute("style") || "").replace(/\s+/g, "").toLowerCase();
    return style.includes("display:none") || el.hidden;
  }
  function noticeCell(document, li) {
    const p = document.createElement("p");
    [...li.childNodes].forEach((n) => {
      if (n.nodeType === 8) return;
      p.append(n);
    });
    p.querySelectorAll("a").forEach((a) => {
      a.textContent = a.textContent.replace(/\s+/g, " ").trim();
    });
    return p;
  }
  function parse(element, { document }) {
    const cells = [];
    const items = [...element.querySelectorAll("#message-list > li, ul.header-notification-bar > li")];
    let visible = items.filter((li) => !isHidden(li) && li.textContent.trim());
    if (!visible.length) visible = items.filter((li) => li.textContent.trim());
    if (visible.length) {
      visible.forEach((li) => cells.push([noticeCell(document, li)]));
    } else {
      const left = element.querySelector(".left-section") || element;
      const link3 = left.querySelector("a[href]");
      if (link3) cells.push([link3]);
      else if (left.textContent.trim()) {
        const p = document.createElement("p");
        p.textContent = left.textContent.replace(/\s+/g, " ").trim();
        cells.push([p]);
      }
    }
    if (!cells.length) return;
    const block = WebImporter.Blocks.createBlock(document, { name: "alert-banner", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/breadcrumbs.js
  function parse2(element, { document }) {
    const p = document.createElement("p");
    const links = [...element.querySelectorAll("a[href]")];
    links.forEach((a, i) => {
      if (i > 0) p.append(document.createTextNode(" > "));
      const link3 = document.createElement("a");
      link3.href = a.getAttribute("href");
      link3.textContent = a.textContent.replace(/\s+/g, " ").trim();
      p.append(link3);
    });
    const current = element.querySelector('.breadcrumb_last, [aria-current="page"]');
    if (current && current.textContent.trim()) {
      if (links.length) p.append(document.createTextNode(" > "));
      p.append(document.createTextNode(current.textContent.replace(/\s+/g, " ").trim()));
    }
    const cells = [];
    cells.push([p.childNodes.length ? p : ""]);
    const block = WebImporter.Blocks.createBlock(document, { name: "breadcrumbs", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/hero-banner.js
  var TEXT_SEL = "h1, h2, h3, h4, h5, h6, p, ul, ol, blockquote";
  function clean(t) {
    return (t || "").replace(/\s+/g, " ").trim();
  }
  function bgUrl(el) {
    const style = el.getAttribute && el.getAttribute("style");
    if (!style) return "";
    const m = style.match(/background(?:-image)?\s*:[^;]*url\(\s*(?:&quot;|["'])?([^"')&]+)(?:&quot;|["'])?\s*\)/i);
    return m ? m[1] : "";
  }
  function makeImg(document, src, alt) {
    const img2 = document.createElement("img");
    img2.src = src;
    img2.alt = alt || "";
    return img2;
  }
  function parse3(element, { document }) {
    let bgSrc = bgUrl(element);
    if (!bgSrc) {
      const withBg = [...element.querySelectorAll('[style*="background"]')].find((e) => bgUrl(e));
      if (withBg) bgSrc = bgUrl(withBg);
    }
    let background = bgSrc ? makeImg(document, bgSrc, "") : null;
    let bgImgEl = null;
    if (!background) {
      bgImgEl = element.querySelector("img[src]");
      if (bgImgEl) background = makeImg(document, bgImgEl.getAttribute("src"), bgImgEl.getAttribute("alt"));
    }
    if (!background) {
      const video = element.querySelector("video[src], video source[src]");
      if (video) {
        const a = document.createElement("a");
        a.href = video.getAttribute("src");
        a.textContent = a.href;
        background = a;
      }
    }
    const content2 = [];
    const walk = (node) => {
      [...node.children].forEach((el) => {
        if (["SCRIPT", "STYLE", "NOSCRIPT", "VIDEO"].includes(el.tagName)) return;
        if (el.matches("img")) {
          if (el !== bgImgEl && el.getAttribute("src")) content2.push(makeImg(document, el.getAttribute("src"), el.getAttribute("alt")));
          return;
        }
        if (el.matches(TEXT_SEL)) {
          if (!clean(el.textContent)) {
            el.querySelectorAll("img[src]").forEach((i) => {
              if (i !== bgImgEl) content2.push(makeImg(document, i.getAttribute("src"), i.getAttribute("alt")));
            });
            return;
          }
          content2.push(el);
          return;
        }
        if (el.matches("a[href]") && clean(el.textContent)) {
          const p = document.createElement("p");
          const a = document.createElement("a");
          a.href = el.getAttribute("href");
          a.textContent = clean(el.textContent);
          p.append(a);
          content2.push(p);
          return;
        }
        if (["I", "EM", "SPAN", "B", "STRONG", "SMALL"].includes(el.tagName) && !el.querySelector(`${TEXT_SEL}, img, a, div`) && clean(el.textContent)) {
          const p = document.createElement("p");
          p.textContent = clean(el.textContent);
          content2.push(p);
          return;
        }
        if (el.tagName === "DIV" && !el.querySelector(`${TEXT_SEL}, img, a, div`) && clean(el.textContent)) {
          const p = document.createElement("p");
          p.textContent = clean(el.textContent);
          content2.push(p);
          return;
        }
        if (el.tagName === "DIV" && !el.querySelector(`${TEXT_SEL}, img, div`) && clean(el.textContent)) {
          const p = document.createElement("p");
          [...el.childNodes].forEach((n) => p.append(n));
          content2.push(p);
          return;
        }
        walk(el);
      });
    };
    walk(element);
    if (!background && !content2.length) return;
    const cells = [];
    cells.push([background || ""]);
    cells.push([content2.length ? content2 : ""]);
    const block = WebImporter.Blocks.createBlock(document, { name: "hero-banner", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-media.js
  var BLOCK_SEL = "h1, h2, h3, h4, h5, h6, p, ul, ol, blockquote, table";
  function clean2(t) {
    return (t || "").replace(/\s+/g, " ").trim();
  }
  function videoLink(document, el) {
    let src = el.getAttribute("src") || el.getAttribute("data-src") || "";
    if (!src) {
      const s = el.querySelector("source[src]");
      src = s ? s.getAttribute("src") : "";
    }
    if (!src) return null;
    if (src.startsWith("//")) src = `https:${src}`;
    try {
      const u = new URL(src);
      ["dnt", "app_id", "origin", "enablejsapi", "widgetid"].forEach((k) => u.searchParams.delete(k));
      src = u.href;
    } catch (e) {
    }
    const p = document.createElement("p");
    const a = document.createElement("a");
    a.href = src;
    a.textContent = src;
    p.append(a);
    return p;
  }
  function image(document, i) {
    const img2 = document.createElement("img");
    img2.src = i.getAttribute("src");
    img2.alt = i.getAttribute("alt") || "";
    return img2;
  }
  function columnContent(document, col) {
    const out = [];
    const taken = [];
    const walk = (node) => {
      [...node.children].forEach((el) => {
        if (["SCRIPT", "STYLE", "NOSCRIPT"].includes(el.tagName)) return;
        if (el.matches("iframe, video")) {
          const v = videoLink(document, el);
          if (v) out.push(v);
          return;
        }
        if (el.matches("img")) {
          if (el.getAttribute("src")) out.push(image(document, el));
          return;
        }
        if (el.matches("figcaption")) {
          if (clean2(el.textContent)) {
            const p = document.createElement("p");
            p.textContent = clean2(el.textContent);
            out.push(p);
          }
          return;
        }
        if (el.matches("h1, h2, h3, h4, h5, h6, p") && el.querySelector("blockquote, h1, h2, h3, h4, h5, h6, ul, ol, p")) {
          walk(el);
          return;
        }
        if (el.matches(BLOCK_SEL)) {
          if (!clean2(el.textContent)) {
            el.querySelectorAll("img[src]").forEach((i) => out.push(image(document, i)));
            return;
          }
          out.push(el);
          taken.push(el);
          return;
        }
        if (el.matches("a[href]")) {
          if (clean2(el.textContent)) {
            const p = document.createElement("p");
            const a = document.createElement("a");
            a.href = el.getAttribute("href");
            a.textContent = clean2(el.textContent);
            p.append(a);
            out.push(p);
          } else {
            walk(el);
          }
          return;
        }
        if (el.tagName === "DIV" && !el.querySelector(`${BLOCK_SEL}, img, iframe, video, a, div`) && clean2(el.textContent)) {
          const p = document.createElement("p");
          p.textContent = clean2(el.textContent);
          out.push(p);
          return;
        }
        walk(el);
      });
    };
    walk(col);
    return out;
  }
  function rowBackground(document, element) {
    const row2 = element.matches(".vc_row") ? element : element.closest(".vc_row");
    const cls = row2 && [...row2.classList].find((c) => /^vc_custom_\d+$/.test(c));
    if (!cls) return "";
    const css = [...document.querySelectorAll("style")].map((st) => st.textContent || "").join("\n");
    const rule = css.match(new RegExp(`\\.${cls}\\s*\\{([^}]*)\\}`));
    const bg = rule && rule[1].match(/(?:^|;)\s*background-color\s*:\s*([^;!]+)/);
    return bg ? bg[1].trim() : "";
  }
  function sidebarOption(cols) {
    if (cols.length !== 2) return "";
    const span = (c) => Number(((c.className || "").match(/vc_col-sm-(\d+)(?!\/)/) || [])[1] || 0);
    const [a, b] = cols.map(span);
    const asideIsMedia = cols[1].querySelector("img, iframe, video") && !cols[1].querySelector("h1, h2, h3, h4, h5, h6, p:not(:empty)");
    if (!asideIsMedia) return "";
    if (a === 8 && b === 4) return "sidebar";
    if (a === 10 && b === 2 || a === 9 && b === 3) return "sidebar-2";
    return "";
  }
  function parse4(element, { document }) {
    const all = [...element.querySelectorAll(".wpb_column")];
    const ownContent = (c) => {
      const clone = c.cloneNode(true);
      clone.querySelectorAll(".vc_row").forEach((r) => r.remove());
      return !!clean2(clone.textContent) || !!clone.querySelector("img, iframe, video");
    };
    const kept = all.filter((c) => c.querySelector(".wpb_column") && ownContent(c));
    const cols = all.filter((c) => (kept.includes(c) || !c.querySelector(".wpb_column")) && !kept.some((k) => k !== c && k.contains(c)));
    let row2 = cols.map((c) => columnContent(document, c)).filter((c) => c.length);
    if (!row2.length) {
      const all2 = columnContent(document, element);
      if (!all2.length) return;
      row2 = [all2];
    }
    let name = "columns-media";
    if (element.querySelector(".hero-box-outline")) name = "columns-media (sidebar-light)";
    else if (element.matches(".section-beacon-relief") || element.closest(".section-beacon-relief")) name = "columns-media (light)";
    else {
      const options = [];
      if (/^rgba?\(\s*141\s*,\s*198\s*,\s*64\b/.test(rowBackground(document, element))) options.push("yellow");
      const sidebar = sidebarOption(cols);
      if (sidebar) options.push(sidebar);
      if (options.length) name = `columns-media (${options.join(", ")})`;
    }
    const block = WebImporter.Blocks.createBlock(document, { name, cells: [row2] });
    element.replaceWith(block);
  }

  // tools/importer/parsers/embed-form.js
  var IGNORE_SCRIPT = /googletagmanager|google-analytics|gtag|facebook|doubleclick|hotjar|wp-content\/plugins|jquery/i;
  function clean3(t) {
    return (t || "").replace(/\s+/g, " ").trim();
  }
  function absolute(src, document) {
    if (!src) return "";
    if (src.startsWith("//")) return `https:${src}`;
    try {
      return new URL(src, document.location && document.location.href && !/^about:/.test(document.location.href) ? document.location.href : "https://www.beaconhealthsystem.org/").href;
    } catch (e) {
      return src;
    }
  }
  function formUrl(element, document) {
    const iframe = [...element.querySelectorAll("iframe[src], iframe[data-src]")].find((f) => !/googletagmanager|doubleclick/.test(f.getAttribute("src") || f.getAttribute("data-src")));
    if (iframe) return absolute(iframe.getAttribute("src") || iframe.getAttribute("data-src"), document);
    const script = [...element.querySelectorAll("script[src]")].find((s) => !IGNORE_SCRIPT.test(s.getAttribute("src")));
    if (script) return absolute(script.getAttribute("src"), document);
    const inline = [...element.querySelectorAll("script:not([src])")].map((s) => s.textContent || "").map((t) => (t.match(/https?:\/\/[^'"\s)]+/g) || []).find((u) => !IGNORE_SCRIPT.test(u))).find(Boolean);
    if (inline) return inline;
    const form = element.querySelector("form[action]");
    if (form && form.getAttribute("action") && form.getAttribute("action") !== "#") return absolute(form.getAttribute("action"), document);
    if (element.querySelector("#bbox-root")) return "https://bbox.blackbaudhosting.com/webforms/bbox-min.js";
    return "";
  }
  function parse5(element, { document }) {
    const formHost = element.querySelector("#bbox-root, form, iframe, .wpb_raw_js, .wpb_raw_html");
    const srcImg = [...element.querySelectorAll("img[src]")].find((i) => !(formHost && formHost.contains(i)));
    let picture = "";
    if (srcImg) {
      picture = document.createElement("img");
      picture.src = srcImg.getAttribute("src");
      picture.alt = srcImg.getAttribute("alt") || "";
    }
    const text = [];
    element.querySelectorAll("h1, h2, h3, h4, h5, h6, p, ul, ol").forEach((n) => {
      if (formHost && formHost.contains(n)) return;
      if (n.closest("form, #bbox-root")) return;
      if (text.some((x) => x.contains(n))) return;
      if (!clean3(n.textContent)) return;
      text.push(n);
    });
    let url = formUrl(element, document);
    const inlineCode = [...element.querySelectorAll("script:not([src])")].map((s) => s.textContent || "").join("\n");
    const bboxId = (inlineCode.match(/showForm\(\s*['"]([0-9a-f-]{20,})['"]/i) || [])[1] || element.querySelector("#partId") && element.querySelector("#partId").getAttribute("value");
    if (url && bboxId && /blackbaud/i.test(url) && !url.includes("#")) url = `${url}#form=${bboxId}`;
    if (url) {
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.href = url;
      a.textContent = url;
      p.append(a);
      text.push(p);
    }
    if (!picture && !text.length) return;
    const cells = [[picture, text]];
    const block = WebImporter.Blocks.createBlock(document, { name: "embed-form", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/article-list.js
  var POST_LIST = [
    ".inspiring-stories",
    ".latest_post_two_holder",
    ".latest_post_holder",
    ".qode-bct-posts-holder",
    ".blog_holder"
  ].join(", ");
  var POST_ITEM = [
    ".story",
    ".latest_post_two_holder li",
    ".latest_post_holder li",
    ".latest_post_holder .latest_post",
    ".qode-bct-post",
    ".blog_holder article"
  ].join(", ");
  function row(document, key, value) {
    return [key, value];
  }
  function heading(document, text, tag = "h2") {
    const h = document.createElement(tag);
    h.textContent = text.replace(/\s+/g, " ").trim();
    return h;
  }
  function postPaths(list) {
    const items = [...list.querySelectorAll(POST_ITEM)].filter((i) => !i.closest(".slick-cloned, .cloned"));
    const paths = /* @__PURE__ */ new Set();
    items.forEach((i) => {
      const a = i.querySelector('a[href*="/news/"], a[href]');
      if (a) paths.add(a.getAttribute("href"));
    });
    if (!paths.size) {
      [...list.querySelectorAll('a[href*="/news/"]')].filter((a) => !a.closest(".slick-cloned, .cloned")).forEach((a) => paths.add(a.getAttribute("href")));
    }
    return { items, paths: [...paths] };
  }
  function commonTaxonomy(items, prefix) {
    if (!items.length) return "";
    let shared = null;
    items.forEach((i) => {
      const el = i.matches(`[class*="${prefix}-"]`) ? i : i.querySelector(`[class*="${prefix}-"]`);
      const set = new Set(el ? [...el.classList].filter((c) => c.startsWith(`${prefix}-`)).map((c) => c.slice(prefix.length + 1)) : []);
      shared = shared === null ? set : new Set([...shared].filter((c) => set.has(c)));
    });
    const values = shared ? [...shared].filter((v) => v && v !== "uncategorized") : [];
    return values.length === 1 ? values[0] : "";
  }
  function pathPrefix(paths) {
    if (paths.length && paths.every((p) => /\/news\//.test(p))) return "/news/";
    return "/news/";
  }
  function introHeading(document, element, list) {
    const container = element.closest(".inspiring-stories-container, .qode-blog-carousel-titled");
    let h = null;
    if (container) {
      h = container.querySelector(":scope > h1, :scope > h2, :scope > h3, :scope > h4, .qode-bct-title, .qode-bct-title-holder h1, .qode-bct-title-holder h2, .qode-bct-title-holder h3, .qode-bct-title-holder h4");
    }
    if (!h) {
      const prev = (element === list ? element : list).previousElementSibling;
      if (prev && /^H[1-6]$/.test(prev.tagName)) h = prev;
    }
    if (!h || !h.textContent.trim()) return null;
    const out = heading(document, h.textContent, /^H[1-6]$/.test(h.tagName) ? h.tagName.toLowerCase() : "h2");
    if (!element.contains(h)) h.remove();
    return out;
  }
  function sidebarContent(document, element) {
    const col = element.querySelector(".vc_col-sm-2\\/5, .vc_col-sm-4, .vc_col-sm-3");
    if (!col) return null;
    const nodes = [];
    col.querySelectorAll("h1, h2, h3, h4, p, ul, ol, a.button").forEach((n) => {
      if (n.closest(".news-right-column-widget, .widget .post")) return;
      if (!n.textContent.trim()) return;
      if (nodes.some((x) => x.contains && x.contains(n))) return;
      if (/^H[1-6]$/.test(n.tagName)) {
        const wrap = n.closest(".wpb_content_element") || n.parentElement;
        const onlyHeading = wrap && wrap.textContent.trim() === n.textContent.trim();
        const next = wrap && wrap.nextElementSibling;
        if (onlyHeading && next && next.querySelector(".news-right-column-widget")) return;
      }
      nodes.push(n);
    });
    return nodes.length ? nodes : null;
  }
  function parse6(element, { document }) {
    let list = element.matches(POST_LIST) ? element : element.querySelector(POST_LIST);
    if (!list) {
      return;
    }
    const isLanding = !!element.querySelector(".latest_post_two_holder") && !!element.querySelector(".news-right-column-widget, .vc_col-sm-2\\/5");
    const name = isLanding ? "article-list (featured-sidebar)" : "article-list";
    const lists = element.matches(POST_LIST) ? [element] : [...element.querySelectorAll(POST_LIST)].filter((l, i, arr) => !arr.some((o) => o !== l && o.contains(l)));
    const allItems = [];
    const allPaths = [];
    lists.forEach((l) => {
      const { items, paths } = postPaths(l);
      allItems.push(...items);
      paths.forEach((p) => {
        if (!allPaths.includes(p)) allPaths.push(p);
      });
    });
    const cells = [];
    const intro = introHeading(document, element, list);
    if (intro) cells.push([intro]);
    cells.push(row(document, "Path", pathPrefix(allPaths)));
    const category = commonTaxonomy(allItems, "category");
    if (category) cells.push(row(document, "Category", category));
    const tag = commonTaxonomy(allItems, "tag");
    if (tag) cells.push(row(document, "Tag", tag));
    if (isLanding) {
      cells.push(row(document, "Page Size", "11"));
      cells.push(row(document, "Show Author", "yes"));
      const side = sidebarContent(document, element);
      if (side) cells.push([side]);
    } else {
      const count = allPaths.length || allItems.length;
      if (count) cells.push(row(document, "Page Size", String(count)));
      cells.push(row(document, "Pagination", "off"));
    }
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-teaser.js
  var MEDIA_SEL = "img, iframe, video";
  function clean4(t) {
    return (t || "").replace(/\s+/g, " ").trim();
  }
  function notCloned(el) {
    return !el.closest(".slick-cloned, .cloned");
  }
  function usableHref(a) {
    const href = a && a.getAttribute("href");
    return href && href !== "#" && !href.startsWith("javascript:") ? href : "";
  }
  function makeHeading(document, tag, text, href) {
    const h = document.createElement(tag);
    if (href) {
      const a = document.createElement("a");
      a.href = href;
      a.textContent = clean4(text);
      h.append(a);
    } else {
      h.textContent = clean4(text);
    }
    return h;
  }
  function makePara(document, text) {
    const p = document.createElement("p");
    p.textContent = clean4(text);
    return p;
  }
  function imageOf(document, unit) {
    const img2 = unit.querySelector("img");
    if (!img2 || !img2.getAttribute("src")) return "";
    const out = document.createElement("img");
    out.src = img2.getAttribute("src");
    out.alt = img2.getAttribute("alt") || "";
    return out;
  }
  function mediaOf(document, col) {
    const iframe = col.querySelector("iframe[src], video[src], video source[src]");
    if (iframe) {
      let src = iframe.getAttribute("src");
      if (src.startsWith("//")) src = `https:${src}`;
      const a = document.createElement("a");
      a.href = src;
      a.textContent = src;
      return a;
    }
    return imageOf(document, col);
  }
  function textOf(col) {
    const nodes = [];
    col.querySelectorAll("h1, h2, h3, h4, h5, h6, p, ul, ol, blockquote").forEach((n) => {
      if (nodes.some((x) => x.contains(n))) return;
      if (n.closest(".slick-cloned")) return;
      if (!clean4(n.textContent) && !n.querySelector("img")) return;
      if (n.tagName === "P" && n.querySelector("img") && !clean4(n.textContent)) return;
      nodes.push(n);
    });
    return nodes;
  }
  function relatedLinkRows(document, element) {
    return [...element.querySelectorAll("a.be-related-link")].map((a) => {
      const title = a.querySelector(".headline, h1, h2, h3, h4, h5, h6");
      const desc = a.querySelector(".desc, p");
      const body = [makeHeading(document, "h4", title ? title.textContent : a.textContent, usableHref(a))];
      if (desc && clean4(desc.textContent)) body.push(makePara(document, desc.textContent));
      return [imageOf(document, a), body];
    });
  }
  function mayoRows(document, element) {
    return [...element.querySelectorAll(".mayo-card")].filter(notCloned).map((card) => {
      const t = card.querySelector(".mayo-title") || card.querySelector(".mayo-heading");
      const a = card.querySelector(".mayo-title a[href]") || card.querySelector(".mayo-heading a[href]");
      const body = [makeHeading(document, "h3", t ? t.textContent : "", usableHref(a))];
      const abs = card.querySelector(".mayo-abstract");
      if (abs && clean4(abs.textContent)) body.push(makePara(document, abs.textContent));
      return [imageOf(document, card), body];
    });
  }
  function tileRows(document, units) {
    return units.map((unit) => {
      const h = unit.querySelector("h1, h2, h3, h4, h5, h6, .latest_post_title, .story-title");
      const a = h && h.querySelector("a[href]");
      const body = [];
      if (h) body.push(makeHeading(document, /^H[1-6]$/.test(h.tagName) ? h.tagName.toLowerCase() : "h3", h.textContent, usableHref(a)));
      unit.querySelectorAll("p, ul, ol, .excerpt, .desc").forEach((n) => {
        if (h && h.contains(n)) return;
        if (body.some((x) => x.contains && x.contains(n))) return;
        if (!clean4(n.textContent)) return;
        body.push(n.tagName === "UL" || n.tagName === "OL" || n.tagName === "P" ? n : makePara(document, n.textContent));
      });
      unit.querySelectorAll("a.button, a.qbutton").forEach((btn) => {
        if (!body.some((x) => x.contains && x.contains(btn))) body.push(btn);
      });
      return [imageOf(document, unit), body];
    });
  }
  function columnRows(document, element) {
    const cols = [...element.querySelectorAll(".wpb_column")].filter((c) => !c.querySelector(".wpb_column")).filter((c) => clean4(c.textContent) || c.querySelector(MEDIA_SEL));
    if (!cols.length) return [];
    const isMediaOnly = (c) => !clean4(c.textContent) && c.querySelector(MEDIA_SEL);
    if (cols.length === 2 && isMediaOnly(cols[0]) !== isMediaOnly(cols[1])) {
      const media = isMediaOnly(cols[0]) ? cols[0] : cols[1];
      const text = media === cols[0] ? cols[1] : cols[0];
      return [[mediaOf(document, media), textOf(text)]];
    }
    return cols.map((c) => {
      const media = c.querySelector(MEDIA_SEL) ? mediaOf(document, c) : "";
      return [media, textOf(c)];
    });
  }
  function parse7(element, { document }) {
    let cells = [];
    if (element.querySelector("a.be-related-link")) {
      cells = relatedLinkRows(document, element);
    } else if (element.querySelector(".mayo-card")) {
      cells = mayoRows(document, element);
    } else if (element.querySelector(".condition-ind-tile")) {
      cells = tileRows(document, [...element.querySelectorAll(".condition-ind-tile")].filter(notCloned));
    } else if (element.querySelector(".latest_post, .latest_post_two_holder li")) {
      const items = [...element.querySelectorAll("li")].filter((li) => li.querySelector(".latest_post, .latest_post_two_inner"));
      cells = tileRows(document, items.filter(notCloned));
    } else if (element.querySelector(".slick-slide")) {
      cells = tileRows(document, [...element.querySelectorAll(".slick-slide")].filter(notCloned));
    } else if (element.querySelector(".wpb_column")) {
      cells = columnRows(document, element);
    }
    if (!cells.length) {
      const media = element.querySelector(MEDIA_SEL) ? mediaOf(document, element) : "";
      const text = textOf(element);
      if (media || text.length) cells = [[media, text]];
    }
    cells = cells.filter((r) => r[0] || (Array.isArray(r[1]) ? r[1].length : r[1]));
    if (!cells.length) return;
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-teaser", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-provider.js
  function clean5(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }
  function para(document, ...nodes) {
    const p = document.createElement("p");
    nodes.forEach((n, i) => {
      if (i > 0 && typeof nodes[i - 1] !== "string" && typeof n !== "string") p.append(" ");
      p.append(n);
    });
    return p;
  }
  function link(document, href, text) {
    const a = document.createElement("a");
    a.href = href;
    a.textContent = clean5(text);
    return a;
  }
  function cardRow(document, card) {
    const srcImg = card.querySelector(".provider-photo img");
    let photo = "";
    if (srcImg && srcImg.getAttribute("src")) {
      const img2 = document.createElement("img");
      img2.src = srcImg.getAttribute("src");
      img2.alt = srcImg.getAttribute("alt") || "";
      photo = img2;
    }
    const body = [];
    const nameEl = card.querySelector(".provider-name");
    if (nameEl) {
      const h = document.createElement("h3");
      const a = nameEl.querySelector("a[href]");
      if (a) h.append(link(document, a.getAttribute("href"), a.textContent));
      else h.textContent = clean5(nameEl.textContent);
      body.push(h);
    }
    const services = [...card.querySelectorAll(".provider-service")].map((s) => clean5(s.textContent)).filter(Boolean);
    if (services.length) body.push(para(document, services.join(", ")));
    const practice = card.querySelector(".provider-location-practice");
    if (practice && clean5(practice.textContent)) {
      const strong = document.createElement("strong");
      strong.textContent = clean5(practice.textContent);
      body.push(para(document, strong));
    }
    const ratingNum = card.querySelector(".ratings-number");
    const ratingCount = card.querySelector(".ratings-count");
    if (ratingNum && clean5(ratingNum.textContent)) {
      const count = clean5(ratingCount ? ratingCount.textContent : "").replace(/[()]/g, "");
      body.push(para(document, count ? `${clean5(ratingNum.textContent)} (${count})` : clean5(ratingNum.textContent)));
    }
    card.querySelectorAll(".provider-accepting-new-patients, .provider-video-visit, .provider-telehealth").forEach((s) => {
      const t = clean5(s.textContent);
      if (t) body.push(para(document, t));
    });
    const address = card.querySelector(".location-address");
    if (address && clean5(address.textContent)) {
      const a = address.querySelector("a") || address;
      const p = document.createElement("p");
      [...a.childNodes].forEach((n) => {
        if (n.nodeType === 3) p.append(clean5(n.textContent) ? `${n.textContent.replace(/\s+/g, " ")}` : "");
        else if (n.tagName === "BR") p.append(document.createElement("br"));
        else p.append(clean5(n.textContent));
      });
      if (p.lastChild && p.lastChild.tagName === "BR") p.lastChild.remove();
      body.push(p);
    }
    const links = [];
    const dir = card.querySelector(".location-get-directions a[href]");
    if (dir) links.push(link(document, dir.getAttribute("href"), dir.textContent || "Get Directions"));
    const ins = card.querySelector(".insurances a[href]");
    if (ins) links.push(link(document, ins.getAttribute("href"), ins.textContent || "Insurance"));
    if (links.length) {
      const p = document.createElement("p");
      links.forEach((l, i) => {
        if (i > 0) p.append(" | ");
        p.append(l);
      });
      body.push(p);
    }
    const ctaSrc = card.querySelector(".provider-cta a[href]");
    const cta = ctaSrc ? link(document, ctaSrc.getAttribute("href"), ctaSrc.textContent) : "";
    return [photo, body, cta];
  }
  function parse8(element, { document }) {
    const cards = [...element.querySelectorAll(".yext-provider-card")].filter((c) => !c.classList.contains("slick-cloned") && !c.closest(".slick-cloned"));
    if (!cards.length) {
      return;
    }
    const cells = cards.map((card) => cardRow(document, card));
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-provider", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-feature.js
  var BLOCK_SEL2 = "h1, h2, h3, h4, h5, h6, p, ul, ol, blockquote, table";
  function clean6(t) {
    return (t || "").replace(/\s+/g, " ").trim();
  }
  function imgSrc(i) {
    return i.getAttribute("src") || i.getAttribute("data-src") || i.getAttribute("data-lazy-src") || "";
  }
  function image2(document, i) {
    const src = imgSrc(i);
    if (!src) return null;
    const img2 = document.createElement("img");
    img2.src = src;
    img2.alt = i.getAttribute("alt") || "";
    return img2;
  }
  function para2(document, text) {
    const p = document.createElement("p");
    p.textContent = text;
    return p;
  }
  function linkPara(document, a) {
    const p = document.createElement("p");
    const link3 = document.createElement("a");
    link3.href = a.getAttribute("href");
    link3.textContent = clean6(a.textContent);
    p.append(link3);
    return p;
  }
  function leaderContent(document, leader) {
    const out = [];
    const i = leader.querySelector("img");
    const img2 = i ? image2(document, i) : null;
    if (img2) out.push(img2);
    const nameEl = leader.querySelector(".full-name, .name");
    const titleEl = leader.querySelector(".title");
    if (!nameEl && !titleEl) {
      const info = leader.querySelector(".info") || leader;
      [...info.querySelectorAll("div, p, span")].filter((d) => !d.querySelector("div, p, span") && clean6(d.textContent)).forEach((d) => out.push(para2(document, clean6(d.textContent))));
      return out;
    }
    const name = nameEl ? clean6(nameEl.textContent) : "";
    const title = titleEl ? clean6(titleEl.textContent) : "";
    if (name) {
      const a = nameEl.querySelector("a[href]");
      out.push(a ? linkPara(document, a) : para2(document, name));
    }
    if (title) out.push(para2(document, title));
    return out;
  }
  function content(document, root) {
    const out = [];
    const walk = (node) => {
      [...node.children].forEach((el) => {
        if (["SCRIPT", "STYLE", "NOSCRIPT", "IFRAME", "VIDEO"].includes(el.tagName)) return;
        if (el.matches(".leader")) {
          out.push(...leaderContent(document, el));
          return;
        }
        if (el.matches("img")) {
          const img2 = image2(document, el);
          if (img2) out.push(img2);
          return;
        }
        if (el.matches("picture")) {
          const i = el.querySelector("img");
          const img2 = i ? image2(document, i) : null;
          if (img2) out.push(img2);
          return;
        }
        if (el.matches("hr")) return;
        if (el.matches(BLOCK_SEL2)) {
          if (!clean6(el.textContent)) {
            el.querySelectorAll("img").forEach((i) => {
              const img2 = image2(document, i);
              if (img2) out.push(img2);
            });
            return;
          }
          out.push(el);
          return;
        }
        if (el.matches("a[href]")) {
          if (clean6(el.textContent)) out.push(linkPara(document, el));
          else walk(el);
          return;
        }
        if (el.tagName === "DIV" && !el.querySelector(`${BLOCK_SEL2}, img, picture, a, div`) && clean6(el.textContent)) {
          out.push(para2(document, clean6(el.textContent)));
          return;
        }
        walk(el);
      });
    };
    walk(root);
    return out;
  }
  function parse9(element, { document }) {
    const team = !!element.querySelector(".executive-leaders, .leader");
    const cols = [...element.querySelectorAll(".wpb_column")].filter((c) => !c.querySelector(".wpb_column"));
    let row2 = cols.map((c) => content(document, c)).filter((c) => c.length);
    const outside = cols.length && [...element.querySelectorAll(".leader")].some((l) => !cols.some((c) => c.contains(l)));
    if (!row2.length || outside) {
      const all = content(document, element);
      if (!all.length) return;
      row2 = [all];
    }
    const name = team ? "columns-feature (alt-3)" : "columns-feature";
    const block = WebImporter.Blocks.createBlock(document, { name, cells: [row2] });
    element.replaceWith(block);
  }

  // tools/importer/parsers/accordion-faq.js
  function textHeading(document, text, tag = "h4") {
    const h = document.createElement(tag);
    h.textContent = text.replace(/\s+/g, " ").trim();
    return h;
  }
  function contentOf(container) {
    if (!container) return "";
    const wrappers = container.querySelectorAll(".wpb_wrapper");
    const source = wrappers.length ? [...wrappers].filter((w) => !w.querySelector(".wpb_wrapper")) : [container];
    const nodes = [];
    source.forEach((w) => {
      [...w.childNodes].forEach((n) => {
        if (n.nodeType === 3 && !n.textContent.trim()) return;
        if (n.nodeType === 8) return;
        nodes.push(n);
      });
    });
    return nodes.length ? nodes : "";
  }
  function yextRow(document, q) {
    const qEl = q.querySelector(".question h1, .question h2, .question h3, .question h4, .question h5, .question h6") || q.querySelector(".question");
    const title = qEl ? textHeading(document, qEl.textContent) : "";
    const answer = contentOf(q.querySelector(".question-answer"));
    return [title, answer];
  }
  var YEXT_BLOCKS = /* @__PURE__ */ new WeakSet();
  var ITEM_BLOCKS = { last: null };
  function parse10(element, { document }) {
    if (!element.parentElement) return;
    const cells = [];
    let name = "accordion-faq";
    if (element.matches(".yext-question-container")) {
      const row2 = yextRow(document, element);
      const prev = element.previousElementSibling;
      if (prev && YEXT_BLOCKS.has(prev)) {
        const tmp = WebImporter.Blocks.createBlock(document, { name, cells: [row2] });
        const rows = tmp.querySelectorAll("tr");
        const body = prev.querySelector("tbody") || prev;
        body.append(rows[rows.length - 1]);
        element.remove();
        return;
      }
      const block2 = WebImporter.Blocks.createBlock(document, { name, cells: [row2] });
      YEXT_BLOCKS.add(block2);
      element.replaceWith(block2);
      return;
    }
    const item = element.matches(".accordion-item") ? element : element.querySelector(".accordion-item");
    if (item && !element.querySelector(".q_accordion_holder, .yext-question-container")) {
      const rows = [...element.matches(".accordion-item") ? [element] : element.querySelectorAll(".accordion-item")].map((it) => {
        const t = it.querySelector(".section-title") || it.querySelector(".heading-section");
        return [t ? textHeading(document, t.textContent) : "", contentOf(it.querySelector(".body-section"))];
      });
      const scope = element.closest(".vc_row") || element.parentElement;
      const last = ITEM_BLOCKS.last;
      if (last && last.isConnected && scope && scope.contains(last)) {
        const tmp = WebImporter.Blocks.createBlock(document, { name, cells: rows });
        const body = last.querySelector("tbody") || last;
        [...tmp.querySelectorAll("tr")].slice(1).forEach((tr) => body.append(tr));
        element.remove();
        return;
      }
      const block2 = WebImporter.Blocks.createBlock(document, { name, cells: rows });
      ITEM_BLOCKS.last = block2;
      element.replaceWith(block2);
      return;
    }
    if (element.querySelector(".yext-question-container")) {
      [...element.querySelectorAll(".yext-question-container")].forEach((q) => cells.push(yextRow(document, q)));
    } else if (element.matches(".q_accordion_holder") || element.querySelector(".q_accordion_holder")) {
      const holder = element.matches(".q_accordion_holder") ? element : element.querySelector(".q_accordion_holder");
      [...holder.querySelectorAll(":scope > .title-holder")].forEach((h) => {
        const t = h.querySelector(".tab-title") || h;
        let content2 = h.nextElementSibling;
        if (content2 && !content2.matches(".accordion_content")) content2 = null;
        const inner = content2 && (content2.querySelector(".accordion_content_inner") || content2);
        cells.push([textHeading(document, t.textContent), contentOf(inner)]);
      });
    } else {
      const items = element.querySelectorAll(".faq-item");
      if (items.length) name = "accordion-faq (boxed-2)";
      const detailsList = items.length ? [...items].map((i) => i.querySelector("details")).filter(Boolean) : [...element.querySelectorAll("details")];
      detailsList.forEach((d) => {
        const summary = d.querySelector("summary");
        const answer = d.querySelector(".faq-answer") || (() => {
          const div = document.createElement("div");
          [...d.childNodes].forEach((n) => {
            if (n !== summary) div.append(n.cloneNode(true));
          });
          return div;
        })();
        cells.push([summary ? textHeading(document, summary.textContent) : "", contentOf(answer)]);
      });
    }
    if (!cells.length) return;
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/location-cards.js
  function clean7(t) {
    return (t || "").replace(/\s+/g, " ").trim();
  }
  function link2(document, href, text) {
    const a = document.createElement("a");
    a.href = href;
    a.textContent = clean7(text) || href;
    return a;
  }
  function para3(document, child) {
    const p = document.createElement("p");
    p.append(child);
    return p;
  }
  function cardRow2(document, card) {
    const srcImg = card.querySelector(".card-image img[src], img[src]");
    let image3 = "";
    if (srcImg) {
      image3 = document.createElement("img");
      image3.src = srcImg.getAttribute("src");
      image3.alt = srcImg.getAttribute("alt") || "";
    }
    const body = [];
    const title = card.querySelector(".location-title");
    if (title) {
      const h = document.createElement("h3");
      const a = title.querySelector("a[href]");
      if (a && a.getAttribute("href") !== "#") h.append(link2(document, a.getAttribute("href"), a.textContent));
      else h.textContent = clean7(title.textContent);
      body.push(h);
    }
    const street = card.querySelector(".location-subtitle-address");
    if (street && clean7(street.textContent)) {
      const h = document.createElement("h4");
      h.textContent = clean7(street.textContent);
      body.push(h);
    }
    const hours = card.querySelector(".location-hours");
    if (hours && clean7(hours.textContent)) {
      const p = document.createElement("p");
      p.textContent = clean7(hours.textContent);
      body.push(p);
    }
    const phone = card.querySelector(".location-phone a[href]");
    if (phone) body.push(para3(document, link2(document, phone.getAttribute("href"), phone.textContent)));
    const address = card.querySelector(".location-address");
    if (address && clean7(address.textContent)) {
      const src = address.querySelector("a") || address;
      const p = document.createElement("p");
      [...src.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          if (clean7(n.textContent)) p.append(n.textContent.replace(/\s+/g, " "));
        } else if (n.tagName === "BR") {
          p.append(document.createElement("br"));
        } else if (n.tagName !== "I") {
          p.append(clean7(n.textContent));
        }
      });
      body.push(p);
    }
    const cta = card.querySelector(".location-directions a[href]");
    if (cta && cta.getAttribute("href") !== "#") body.push(para3(document, link2(document, cta.getAttribute("href"), cta.textContent || "Learn More")));
    return [image3, body];
  }
  function parse11(element, { document }) {
    const cards = [...element.querySelectorAll(".card")].filter((c) => !c.classList.contains("slick-cloned") && !c.closest(".slick-cloned")).filter((c) => c.querySelector(".location-title, .card-body"));
    if (!cards.length) {
      element.querySelectorAll("iframe[src]").forEach((f) => {
        let src = f.getAttribute("src");
        if (src.startsWith("//")) src = `https:${src}`;
        f.replaceWith(para3(document, link2(document, src, src)));
      });
      return;
    }
    const cells = [
      ["API Key", ""],
      ["Experience Key", ""],
      ["Vertical Key", ""],
      ...cards.map((c) => cardRow2(document, c))
    ];
    const block = WebImporter.Blocks.createBlock(document, { name: "location-cards", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-callout.js
  function clean8(t) {
    return (t || "").replace(/\s+/g, " ").trim();
  }
  function img(document, src) {
    const out = document.createElement("img");
    out.src = src.getAttribute("src");
    out.alt = src.getAttribute("alt") || "";
    return out;
  }
  function cellFromColumn(document, col) {
    const media = [];
    const body = [];
    const blocks = col.querySelectorAll("h1, h2, h3, h4, h5, h6, p, ul, ol, blockquote, .vc_single_image-wrapper, .wpb_single_image");
    const seen = [];
    blocks.forEach((n) => {
      if (seen.some((x) => x.contains(n))) return;
      seen.push(n);
      const text = clean8(n.textContent);
      const imgs = [...n.querySelectorAll("img")].filter((i) => i.getAttribute("src"));
      if (!text && imgs.length) {
        imgs.forEach((i) => (body.length ? body : media).push(img(document, i)));
        return;
      }
      if (!text) return;
      body.push(n);
    });
    if (!media.length && !body.length) {
      col.querySelectorAll("img[src]").forEach((i) => media.push(img(document, i)));
    }
    return [...media, ...body];
  }
  function parse12(element, { document }) {
    const cols = [...element.querySelectorAll(".wpb_column")].filter((c) => !c.querySelector(".wpb_column")).filter((c) => clean8(c.textContent) || c.querySelector("img[src]"));
    const row2 = cols.map((c) => cellFromColumn(document, c)).filter((c) => c.length);
    if (!row2.length) return;
    const isRed = !!element.querySelector('.separator[style*="e75301" i]');
    const name = isRed ? "columns-callout (red)" : "columns-callout";
    const block = WebImporter.Blocks.createBlock(document, { name, cells: [row2] });
    element.replaceWith(block);
  }

  // tools/importer/transformers/beacon-buttons.js
  var PRIMARY = "a.button, a.qbutton, a.orangeInputBtn, a.orgInputBtn, a.donateInputBtn, a.proInspireBtn, a.bluInspireBtn, a.PNKbtn, a.cta-footer";
  var SECONDARY_CLASSES = ["button-white"];
  function transform(hookName, element, payload) {
    if (hookName !== "beforeTransform") return;
    const doc = element.ownerDocument || element;
    const root = doc.body || element;
    root.querySelectorAll(PRIMARY).forEach((a) => {
      if (a.closest("strong, em, header, footer, nav")) return;
      if (a.querySelector("img") || !a.textContent.trim()) return;
      const secondary = SECONDARY_CLASSES.some((c) => a.classList.contains(c));
      const wrap = doc.createElement(secondary ? "em" : "strong");
      a.replaceWith(wrap);
      wrap.append(a);
      const parent = wrap.parentElement;
      if (parent && !/^(P|LI|TD|TH|H[1-6])$/.test(parent.tagName)) {
        const para4 = doc.createElement("p");
        wrap.replaceWith(para4);
        para4.append(wrap);
      }
    });
  }

  // tools/importer/transformers/beacon-cleanup.js
  var ORIGIN = "https://www.beaconhealthsystem.org";
  var CATALOG_RULES = [
    {
      rule: 'body [class*="modal"]:not(nav *)',
      pages: [
        "/2018-annual-report",
        "/bariatric-surgery-services",
        "/beacon-food-relief-collaborative",
        "/beacon-urology-care",
        "/breast-cancer",
        "/complete-cancer-care",
        "/complete-heart-care",
        "/finess",
        "/heart-education-and-resources",
        "/heart-vascular-stroke-care",
        "/ian",
        "/infusion-therapy",
        "/laboratory-services",
        "/laurie",
        "/library",
        "/mammography",
        "/martin",
        "/neurological-care-team",
        "/neurological-care",
        "/neurology",
        "/news",
        "/nutritional-counseling",
        "/partner-of-notre-dame-athletics",
        "/ready-to-serve",
        "/rehabilitation-care-team",
        "/rehabilitation-services",
        "/safety-quality",
        "/services/family-medicine",
        "/services/medical/is-it-the-flu-a-cold-rsv-or-covid",
        "/spine-back-pain-treatments",
        "/stroke-education-and-resources-2",
        "/transforming-community-health",
        "/tree-of-love-mammogram-financial-assistance-program",
        "/vascular-care",
        "/womens-health"
      ].map((p) => `${ORIGIN}${p}`)
    },
    {
      rule: 'body [class*="popup"]:not(nav *)',
      pages: [
        "/complete-cancer-care",
        "/heart-vascular-stroke-care",
        "/neurological-care",
        "/rehabilitation-services"
      ].map((p) => `${ORIGIN}${p}`)
    }
  ];
  function normalizeUrl(u) {
    if (!u) return "";
    try {
      const url = new URL(u, ORIGIN);
      const path = url.pathname.replace(/\/+$/, "");
      return `${url.origin}${path}`;
    } catch (e) {
      return String(u).split(/[?#]/)[0].replace(/\/+$/, "");
    }
  }
  function pathOf(normalized) {
    try {
      return new URL(normalized).pathname.replace(/\/+$/, "");
    } catch (e) {
      return normalized;
    }
  }
  function currentPageUrl(payload, document) {
    var _a;
    const params = payload && payload.params || {};
    const candidates = [
      params.originalURL,
      payload && payload.originalURL,
      payload && payload.url,
      document && ((_a = document.querySelector('link[rel="canonical"]')) == null ? void 0 : _a.getAttribute("href")),
      document && document.location && document.location.href
    ];
    for (let i = 0; i < candidates.length; i += 1) {
      const c = candidates[i];
      if (c && !/^about:/.test(c)) return normalizeUrl(c);
    }
    return "";
  }
  function urlInList(pageUrl, list) {
    if (!pageUrl) return false;
    const norm = list.map(normalizeUrl);
    if (norm.includes(pageUrl)) return true;
    const p = pathOf(pageUrl);
    return norm.some((u) => pathOf(u) === p);
  }
  function findPageCleanup(pageCleanup, pageUrl) {
    if (!pageCleanup || !pageUrl) return null;
    const keys = Object.keys(pageCleanup);
    let key = keys.find((k) => normalizeUrl(k) === pageUrl);
    if (!key) {
      const p = pathOf(pageUrl);
      key = keys.find((k) => pathOf(normalizeUrl(k)) === p);
    }
    return key ? pageCleanup[key] : null;
  }
  function safeQueryAll(root, selector) {
    try {
      return Array.from(root.querySelectorAll(selector));
    } catch (e) {
      return [];
    }
  }
  function protectedRoots(document, template) {
    const roots = safeQueryAll(document, "main");
    const sections = template && template.sections || [];
    sections.forEach((s) => {
      const sels = Array.isArray(s.selector) ? s.selector : [s.selector];
      sels.filter(Boolean).forEach((sel) => {
        const el = safeQueryAll(document, sel)[0];
        if (el) roots.push(el);
      });
    });
    return roots;
  }
  function beforeCleanup(document, payload) {
    const template = payload && payload.template || {};
    const pageUrl = currentPageUrl(payload, document);
    const selectors = findPageCleanup(template.pageCleanup, pageUrl) || [];
    selectors.forEach((sel) => {
      const matches = safeQueryAll(document, sel);
      if (matches.length === 1) matches[0].remove();
    });
    const roots = protectedRoots(document, template);
    CATALOG_RULES.forEach(({ rule, pages }) => {
      if (urlInList(pageUrl, pages)) return;
      safeQueryAll(document, rule).forEach((el) => {
        if (!el.isConnected) return;
        const insideContent = roots.some((r) => r === el || r.contains(el));
        const wrapsContent = roots.some((r) => el.contains(r));
        if (insideContent || wrapsContent) return;
        el.remove();
      });
    });
  }
  function afterCleanup(document) {
    WebImporter.DOMUtils.remove(document, [
      // site header / nav / mobile menu (migrated as fragment)
      "header:not(.tribe-events-header)",
      ".header-upper",
      "nav.header-lower",
      "#header-menu",
      ".header-menu-container",
      // footer (migrated as fragment)
      "footer.beacon-footer",
      "footer",
      ".sticky-mobile-footer",
      // Yext search overlay chrome
      ".yext-search-bar",
      "#yext-search-form",
      "#yext-search-form-mobile",
      ".yxt-Answers-component",
      // skip links / a11y live regions
      "a.skip-link",
      'a[href="#content"].screen-reader-text',
      ".a11y-speak-intro-text",
      ".a11y-speak-region",
      // cookie / consent
      "#onetrust-consent-sdk",
      "#onetrust-banner-sdk",
      '[id*="cookie-notice"]',
      '[class*="cookie-consent"]',
      '[class*="cookie-banner"]',
      "#CybotCookiebotDialog",
      // slider controls (slick)
      "ul.slick-dots",
      ".slick-arrow",
      // tracking / SDK capsules
      "#be_sdkms_capsule",
      '[id="be:sdk_is"]',
      "#fit-vids-style",
      // non-content
      "script",
      "style",
      "noscript",
      "link",
      'iframe[src*="googletagmanager"]',
      'iframe[src*="doubleclick"]',
      'iframe[src*="facebook.com/tr"]',
      'iframe[style*="display: none"]',
      'iframe[style*="display:none"]',
      'iframe[width="0"]',
      'iframe[height="0"]'
    ]);
    document.querySelectorAll("h1, h2, h3, h4, p, div, span").forEach((el) => {
      if (!el.isConnected || !/^\s*We Value Your Privacy\s*$/i.test(el.textContent)) return;
      let box = el;
      while (box.parentElement && box.parentElement !== document.body && box.parentElement.textContent.length < 1500 && /accept/i.test(box.parentElement.textContent)) {
        box = box.parentElement;
      }
      if (/accept|reject/i.test(box.textContent) || box === el) {
        if (box === el) {
          let next = el.nextElementSibling;
          while (next && /cookies|accept|reject|preferences|privacy policy/i.test(next.textContent) && next.textContent.length < 600) {
            const after2 = next.nextElementSibling;
            next.remove();
            next = after2;
          }
        }
        box.remove();
      }
    });
    document.querySelectorAll("*").forEach((el) => {
      Array.from(el.attributes).forEach((attr) => {
        if (/^data-(gtm|wpr|rocket|ga|track)/i.test(attr.name)) el.removeAttribute(attr.name);
      });
    });
  }
  function transform2(hookName, element, payload) {
    const document = payload && payload.document || element && element.ownerDocument || element;
    if (hookName === "beforeTransform") {
      beforeCleanup(document, payload);
    }
    if (hookName === "afterTransform") {
      afterCleanup(document);
    }
  }

  // tools/importer/transformers/beacon-sections.js
  var MARK = "data-excat-section-id";
  var BREAK = "data-excat-section-break";
  var END = "data-excat-section-end";
  var FIRST = "data-excat-section-first";
  var ROW_STYLES = [
    [["section-beacon-blue", "hero-nd-blue"], "blue"],
    [["section-beacon-purple"], "purple"],
    [["section-beacon-berry"], "berry"],
    [["section-beacon-orange"], "orange"],
    [["section-beacon-light-gray", "light-gray-section"], "light-gray"],
    [["section-beacon-relief"], "relief"]
  ];
  function firstMatch(document, selectors) {
    const list = Array.isArray(selectors) ? selectors : [selectors];
    for (let i = 0; i < list.length; i += 1) {
      if (list[i]) {
        try {
          const el = document.querySelector(list[i]);
          if (el) return el;
        } catch (e) {
        }
      }
    }
    return null;
  }
  function styleFor(section, el) {
    if (el && el.classList) {
      for (let i = 0; i < ROW_STYLES.length; i += 1) {
        const [classes, style] = ROW_STYLES[i];
        if (classes.some((c) => el.classList.contains(c))) return style;
      }
    }
    return section.style || null;
  }
  function resolveSections(document, template) {
    const sections = template && template.sections || [];
    const seen = /* @__PURE__ */ new Set();
    const resolved = [];
    sections.forEach((section) => {
      const el = firstMatch(document, section.selector);
      if (!el || seen.has(el)) return;
      seen.add(el);
      resolved.push({ section, el, style: styleFor(section, el) });
    });
    const flat = resolved.filter((r) => !resolved.some((o) => o !== r && o.el.contains(r.el)));
    flat.sort((a, b) => {
      if (a.el === b.el) return 0;
      return a.el.compareDocumentPosition(b.el) & 4 ? -1 : 1;
    });
    return flat;
  }
  function before(document, template) {
    const resolved = resolveSections(document, template);
    for (let i = resolved.length - 1; i >= 0; i -= 1) {
      const { section, el, style } = resolved[i];
      const id = section.id || section.name || String(i);
      if (style) {
        const end = document.createElement("div");
        end.setAttribute(END, id);
        end.setAttribute("data-excat-section-style", style);
        el.after(end);
      }
      if (i > 0 || style) {
        const hr = document.createElement("hr");
        hr.setAttribute(BREAK, id);
        if (style) {
          hr.setAttribute(MARK, id);
          hr.setAttribute("data-excat-section-style", style);
        }
        if (i === 0) hr.setAttribute(FIRST, "true");
        el.before(hr);
      }
    }
  }
  function metadataBlock(document, style) {
    return WebImporter.Blocks.createBlock(document, {
      name: "Section Metadata",
      cells: { style }
    });
  }
  function after(document) {
    const breaks = Array.from(document.querySelectorAll(`hr[${BREAK}]`));
    const markers = Array.from(document.querySelectorAll(`hr[${MARK}]`));
    for (let i = markers.length - 1; i >= 0; i -= 1) {
      const marker = markers[i];
      const id = marker.getAttribute(MARK);
      const end = Array.from(document.querySelectorAll(`[${END}]`)).find((n) => n.getAttribute(END) === id);
      if (end) {
        const style = end.getAttribute("data-excat-section-style");
        end.replaceWith(metadataBlock(document, style));
      } else {
        const resolvedStyle = marker.getAttribute("data-excat-section-style");
        if (resolvedStyle) {
          const next = breaks[breaks.indexOf(marker) + 1];
          const block = metadataBlock(document, resolvedStyle);
          if (next) next.before(block);
          else (marker.parentElement || document.body).append(block);
        }
      }
    }
    document.querySelectorAll(`[${END}]`).forEach((n) => {
      const style = n.getAttribute("data-excat-section-style");
      if (style) n.replaceWith(metadataBlock(document, style));
      else n.remove();
    });
    breaks.forEach((hr) => {
      if (hr.hasAttribute(FIRST)) {
        hr.remove();
        return;
      }
      hr.removeAttribute(MARK);
      hr.removeAttribute(BREAK);
      hr.removeAttribute("data-excat-section-style");
    });
  }
  function transform3(hookName, element, payload) {
    const document = payload && payload.document || element && element.ownerDocument || element;
    const template = payload && payload.template || {};
    if (hookName === "beforeTransform") {
      document.querySelectorAll(".keywords, .slick-cloned, .me-cannotplay").forEach((el) => el.remove());
      before(document, template);
    }
    if (hookName === "afterTransform") {
      after(document);
    }
  }

  // tools/importer/import-landing-page.js
  var PAGE_TEMPLATE = {
    "name": "landing-page",
    "urls": [
      "https://www.beaconhealthsystem.org/angie/",
      "https://www.beaconhealthsystem.org/bone-and-joint-care/",
      "https://www.beaconhealthsystem.org/brad/",
      "https://www.beaconhealthsystem.org/bright-future/",
      "https://www.beaconhealthsystem.org/cancer-care/",
      "https://www.beaconhealthsystem.org/cheryl/",
      "https://www.beaconhealthsystem.org/ernest/",
      "https://www.beaconhealthsystem.org/gerald/",
      "https://www.beaconhealthsystem.org/greyson/",
      "https://www.beaconhealthsystem.org/inspire/",
      "https://www.beaconhealthsystem.org/madelynn/",
      "https://www.beaconhealthsystem.org/paolo/",
      "https://www.beaconhealthsystem.org/phil/",
      "https://www.beaconhealthsystem.org/residency-healing-with-more-than-medicine/",
      "https://www.beaconhealthsystem.org/rudy/",
      "https://www.beaconhealthsystem.org/tiffany/",
      "https://www.beaconhealthsystem.org/trevor/",
      "https://www.beaconhealthsystem.org/vanessa/"
    ],
    "description": "Inner landing page opening with a text-on-photo hero, followed by feature sections, card rows and news teasers",
    "blocks": [
      {
        "name": "alert-banner",
        "instances": [
          "section.header-notice"
        ],
        "pageInstances": {
          "https://www.beaconhealthsystem.org/angie/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/bone-and-joint-care/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/brad/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/bright-future/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/cancer-care/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/cheryl/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/ernest/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/gerald/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/greyson/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/inspire/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/madelynn/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/paolo/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/phil/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/residency-healing-with-more-than-medicine/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/rudy/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/tiffany/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/trevor/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/vanessa/": [
            "body > div.wrapper > div > section"
          ]
        }
      },
      {
        "name": "breadcrumbs",
        "instances": [
          "#breadcrumbs",
          "div.beacon_breadcrumbs",
          "div.breadcrumb-bkgd"
        ],
        "pageInstances": {
          "https://www.beaconhealthsystem.org/angie/": [
            "#breadcrumbs",
            "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > div.breadcrumb-bkgd"
          ],
          "https://www.beaconhealthsystem.org/bone-and-joint-care/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/brad/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/bright-future/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/cancer-care/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/cheryl/": [
            "#breadcrumbs",
            "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > div.breadcrumb-bkgd"
          ],
          "https://www.beaconhealthsystem.org/ernest/": [
            "#breadcrumbs",
            "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > div.breadcrumb-bkgd"
          ],
          "https://www.beaconhealthsystem.org/gerald/": [
            "#breadcrumbs",
            "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > div.breadcrumb-bkgd"
          ],
          "https://www.beaconhealthsystem.org/greyson/": [
            "#breadcrumbs",
            "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > div.breadcrumb-bkgd"
          ],
          "https://www.beaconhealthsystem.org/inspire/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/madelynn/": [
            "#breadcrumbs",
            "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > div.breadcrumb-bkgd"
          ],
          "https://www.beaconhealthsystem.org/paolo/": [
            "#breadcrumbs",
            "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > div.breadcrumb-bkgd"
          ],
          "https://www.beaconhealthsystem.org/phil/": [
            "#breadcrumbs",
            "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > div.breadcrumb-bkgd"
          ],
          "https://www.beaconhealthsystem.org/residency-healing-with-more-than-medicine/": [
            "#breadcrumbs",
            "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > div.breadcrumb-bkgd"
          ],
          "https://www.beaconhealthsystem.org/rudy/": [
            "#breadcrumbs",
            "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > div.breadcrumb-bkgd"
          ],
          "https://www.beaconhealthsystem.org/tiffany/": [
            "#breadcrumbs",
            "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > div.breadcrumb-bkgd"
          ],
          "https://www.beaconhealthsystem.org/trevor/": [
            "#breadcrumbs",
            "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > div.breadcrumb-bkgd"
          ],
          "https://www.beaconhealthsystem.org/vanessa/": [
            "#breadcrumbs",
            "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > div.breadcrumb-bkgd"
          ]
        }
      },
      {
        "name": "hero-banner",
        "instances": [],
        "pageInstances": {
          "https://www.beaconhealthsystem.org/angie/": [
            "#inspire-angie-hdr"
          ],
          "https://www.beaconhealthsystem.org/bone-and-joint-care/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.service-hero.vc_custom_1778598656583"
          ],
          "https://www.beaconhealthsystem.org/brad/": [
            "#wpb-content-root > div:nth-child(1)"
          ],
          "https://www.beaconhealthsystem.org/bright-future/": [
            "#wpb-content-root > div:nth-child(1)"
          ],
          "https://www.beaconhealthsystem.org/cancer-care/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.service-hero.vc_custom_1790621046638.video_section"
          ],
          "https://www.beaconhealthsystem.org/cheryl/": [
            "#inspire-cheryl-hdr"
          ],
          "https://www.beaconhealthsystem.org/ernest/": [
            "#inspire-brad-hdr"
          ],
          "https://www.beaconhealthsystem.org/gerald/": [
            "#inspire-cheryl-hdr"
          ],
          "https://www.beaconhealthsystem.org/greyson/": [
            "#inspire-greyson-hdr"
          ],
          "https://www.beaconhealthsystem.org/inspire/": [
            "#wpb-content-root > div:nth-child(1)"
          ],
          "https://www.beaconhealthsystem.org/madelynn/": [
            "#inspire-brad-hdr"
          ],
          "https://www.beaconhealthsystem.org/paolo/": [
            "#inspire-cheryl-hdr"
          ],
          "https://www.beaconhealthsystem.org/phil/": [
            "#inspire-cheryl-hdr"
          ],
          "https://www.beaconhealthsystem.org/residency-healing-with-more-than-medicine/": [
            "#inspire-fmr-hdr"
          ],
          "https://www.beaconhealthsystem.org/rudy/": [
            "#inspire-rudy-hdr"
          ],
          "https://www.beaconhealthsystem.org/tiffany/": [
            "#inspire-tiffany-hdr"
          ],
          "https://www.beaconhealthsystem.org/trevor/": [
            "#inspire-trevor-hdr"
          ],
          "https://www.beaconhealthsystem.org/vanessa/": [
            "#inspire-rudy-hdr"
          ]
        }
      },
      {
        "name": "columns-media",
        "instances": [],
        "pageInstances": {
          "https://www.beaconhealthsystem.org/angie/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1601653331645",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1601658404642"
          ],
          "https://www.beaconhealthsystem.org/bone-and-joint-care/": [
            "#ortho-docs",
            "#wpb-content-root > div:nth-child(5)"
          ],
          "https://www.beaconhealthsystem.org/brad/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1582715246685"
          ],
          "https://www.beaconhealthsystem.org/bright-future/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.heading-orange",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue > div > div > div > div > div:nth-child(1)"
          ],
          "https://www.beaconhealthsystem.org/cancer-care/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange"
          ],
          "https://www.beaconhealthsystem.org/cheryl/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1582715246685"
          ],
          "https://www.beaconhealthsystem.org/ernest/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1582715246685"
          ],
          "https://www.beaconhealthsystem.org/gerald/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1607629736853",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1607630560310"
          ],
          "https://www.beaconhealthsystem.org/greyson/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569874514903"
          ],
          "https://www.beaconhealthsystem.org/madelynn/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745",
            "#wpb-content-root > div:nth-child(4)",
            "#wpb-content-root > div:nth-child(5)"
          ],
          "https://www.beaconhealthsystem.org/paolo/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1582715246685"
          ],
          "https://www.beaconhealthsystem.org/phil/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1582715246685"
          ],
          "https://www.beaconhealthsystem.org/residency-healing-with-more-than-medicine/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569874514903",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1582312922647"
          ],
          "https://www.beaconhealthsystem.org/rudy/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569874514903"
          ],
          "https://www.beaconhealthsystem.org/tiffany/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1582715246685"
          ],
          "https://www.beaconhealthsystem.org/trevor/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1582715246685"
          ],
          "https://www.beaconhealthsystem.org/vanessa/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1599226544517"
          ]
        }
      },
      {
        "name": "embed-form",
        "instances": [],
        "pageInstances": {
          "https://www.beaconhealthsystem.org/angie/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1580395249450"
          ],
          "https://www.beaconhealthsystem.org/brad/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1580395249450"
          ],
          "https://www.beaconhealthsystem.org/cheryl/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1580395249450"
          ],
          "https://www.beaconhealthsystem.org/ernest/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1580395249450"
          ],
          "https://www.beaconhealthsystem.org/gerald/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1580395249450"
          ],
          "https://www.beaconhealthsystem.org/greyson/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569933258346"
          ],
          "https://www.beaconhealthsystem.org/madelynn/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1580395249450"
          ],
          "https://www.beaconhealthsystem.org/paolo/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1580395249450"
          ],
          "https://www.beaconhealthsystem.org/phil/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1580395249450"
          ],
          "https://www.beaconhealthsystem.org/residency-healing-with-more-than-medicine/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1580395249450"
          ],
          "https://www.beaconhealthsystem.org/rudy/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1580395249450"
          ],
          "https://www.beaconhealthsystem.org/tiffany/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1580395249450"
          ],
          "https://www.beaconhealthsystem.org/trevor/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1580395249450"
          ],
          "https://www.beaconhealthsystem.org/vanessa/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1580395249450"
          ]
        }
      },
      {
        "name": "article-list",
        "instances": [
          "div.inspiring-stories-container > div",
          "div.latest_post_holder",
          "div.qode-blog-carousel-titled > div.qode-bct-posts-holder"
        ],
        "pageInstances": {
          "https://www.beaconhealthsystem.org/angie/": [
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/bone-and-joint-care/": [
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/brad/": [
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/bright-future/": [
            "#news-section > div > div > div > div > div > div > div > div > div > div.latest_post_holder.boxes.three_columns.one_row"
          ],
          "https://www.beaconhealthsystem.org/cancer-care/": [
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/cheryl/": [
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/ernest/": [
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/gerald/": [
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/greyson/": [
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/inspire/": [
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/madelynn/": [
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/paolo/": [
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/phil/": [
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/residency-healing-with-more-than-medicine/": [
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/rudy/": [
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/tiffany/": [
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/trevor/": [
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/vanessa/": [
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ]
        }
      },
      {
        "name": "cards-teaser",
        "instances": [
          "div.be-related-link-container"
        ],
        "pageInstances": {
          "https://www.beaconhealthsystem.org/angie/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/bone-and-joint-care/": [
            "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > div > div > div > div > div > div > div.beacon-grid",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.service-detail-row.vc_custom_1619203750307 > div > div > div > div > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/brad/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/bright-future/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/cancer-care/": [
            "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
            "#wpb-content-root > div:nth-child(8) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div > div",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/cheryl/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/ernest/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/gerald/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/greyson/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/inspire/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1622570080845 > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element.inspire-blog-area > div > div:nth-child(1)",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1622570080845 > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element.inspire-blog-area > div > div:nth-child(2)",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1622570080845 > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element.inspire-blog-area > div > div:nth-child(3)",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1622570080845 > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element.inspire-blog-area > div > div:nth-child(4)",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1622570080845 > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element.inspire-blog-area > div > div:nth-child(5)",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1622570080845 > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element.inspire-blog-area > div > div:nth-child(6)",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/madelynn/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/paolo/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/phil/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/residency-healing-with-more-than-medicine/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/rudy/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/tiffany/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/trevor/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/vanessa/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ]
        }
      },
      {
        "name": "cards-provider",
        "instances": [
          "#yext-provider-cards > div.providers-slider"
        ],
        "pageInstances": {
          "https://www.beaconhealthsystem.org/bone-and-joint-care/": [
            "#yext-provider-cards > div.providers-title",
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
          ],
          "https://www.beaconhealthsystem.org/cancer-care/": [
            "#yext-provider-cards > div.providers-title",
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
          ]
        }
      },
      {
        "name": "columns-feature",
        "instances": [],
        "pageInstances": {
          "https://www.beaconhealthsystem.org/bright-future/": [
            "#wpb-content-root > div:nth-child(5)"
          ]
        }
      },
      {
        "name": "accordion-faq",
        "instances": [
          "#yext-faq > div > div.yext-question-container",
          "div.q_accordion_holder"
        ],
        "pageInstances": {
          "https://www.beaconhealthsystem.org/bright-future/": [
            "#faq-section > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(1)",
            "#faq-section > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(2)",
            "#faq-section > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(3)",
            "#faq-section > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(4)",
            "#faq-section > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(5)",
            "#faq-section > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(6)",
            "#faq-section > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(7)",
            "#faq-section > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(8)",
            "#faq-section > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(9)",
            "#faq-section > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(10)",
            "#faq-section > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(11)",
            "#faq-section > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(12)"
          ]
        }
      },
      {
        "name": "location-cards",
        "instances": [
          "#yext-location-cards > div.scroller"
        ],
        "pageInstances": {
          "https://www.beaconhealthsystem.org/cancer-care/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ]
        }
      },
      {
        "name": "columns-callout",
        "instances": [
          "#inspire-row-4col"
        ],
        "pageInstances": {
          "https://www.beaconhealthsystem.org/inspire/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1570544460008 > div > div > div > div > div > div > div"
          ]
        }
      }
    ],
    "sections": [
      {
        "id": "notice",
        "name": "notice",
        "selector": [
          "section.header-notice"
        ],
        "style": null,
        "blocks": [
          "alert-banner"
        ],
        "defaultContent": []
      },
      {
        "id": "breadcrumbs",
        "name": "breadcrumbs",
        "selector": [
          "#breadcrumbs",
          "div.beacon_breadcrumbs"
        ],
        "style": null,
        "blocks": [
          "breadcrumbs"
        ],
        "defaultContent": []
      },
      {
        "id": "row-1",
        "name": "content row 1",
        "selector": [
          "#wpb-content-root > div.vc_row:nth-of-type(1)"
        ],
        "style": null,
        "blocks": [
          "hero-banner",
          "article-list",
          "embed-form",
          "cards-teaser",
          "columns-media",
          "cards-provider",
          "columns-feature",
          "accordion-faq",
          "location-cards",
          "columns-callout"
        ],
        "defaultContent": [
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > div.inspire-hdr-floatbox",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745 > div > div > div > div > div > div > h4",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745 > div > div > div > div > div > div > p:nth-child(2)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745 > div > div > div > div > div > div > p:nth-child(3)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745 > div > div > div > div > div > div > p:nth-child(4)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745 > div > div > div > div > div > div > p:nth-child(5)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745 > div > div > div > div > div > div > p:nth-child(6)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745 > div > div > div > div > div > div > p:nth-child(7)",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_single_image.wpb_content_element.vc_align_center.vc_custom_1593030699817",
          "#trevor-story > h4:nth-child(1)",
          "#trevor-story > p:nth-child(2)",
          "#trevor-story > p:nth-child(3)",
          "#trevor-story > p:nth-child(4)",
          "#trevor-story > p:nth-child(5)",
          "#trevor-story > p:nth-child(6)",
          "#trevor-story > p:nth-child(7)",
          "#trevor-story > h4:nth-child(10)",
          "#trevor-story > p:nth-child(11)",
          "#trevor-story > p:nth-child(12)",
          "#trevor-story > p:nth-child(13)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1574875413505",
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > h3",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > div > div > div > div > div > div > div.beacon-header > h2",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > div > div > div > div > div > div > div.beacon-header > p",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.service-detail-row.vc_custom_1619203750307 > div > div > div > div > div:nth-child(1) > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.service-detail-row.vc_custom_1619203750307 > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.vc_custom_1589248753512",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-block-header",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745 > div > div > div > div > div > div > h3.p1",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745 > div > div > div > div > div > div > h3:nth-child(2)",
          "#trevor-story > h4:nth-child(6)",
          "#trevor-story > p:nth-child(8)",
          "#trevor-story > p:nth-child(9)",
          "#wpb-content-root > div:nth-child(2)",
          "#news-section > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#faq-section > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#yext-location-cards > div.location-title",
          "#wpb-content-root > div:nth-child(8) > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_single_image.wpb_content_element.vc_align_center.vc_custom_1582717318032",
          "#cheryl-story > p:nth-child(1)",
          "#cheryl-story > p:nth-child(2)",
          "#cheryl-story > p:nth-child(4)",
          "#cheryl-story > div:nth-child(5)",
          "#cheryl-story > h4:nth-child(7)",
          "#cheryl-story > p:nth-child(8)",
          "#cheryl-story > p:nth-child(9)",
          "#cheryl-story > p:nth-child(10)",
          "#cheryl-story > h4:nth-child(11)",
          "#cheryl-story > p:nth-child(12)",
          "#cheryl-story > p:nth-child(13)",
          "#cheryl-story > p:nth-child(14)",
          "#cheryl-story > p:nth-child(16)",
          "#cheryl-story > p:nth-child(17)",
          "#cheryl-story > h4:nth-child(18)",
          "#cheryl-story > p:nth-child(19)",
          "#cheryl-story > p:nth-child(20)",
          "#cheryl-story > p:nth-child(21)",
          "#cheryl-about-floatbox > h3",
          "#cheryl-about-floatbox > p",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_single_image.wpb_content_element.vc_align_center.vc_custom_1605294845551",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1605290402377 > div > h4:nth-child(1)",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1605290402377 > div > p:nth-child(2)",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1605290402377 > div > p:nth-child(3)",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1605290402377 > div > h4:nth-child(5)",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1605290402377 > div > p:nth-child(7)",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1605290402377 > div > h4:nth-child(9)",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1605290402377 > div > p:nth-child(10)",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1605290402377 > div > p:nth-child(11)",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1605290402377 > div > p:nth-child(12)",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1605290402377 > div > h4:nth-child(13)",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1605290402377 > div > p:nth-child(14)",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1605290402377 > div > p:nth-child(15)",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1605290402377 > div > p:nth-child(16)",
          "#cheryl-story > h4:nth-child(1)",
          "#cheryl-story > p:nth-child(3)",
          "#cheryl-story > p:nth-child(5)",
          "#cheryl-story > h4:nth-child(6)",
          "#cheryl-story > p:nth-child(7)",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_single_image.wpb_content_element.vc_align_center.vc_custom_1570644362951",
          "#greyson-story > h2",
          "#greyson-story > p:nth-child(2)",
          "#greyson-story > p:nth-child(3)",
          "#greyson-story > p:nth-child(4)",
          "#greyson-story > h4:nth-child(5)",
          "#greyson-story > p:nth-child(6)",
          "#greyson-story > p:nth-child(7)",
          "#greyson-story > p:nth-child(8)",
          "#greyson-story > p:nth-child(10)",
          "#greyson-story > p:nth-child(11)",
          "#greyson-story > p:nth-child(12)",
          "#greyson-story > p:nth-child(13)",
          "#greyson-story > p:nth-child(14)",
          "#greyson-story > p:nth-child(15)",
          "#greyson-story > p:nth-child(16)",
          "#greyson-story > p:nth-child(17)",
          "#greyson-story > h4:nth-child(18)",
          "#attachment_37886",
          "#greyson-story > p:nth-child(20)",
          "#greyson-story > p:nth-child(21)",
          "#greyson-story > p:nth-child(22)",
          "#greyson-story > p:nth-child(23)",
          "#greyson-story > p:nth-child(24)",
          "#greyson-story > p:nth-child(26)",
          "#greyson-story > p:nth-child(27)",
          "#greyson-story > p:nth-child(28)",
          "#greyson-story > p:nth-child(29)",
          "#greyson-story > p:nth-child(30)",
          "#greyson-story > p:nth-child(31)",
          "#greyson-story > h4:nth-child(32)",
          "#greyson-story > p:nth-child(33)",
          "#greyson-story > p:nth-child(34)",
          "#greyson-story > p:nth-child(35)",
          "#greyson-story > p:nth-child(37)",
          "#greyson-story > p:nth-child(38)",
          "#greyson-story > p:nth-child(39)",
          "#greyson-story > p:nth-child(40)",
          "#bdy-img-childrenshospital > img",
          "#bdy-img-childrenshospital > h3",
          "#bdy-img-childrenshospital > p",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1575311847538",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1622570080845 > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1570544460008 > div > div > div > div > div > div > h2",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1593033353701",
          "#cheryl-story > p:nth-child(11)",
          "#cheryl-story > h4:nth-child(13)",
          "#attachment_39685",
          "#fmr-story > p:nth-child(2)",
          "#fmr-story > h2",
          "#fmr-story > p:nth-child(4)",
          "#fmr-story > p:nth-child(5)",
          "#fmr-story > p:nth-child(6)",
          "#fmr-story > p:nth-child(7)",
          "#fmr-story > p:nth-child(8)",
          "#fmr-story > p:nth-child(9)",
          "#fmr-story > p:nth-child(10)",
          "#fmr-story > p:nth-child(11)",
          "#fmr-story > p:nth-child(12)",
          "#fmr-story > p:nth-child(13)",
          "#fmr-story > h4:nth-child(14)",
          "#attachment_38201",
          "#fmr-story > p:nth-child(16)",
          "#fmr-story > p:nth-child(17)",
          "#fmr-story > p:nth-child(19)",
          "#fmr-story > p:nth-child(20)",
          "#fmr-story > p:nth-child(21)",
          "#fmr-story > p:nth-child(22)",
          "#fmr-story > h4:nth-child(23)",
          "#fmr-story > p:nth-child(24)",
          "#fmr-story > p:nth-child(25)",
          "#fmr-story > p:nth-child(27)",
          "#fmr-story > p:nth-child(28)",
          "#fmr-story > p:nth-child(29)",
          "#fmr-story > p:nth-child(30)",
          "#fmr-story > p:nth-child(31)",
          "#fmr-about-floatbox > h3",
          "#fmr-about-floatbox > p:nth-child(2)",
          "#fmr-about-floatbox > p:nth-child(3)",
          "#fmr-about-floatbox > p:nth-child(4)",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_single_image.wpb_content_element.vc_align_center.vc_custom_1575311578266",
          "#rudy-story > h2",
          "#rudy-story > p:nth-child(2)",
          "#rudy-story > p:nth-child(3)",
          "#rudy-story > p:nth-child(4)",
          "#rudy-story > p:nth-child(5)",
          "#rudy-story > p:nth-child(6)",
          "#rudy-story > p:nth-child(7)",
          "#rudy-story > p:nth-child(8)",
          "#rudy-story > h4:nth-child(9)",
          "#rudy-story > p:nth-child(10)",
          "#rudy-story > p:nth-child(11)",
          "#rudy-story > p:nth-child(12)",
          "#rudy-story > p:nth-child(13)",
          "#rudy-story > p:nth-child(14)",
          "#rudy-story > p:nth-child(15)",
          "#rudy-story > p:nth-child(17)",
          "#rudy-story > p:nth-child(18)",
          "#rudy-story > p:nth-child(19)",
          "#rudy-story > p:nth-child(20)",
          "#rudy-story > p:nth-child(22)",
          "#rudy-story > h4:nth-child(23)",
          "#rudy-story > p:nth-child(24)",
          "#rudy-story > p:nth-child(25)",
          "#rudy-story > p:nth-child(26)",
          "#rudy-story > p:nth-child(27)",
          "#rudy-story > p:nth-child(28)",
          "#rudy-story > h4:nth-child(30)",
          "#rudy-story > p:nth-child(31)",
          "#rudy-story > p:nth-child(32)",
          "#rudy-story > p:nth-child(33)",
          "#rudy-story > p:nth-child(34)",
          "#rudy-story > p:nth-child(35)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745 > div > div > div > div > div > div > h3",
          "#trevor-story > h4:nth-child(12)",
          "#trevor-story > p:nth-child(14)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745 > div > div > div > div > div > div > p.p1",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_single_image.wpb_content_element.vc_align_center.vc_custom_1587651249212",
          "#rudy-story > h4:nth-child(16)",
          "#rudy-story > p:nth-child(21)",
          "#rudy-story > p:nth-child(23)",
          "#rudy-story > div:nth-child(24) > h4",
          "#rudy-story > div:nth-child(24) > p:nth-child(2)",
          "#rudy-story > div:nth-child(24) > p:nth-child(3)",
          "#rudy-story > div:nth-child(24) > p:nth-child(5)",
          "#rudy-story > div:nth-child(24) > p:nth-child(6)",
          "#rudy-story > div:nth-child(24) > p:nth-child(7)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745 > div > div > div > div > div > div > blockquote",
          "#trevor-story > blockquote:nth-child(8)",
          "#trevor-story > blockquote:nth-child(16)",
          "#trevor-story > blockquote",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.no-margin",
          "#cheryl-story > div:nth-child(3)",
          "#cheryl-story > div:nth-child(6)",
          "#cheryl-story > div:nth-child(15)",
          "#cheryl-about-floatbox > div",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1605290402377 > div > div:nth-child(4)",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1605290402377 > div > div:nth-child(8)",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1605290402377 > div > blockquote",
          "#cheryl-story > div",
          "#greyson-story > div:nth-child(9)",
          "#greyson-story > div:nth-child(25)",
          "#greyson-story > div:nth-child(36)",
          "#greyson-about-floatbox > div",
          "#cheryl-story > div:nth-child(9)",
          "#cheryl-story > blockquote:nth-child(10)",
          "#cheryl-story > blockquote:nth-child(15)",
          "#fmr-story > div:nth-child(18)",
          "#fmr-story > div:nth-child(26)",
          "#fmr-about-floatbox > div",
          "#rudy-story > div:nth-child(16)",
          "#rudy-story > div:nth-child(29)",
          "#trevor-story > blockquote:nth-child(10)",
          "#trevor-story > blockquote:nth-child(15)",
          "#trevor-story > div:nth-child(3)",
          "#trevor-story > div:nth-child(9)",
          "#rudy-story > div:nth-child(6)",
          "#rudy-story > div:nth-child(18)",
          "#rudy-story > div:nth-child(24) > div"
        ]
      },
      {
        "id": "row-2",
        "name": "content row 2",
        "selector": [
          "#wpb-content-root > div.vc_row:nth-of-type(2)"
        ],
        "style": null,
        "blocks": [
          "hero-banner",
          "article-list",
          "embed-form",
          "cards-teaser",
          "columns-media",
          "cards-provider",
          "columns-feature",
          "accordion-faq",
          "location-cards",
          "columns-callout"
        ],
        "defaultContent": []
      },
      {
        "id": "row-3",
        "name": "content row 3",
        "selector": [
          "#wpb-content-root > div.vc_row:nth-of-type(3)"
        ],
        "style": null,
        "blocks": [
          "hero-banner",
          "article-list",
          "embed-form",
          "cards-teaser",
          "columns-media",
          "cards-provider",
          "columns-feature",
          "accordion-faq",
          "location-cards",
          "columns-callout"
        ],
        "defaultContent": []
      },
      {
        "id": "row-4",
        "name": "content row 4",
        "selector": [
          "#wpb-content-root > div.vc_row:nth-of-type(4)"
        ],
        "style": null,
        "blocks": [
          "hero-banner",
          "article-list",
          "embed-form",
          "cards-teaser",
          "columns-media",
          "cards-provider",
          "columns-feature",
          "accordion-faq",
          "location-cards",
          "columns-callout"
        ],
        "defaultContent": []
      },
      {
        "id": "row-5",
        "name": "content row 5",
        "selector": [
          "#wpb-content-root > div.vc_row:nth-of-type(5)"
        ],
        "style": null,
        "blocks": [
          "hero-banner",
          "article-list",
          "embed-form",
          "cards-teaser",
          "columns-media",
          "cards-provider",
          "columns-feature",
          "accordion-faq",
          "location-cards",
          "columns-callout"
        ],
        "defaultContent": []
      },
      {
        "id": "row-6",
        "name": "content row 6",
        "selector": [
          "#wpb-content-root > div.vc_row:nth-of-type(6)"
        ],
        "style": null,
        "blocks": [
          "hero-banner",
          "article-list",
          "embed-form",
          "cards-teaser",
          "columns-media",
          "cards-provider",
          "columns-feature",
          "accordion-faq",
          "location-cards",
          "columns-callout"
        ],
        "defaultContent": []
      },
      {
        "id": "row-7",
        "name": "content row 7",
        "selector": [
          "#wpb-content-root > div.vc_row:nth-of-type(7)"
        ],
        "style": null,
        "blocks": [
          "hero-banner",
          "article-list",
          "embed-form",
          "cards-teaser",
          "columns-media",
          "cards-provider",
          "columns-feature",
          "accordion-faq",
          "location-cards",
          "columns-callout"
        ],
        "defaultContent": []
      },
      {
        "id": "row-8",
        "name": "content row 8",
        "selector": [
          "#wpb-content-root > div.vc_row:nth-of-type(8)"
        ],
        "style": null,
        "blocks": [
          "hero-banner",
          "article-list",
          "embed-form",
          "cards-teaser",
          "columns-media",
          "cards-provider",
          "columns-feature",
          "accordion-faq",
          "location-cards",
          "columns-callout"
        ],
        "defaultContent": []
      },
      {
        "id": "row-9",
        "name": "content row 9",
        "selector": [
          "#wpb-content-root > div.vc_row:nth-of-type(9)"
        ],
        "style": null,
        "blocks": [
          "hero-banner",
          "article-list",
          "embed-form",
          "cards-teaser",
          "columns-media",
          "cards-provider",
          "columns-feature",
          "accordion-faq",
          "location-cards",
          "columns-callout"
        ],
        "defaultContent": []
      },
      {
        "id": "row-10",
        "name": "content row 10",
        "selector": [
          "#wpb-content-root > div.vc_row:nth-of-type(10)"
        ],
        "style": null,
        "blocks": [
          "hero-banner",
          "article-list",
          "embed-form",
          "cards-teaser",
          "columns-media",
          "cards-provider",
          "columns-feature",
          "accordion-faq",
          "location-cards",
          "columns-callout"
        ],
        "defaultContent": []
      },
      {
        "id": "row-11",
        "name": "content row 11",
        "selector": [
          "#wpb-content-root > div.vc_row:nth-of-type(11)"
        ],
        "style": null,
        "blocks": [
          "hero-banner",
          "article-list",
          "embed-form",
          "cards-teaser",
          "columns-media",
          "cards-provider",
          "columns-feature",
          "accordion-faq",
          "location-cards",
          "columns-callout"
        ],
        "defaultContent": []
      },
      {
        "id": "row-12",
        "name": "content row 12",
        "selector": [
          "#wpb-content-root > div.vc_row:nth-of-type(12)"
        ],
        "style": null,
        "blocks": [
          "hero-banner",
          "article-list",
          "embed-form",
          "cards-teaser",
          "columns-media",
          "cards-provider",
          "columns-feature",
          "accordion-faq",
          "location-cards",
          "columns-callout"
        ],
        "defaultContent": []
      },
      {
        "id": "row-13",
        "name": "content row 13",
        "selector": [
          "#wpb-content-root > div.vc_row:nth-of-type(13)"
        ],
        "style": null,
        "blocks": [
          "hero-banner",
          "article-list",
          "embed-form",
          "cards-teaser",
          "columns-media",
          "cards-provider",
          "columns-feature",
          "accordion-faq",
          "location-cards",
          "columns-callout"
        ],
        "defaultContent": []
      },
      {
        "id": "row-14",
        "name": "content row 14",
        "selector": [
          "#wpb-content-root > div.vc_row:nth-of-type(14)"
        ],
        "style": null,
        "blocks": [
          "hero-banner",
          "article-list",
          "embed-form",
          "cards-teaser",
          "columns-media",
          "cards-provider",
          "columns-feature",
          "accordion-faq",
          "location-cards",
          "columns-callout"
        ],
        "defaultContent": []
      },
      {
        "id": "row-15",
        "name": "content row 15",
        "selector": [
          "#wpb-content-root > div.vc_row:nth-of-type(15)"
        ],
        "style": null,
        "blocks": [
          "hero-banner",
          "article-list",
          "embed-form",
          "cards-teaser",
          "columns-media",
          "cards-provider",
          "columns-feature",
          "accordion-faq",
          "location-cards",
          "columns-callout"
        ],
        "defaultContent": []
      },
      {
        "id": "row-16",
        "name": "content row 16",
        "selector": [
          "#wpb-content-root > div.vc_row:nth-of-type(16)"
        ],
        "style": null,
        "blocks": [
          "hero-banner",
          "article-list",
          "embed-form",
          "cards-teaser",
          "columns-media",
          "cards-provider",
          "columns-feature",
          "accordion-faq",
          "location-cards",
          "columns-callout"
        ],
        "defaultContent": []
      },
      {
        "id": "row-17",
        "name": "content row 17",
        "selector": [
          "#wpb-content-root > div.vc_row:nth-of-type(17)"
        ],
        "style": null,
        "blocks": [
          "hero-banner",
          "article-list",
          "embed-form",
          "cards-teaser",
          "columns-media",
          "cards-provider",
          "columns-feature",
          "accordion-faq",
          "location-cards",
          "columns-callout"
        ],
        "defaultContent": []
      },
      {
        "id": "row-18",
        "name": "content row 18",
        "selector": [
          "#wpb-content-root > div.vc_row:nth-of-type(18)"
        ],
        "style": null,
        "blocks": [
          "hero-banner",
          "article-list",
          "embed-form",
          "cards-teaser",
          "columns-media",
          "cards-provider",
          "columns-feature",
          "accordion-faq",
          "location-cards",
          "columns-callout"
        ],
        "defaultContent": []
      },
      {
        "id": "row-19",
        "name": "content row 19",
        "selector": [
          "#wpb-content-root > div.vc_row:nth-of-type(19)"
        ],
        "style": null,
        "blocks": [
          "hero-banner",
          "article-list",
          "embed-form",
          "cards-teaser",
          "columns-media",
          "cards-provider",
          "columns-feature",
          "accordion-faq",
          "location-cards",
          "columns-callout"
        ],
        "defaultContent": []
      },
      {
        "id": "row-20",
        "name": "content row 20",
        "selector": [
          "#wpb-content-root > div.vc_row:nth-of-type(20)"
        ],
        "style": null,
        "blocks": [
          "hero-banner",
          "article-list",
          "embed-form",
          "cards-teaser",
          "columns-media",
          "cards-provider",
          "columns-feature",
          "accordion-faq",
          "location-cards",
          "columns-callout"
        ],
        "defaultContent": []
      },
      {
        "id": "recent-news",
        "name": "recent news and stories",
        "selector": [
          "div.inspiring-stories-container"
        ],
        "style": "light-gray",
        "blocks": [
          "article-list"
        ],
        "defaultContent": []
      },
      {
        "id": "related-links",
        "name": "related information",
        "selector": [
          "div.be-ix-link-block"
        ],
        "style": "pale-blue",
        "blocks": [
          "cards-teaser"
        ],
        "defaultContent": []
      }
    ],
    "pageCleanup": {
      "https://www.beaconhealthsystem.org/angie/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/bone-and-joint-care/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/brad/": [
        "div.wp-video-popup-wrapper",
        "#hero-ribbon-playfullvideo",
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/bright-future/": [
        "div.geo-modal",
        "div.inspiring-stories-container"
      ],
      "https://www.beaconhealthsystem.org/cancer-care/": [
        "div.geo-modal",
        "div.video-overlay"
      ],
      "https://www.beaconhealthsystem.org/cheryl/": [
        "div.wp-video-popup-wrapper",
        "#hero-ribbon-playfullvideo",
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/ernest/": [
        "div.wp-video-popup-wrapper",
        "#hero-ribbon-playfullvideo",
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/gerald/": [
        "div.wp-video-popup-wrapper",
        "#hero-ribbon-playfullvideo",
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/greyson/": [
        "div.wp-video-popup-wrapper",
        "#hero-ribbon-playfullvideo",
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/inspire/": [
        "div.wp-video-popup-wrapper",
        "#hero-ribbon-playtvspot",
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/madelynn/": [
        "div.wp-video-popup-wrapper",
        "#hero-ribbon-playfullvideo",
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/paolo/": [
        "div.wp-video-popup-wrapper",
        "#hero-ribbon-playfullvideo",
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/phil/": [
        "div.wp-video-popup-wrapper",
        "#hero-ribbon-playfullvideo",
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/residency-healing-with-more-than-medicine/": [
        "div.wp-video-popup-wrapper",
        "#hero-ribbon-playfullvideo",
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/rudy/": [
        "div.wp-video-popup-wrapper",
        "#hero-ribbon-playfullvideo",
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/tiffany/": [
        "div.wp-video-popup-wrapper",
        "#hero-ribbon-playfullvideo",
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/trevor/": [
        "div.wp-video-popup-wrapper",
        "#hero-ribbon-playfullvideo",
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/vanessa/": [
        "div.wp-video-popup-wrapper",
        "#hero-ribbon-playfullvideo",
        "div.geo-modal"
      ]
    }
  };
  var parsers = {
    "alert-banner": parse,
    "breadcrumbs": parse2,
    "hero-banner": parse3,
    "columns-media": parse4,
    "embed-form": parse5,
    "article-list": parse6,
    "cards-teaser": parse7,
    "cards-provider": parse8,
    "columns-feature": parse9,
    "accordion-faq": parse10,
    "location-cards": parse11,
    "columns-callout": parse12
  };
  var sectionTransformers = [transform3];
  var fragmentTransformers = [];
  var lateTransformers = [...sectionTransformers, ...fragmentTransformers];
  var correctionTransformers = [];
  var transformers = [transform, transform2, ...lateTransformers, ...correctionTransformers];
  var earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
  var CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));
  function executeTransformers(hookName, element, payload, list = transformers) {
    var _a, _b;
    const enhancedPayload = __spreadProps(__spreadValues({}, payload), { template: ((_b = (_a = payload.params) == null ? void 0 : _a.targets) == null ? void 0 : _b.template) || PAGE_TEMPLATE });
    list.forEach((fn) => {
      try {
        fn(hookName, element, enhancedPayload);
      } catch (e) {
        console.error(`Transformer failed at ${hookName}:`, e);
      }
    });
  }
  function findBlocksOnPage(document, template, url) {
    const pageBlocks = [];
    const pageKey = (u) => {
      try {
        const { origin, pathname } = new URL(u);
        return `${origin}${pathname.replace(/\/$/, "")}`;
      } catch (e) {
        return u;
      }
    };
    const key = pageKey(url);
    const claim = (blockDef, selector) => {
      let matches = [];
      try {
        matches = document.querySelectorAll(selector);
      } catch (e) {
        return;
      }
      matches.forEach((element) => {
        if (pageBlocks.some((b) => b.element === element || b.element.contains(element) || element.contains(b.element))) return;
        pageBlocks.push({ name: blockDef.name, selector, element });
      });
    };
    template.blocks.forEach((blockDef) => {
      const entry = Object.entries(blockDef.pageInstances || {}).find(([u]) => pageKey(u) === key);
      (entry ? entry[1] : []).forEach((selector) => claim(blockDef, selector));
    });
    template.blocks.forEach((blockDef) => (blockDef.instances || []).forEach((selector) => claim(blockDef, selector)));
    return pageBlocks;
  }
  function markPageTargets(payload) {
    const { document, params } = payload;
    executeTransformers("beforeTransform", document.body, payload, earlyTransformers);
    const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
      element.setAttribute("data-excat-block", String(i));
      return { name, selector };
    });
    const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
      const target = (section.selector || []).map((s) => {
        try {
          return document.querySelector(s);
        } catch (e) {
          return null;
        }
      }).find(Boolean);
      if (!target) return section;
      target.setAttribute("data-excat-section", String(i));
      return __spreadProps(__spreadValues({}, section), { selector: [`[data-excat-section="${i}"]`] });
    });
    params.targets = { blocks, template: __spreadProps(__spreadValues({}, PAGE_TEMPLATE), { sections }) };
  }
  var import_landing_page_default = {
    preprocess: (payload) => {
      if (CATALOG) markPageTargets(payload);
    },
    transform: (payload) => {
      const { document, url, params } = payload;
      const main = document.body;
      params.fragments = [];
      if (!params.targets) markPageTargets(payload);
      const pageBlocks = params.targets.blocks.map((block, i) => __spreadProps(__spreadValues({}, block), { element: document.querySelector(`[data-excat-block="${i}"]`) })).filter((block) => block.element);
      executeTransformers("beforeTransform", main, __spreadProps(__spreadValues({}, payload), { pageBlocks }), lateTransformers);
      pageBlocks.forEach((block) => {
        if (!main.contains(block.element)) return;
        const parser = parsers[block.name];
        if (!parser) return;
        try {
          parser(block.element, { document, url, params });
        } catch (e) {
          console.error(`Failed to parse ${block.name} (${block.selector}):`, e);
        }
      });
      executeTransformers("afterTransform", main, payload);
      main.appendChild(document.createElement("hr"));
      WebImporter.rules.createMetadata(main, document);
      WebImporter.rules.transformBackgroundImages(main, document);
      WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
      params.fragments.forEach(({ element }) => {
        executeTransformers("afterTransform", element, payload, earlyTransformers);
        WebImporter.rules.transformBackgroundImages(element, document);
        WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
      });
      const rawPath = new URL(params.originalURL).pathname.replace(/\/$/, "").replace(/\.html?$/, "");
      const path = WebImporter.FileUtils.sanitizePath(rawPath === "" ? "/index" : rawPath);
      return [{
        element: main,
        path,
        report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) }
      }, ...params.fragments];
    }
  };
  return __toCommonJS(import_landing_page_exports);
})();
