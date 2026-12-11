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

  // tools/importer/import-card-grid-page.js
  var import_card_grid_page_exports = {};
  __export(import_card_grid_page_exports, {
    default: () => import_card_grid_page_default
  });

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
  function parse(element, { document }) {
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
  function parse2(element, { document }) {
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
    const content = [];
    const walk = (node) => {
      [...node.children].forEach((el) => {
        if (["SCRIPT", "STYLE", "NOSCRIPT", "VIDEO"].includes(el.tagName)) return;
        if (el.matches("img")) {
          if (el !== bgImgEl && el.getAttribute("src")) content.push(makeImg(document, el.getAttribute("src"), el.getAttribute("alt")));
          return;
        }
        if (el.matches(TEXT_SEL)) {
          if (!clean(el.textContent)) {
            el.querySelectorAll("img[src]").forEach((i) => {
              if (i !== bgImgEl) content.push(makeImg(document, i.getAttribute("src"), i.getAttribute("alt")));
            });
            return;
          }
          content.push(el);
          return;
        }
        if (el.matches("a[href]") && clean(el.textContent)) {
          const p = document.createElement("p");
          const a = document.createElement("a");
          a.href = el.getAttribute("href");
          a.textContent = clean(el.textContent);
          p.append(a);
          content.push(p);
          return;
        }
        if (el.tagName === "DIV" && !el.querySelector(`${TEXT_SEL}, img, a, div`) && clean(el.textContent)) {
          const p = document.createElement("p");
          p.textContent = clean(el.textContent);
          content.push(p);
          return;
        }
        if (el.tagName === "DIV" && !el.querySelector(`${TEXT_SEL}, img, div`) && clean(el.textContent)) {
          const p = document.createElement("p");
          [...el.childNodes].forEach((n) => p.append(n));
          content.push(p);
          return;
        }
        walk(el);
      });
    };
    walk(element);
    if (!background && !content.length) return;
    const cells = [];
    cells.push([background || ""]);
    cells.push([content.length ? content : ""]);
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
  function parse3(element, { document }) {
    const cols = [...element.querySelectorAll(".wpb_column")].filter((c) => !c.querySelector(".wpb_column"));
    let row2 = cols.map((c) => columnContent(document, c)).filter((c) => c.length);
    if (!row2.length) {
      const all = columnContent(document, element);
      if (!all.length) return;
      row2 = [all];
    }
    let name = "columns-media";
    if (element.querySelector(".hero-box-outline")) name = "columns-media (sidebar-light)";
    else if (element.matches(".section-beacon-relief") || element.closest(".section-beacon-relief")) name = "columns-media (light)";
    const block = WebImporter.Blocks.createBlock(document, { name, cells: [row2] });
    element.replaceWith(block);
  }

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
  function parse4(element, { document }) {
    const cells = [];
    const items = [...element.querySelectorAll("#message-list > li, ul.header-notification-bar > li")];
    let visible = items.filter((li) => !isHidden(li) && li.textContent.trim());
    if (!visible.length) visible = items.filter((li) => li.textContent.trim());
    if (visible.length) {
      visible.forEach((li) => cells.push([noticeCell(document, li)]));
    } else {
      const left = element.querySelector(".left-section") || element;
      const link4 = left.querySelector("a[href]");
      if (link4) cells.push([link4]);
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
  function parse5(element, { document }) {
    const p = document.createElement("p");
    const links = [...element.querySelectorAll("a[href]")];
    links.forEach((a, i) => {
      if (i > 0) p.append(document.createTextNode(" > "));
      const link4 = document.createElement("a");
      link4.href = a.getAttribute("href");
      link4.textContent = a.textContent.replace(/\s+/g, " ").trim();
      p.append(link4);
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

  // tools/importer/parsers/cards-teaser.js
  var MEDIA_SEL = "img, iframe, video";
  function clean3(t) {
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
      a.textContent = clean3(text);
      h.append(a);
    } else {
      h.textContent = clean3(text);
    }
    return h;
  }
  function makePara(document, text) {
    const p = document.createElement("p");
    p.textContent = clean3(text);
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
      if (!clean3(n.textContent) && !n.querySelector("img")) return;
      if (n.tagName === "P" && n.querySelector("img") && !clean3(n.textContent)) return;
      nodes.push(n);
    });
    return nodes;
  }
  function relatedLinkRows(document, element) {
    return [...element.querySelectorAll("a.be-related-link")].map((a) => {
      const title = a.querySelector(".headline, h1, h2, h3, h4, h5, h6");
      const desc = a.querySelector(".desc, p");
      const body = [makeHeading(document, "h4", title ? title.textContent : a.textContent, usableHref(a))];
      if (desc && clean3(desc.textContent)) body.push(makePara(document, desc.textContent));
      return [imageOf(document, a), body];
    });
  }
  function mayoRows(document, element) {
    return [...element.querySelectorAll(".mayo-card")].filter(notCloned).map((card) => {
      const t = card.querySelector(".mayo-title") || card.querySelector(".mayo-heading");
      const a = card.querySelector(".mayo-title a[href]") || card.querySelector(".mayo-heading a[href]");
      const body = [makeHeading(document, "h3", t ? t.textContent : "", usableHref(a))];
      const abs = card.querySelector(".mayo-abstract");
      if (abs && clean3(abs.textContent)) body.push(makePara(document, abs.textContent));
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
        if (!clean3(n.textContent)) return;
        body.push(n.tagName === "UL" || n.tagName === "OL" || n.tagName === "P" ? n : makePara(document, n.textContent));
      });
      unit.querySelectorAll("a.button, a.qbutton").forEach((btn) => {
        if (!body.some((x) => x.contains && x.contains(btn))) body.push(btn);
      });
      return [imageOf(document, unit), body];
    });
  }
  function columnRows(document, element) {
    const cols = [...element.querySelectorAll(".wpb_column")].filter((c) => !c.querySelector(".wpb_column")).filter((c) => clean3(c.textContent) || c.querySelector(MEDIA_SEL));
    if (!cols.length) return [];
    const isMediaOnly = (c) => !clean3(c.textContent) && c.querySelector(MEDIA_SEL);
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
  function parse6(element, { document }) {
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
  function clean4(text) {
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
    a.textContent = clean4(text);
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
      else h.textContent = clean4(nameEl.textContent);
      body.push(h);
    }
    const services = [...card.querySelectorAll(".provider-service")].map((s) => clean4(s.textContent)).filter(Boolean);
    if (services.length) body.push(para(document, services.join(", ")));
    const practice = card.querySelector(".provider-location-practice");
    if (practice && clean4(practice.textContent)) {
      const strong = document.createElement("strong");
      strong.textContent = clean4(practice.textContent);
      body.push(para(document, strong));
    }
    const ratingNum = card.querySelector(".ratings-number");
    const ratingCount = card.querySelector(".ratings-count");
    if (ratingNum && clean4(ratingNum.textContent)) {
      const count = clean4(ratingCount ? ratingCount.textContent : "").replace(/[()]/g, "");
      body.push(para(document, count ? `${clean4(ratingNum.textContent)} (${count})` : clean4(ratingNum.textContent)));
    }
    card.querySelectorAll(".provider-accepting-new-patients, .provider-video-visit, .provider-telehealth").forEach((s) => {
      const t = clean4(s.textContent);
      if (t) body.push(para(document, t));
    });
    const address = card.querySelector(".location-address");
    if (address && clean4(address.textContent)) {
      const a = address.querySelector("a") || address;
      const p = document.createElement("p");
      [...a.childNodes].forEach((n) => {
        if (n.nodeType === 3) p.append(clean4(n.textContent) ? `${n.textContent.replace(/\s+/g, " ")}` : "");
        else if (n.tagName === "BR") p.append(document.createElement("br"));
        else p.append(clean4(n.textContent));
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
  function parse7(element, { document }) {
    const cards = [...element.querySelectorAll(".yext-provider-card")].filter((c) => !c.classList.contains("slick-cloned") && !c.closest(".slick-cloned"));
    if (!cards.length) {
      return;
    }
    const cells = cards.map((card) => cardRow(document, card));
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-provider", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/embed-video.js
  function clean5(t) {
    return (t || "").replace(/\s+/g, " ").trim();
  }
  function normalizeVideoUrl(src) {
    let url = src || "";
    if (url.startsWith("//")) url = `https:${url}`;
    try {
      const u = new URL(url);
      const yt = u.hostname.includes("youtube") || u.hostname.includes("youtu.be");
      if (yt) {
        const m = u.pathname.match(/\/(?:embed|shorts|v)\/([^/?]+)/);
        const id = m ? m[1] : u.searchParams.get("v") || (u.hostname.includes("youtu.be") ? u.pathname.slice(1) : "");
        if (id) return `https://www.youtube.com/watch?v=${id}`;
      }
      if (u.hostname === "player.vimeo.com") {
        const m = u.pathname.match(/\/video\/(\d+)/);
        const h = u.searchParams.get("h");
        if (m) return `https://vimeo.com/${m[1]}${h ? `/${h}` : ""}`;
      }
      ["enablejsapi", "origin", "dnt", "app_id"].forEach((k) => u.searchParams.delete(k));
      return u.href;
    } catch (e) {
      return url;
    }
  }
  function mediaSource(element) {
    return element.querySelector('.wpb_video_widget iframe[src], iframe[src*="youtube"], iframe[src*="vimeo"], iframe[src]:not([src*="googletagmanager"]), video[src], video source[src]');
  }
  function parse8(element, { document }) {
    const media = mediaSource(element);
    if (!media) return;
    const mediaWrap = media.closest(".wpb_video_widget, .wpb_raw_code, .wpb_raw_html") || media;
    const before2 = [];
    const after2 = [];
    const seen = [];
    element.querySelectorAll("h1, h2, h3, h4, h5, h6, p, ul, ol, a.button").forEach((n) => {
      if (mediaWrap.contains(n)) return;
      if (seen.some((x) => x.contains(n))) return;
      if (!clean5(n.textContent)) return;
      seen.push(n);
      const isBefore = n.compareDocumentPosition(mediaWrap) & 4;
      (isBefore ? before2 : after2).push(n);
    });
    const posterSrc = [...element.querySelectorAll("img[src]")].find((i) => !seen.some((x) => x.contains(i)));
    const mediaCell = [];
    if (posterSrc) {
      const img2 = document.createElement("img");
      img2.src = posterSrc.getAttribute("src");
      img2.alt = posterSrc.getAttribute("alt") || "";
      mediaCell.push(img2);
    }
    const href = normalizeVideoUrl(media.getAttribute("src"));
    const p = document.createElement("p");
    const a = document.createElement("a");
    a.href = href;
    a.textContent = href;
    p.append(a);
    mediaCell.push(p);
    const cells = [];
    if (before2.length) cells.push([before2]);
    cells.push([mediaCell]);
    if (after2.length) cells.push([after2]);
    const isBackground = element.matches(".nd-hype-video-section, .section-beacon-blue");
    const name = isBackground ? "embed-video (background)" : "embed-video";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/location-cards.js
  function clean6(t) {
    return (t || "").replace(/\s+/g, " ").trim();
  }
  function link2(document, href, text) {
    const a = document.createElement("a");
    a.href = href;
    a.textContent = clean6(text) || href;
    return a;
  }
  function para2(document, child) {
    const p = document.createElement("p");
    p.append(child);
    return p;
  }
  function cardRow2(document, card) {
    const srcImg = card.querySelector(".card-image img[src], img[src]");
    let image2 = "";
    if (srcImg) {
      image2 = document.createElement("img");
      image2.src = srcImg.getAttribute("src");
      image2.alt = srcImg.getAttribute("alt") || "";
    }
    const body = [];
    const title = card.querySelector(".location-title");
    if (title) {
      const h = document.createElement("h3");
      const a = title.querySelector("a[href]");
      if (a && a.getAttribute("href") !== "#") h.append(link2(document, a.getAttribute("href"), a.textContent));
      else h.textContent = clean6(title.textContent);
      body.push(h);
    }
    const street = card.querySelector(".location-subtitle-address");
    if (street && clean6(street.textContent)) {
      const h = document.createElement("h4");
      h.textContent = clean6(street.textContent);
      body.push(h);
    }
    const hours = card.querySelector(".location-hours");
    if (hours && clean6(hours.textContent)) {
      const p = document.createElement("p");
      p.textContent = clean6(hours.textContent);
      body.push(p);
    }
    const phone = card.querySelector(".location-phone a[href]");
    if (phone) body.push(para2(document, link2(document, phone.getAttribute("href"), phone.textContent)));
    const address = card.querySelector(".location-address");
    if (address && clean6(address.textContent)) {
      const src = address.querySelector("a") || address;
      const p = document.createElement("p");
      [...src.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          if (clean6(n.textContent)) p.append(n.textContent.replace(/\s+/g, " "));
        } else if (n.tagName === "BR") {
          p.append(document.createElement("br"));
        } else if (n.tagName !== "I") {
          p.append(clean6(n.textContent));
        }
      });
      body.push(p);
    }
    const cta = card.querySelector(".location-directions a[href]");
    if (cta && cta.getAttribute("href") !== "#") body.push(para2(document, link2(document, cta.getAttribute("href"), cta.textContent || "Learn More")));
    return [image2, body];
  }
  function parse9(element, { document }) {
    const cards = [...element.querySelectorAll(".card")].filter((c) => !c.classList.contains("slick-cloned") && !c.closest(".slick-cloned")).filter((c) => c.querySelector(".location-title, .card-body"));
    if (!cards.length) {
      element.querySelectorAll("iframe[src]").forEach((f) => {
        let src = f.getAttribute("src");
        if (src.startsWith("//")) src = `https:${src}`;
        f.replaceWith(para2(document, link2(document, src, src)));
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
        let content = h.nextElementSibling;
        if (content && !content.matches(".accordion_content")) content = null;
        const inner = content && (content.querySelector(".accordion_content_inner") || content);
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

  // tools/importer/parsers/event-list.js
  var VIEW_SEL = '[data-js="tribe-events-view"], .tribe-events-view, .tribe-events';
  function clean7(t) {
    return (t || "").replace(/\s+/g, " ").trim();
  }
  function link3(document, href, text) {
    const a = document.createElement("a");
    a.href = href;
    a.textContent = clean7(text) || href;
    return a;
  }
  function parse11(element, { document }) {
    if (!element.isConnected && !element.parentElement) return;
    let view = element.closest(VIEW_SEL);
    while (view && view.parentElement && view.parentElement.closest(VIEW_SEL)) {
      view = view.parentElement.closest(VIEW_SEL);
    }
    if (!view) view = element.querySelector(VIEW_SEL);
    if (!view) {
      element.querySelectorAll(".nivo-box, .nivo-slice, .nivo-directionNav, .nivo-controlNav, .nivo-caption, img.nivo-main-image").forEach((n) => n.remove());
      return;
    }
    const cells = [];
    const hrefs = [...view.querySelectorAll("a[href]")].map((a) => a.getAttribute("href"));
    let category = "";
    hrefs.some((h) => {
      let decoded = h;
      try {
        decoded = decodeURIComponent(decodeURIComponent(h));
      } catch (e) {
      }
      const m = decoded.match(/tribe_events_cat=([^&#\s]+)/);
      if (m) category = m[1];
      return !!m;
    });
    if (category) cells.push(["Category", category]);
    const events = view.querySelectorAll(".tribe-events-calendar-list__event, .tribe-events-pro-photo__event, .tribe-events-calendar-list__event-row");
    if (events.length) cells.push(["Limit", String(events.length)]);
    const subs = [...view.querySelectorAll(".tribe-events-c-subscribe-dropdown__list-item-link[href], .tribe-events-c-ical a[href]")];
    if (subs.length) {
      const p = document.createElement("p");
      subs.forEach((a, i) => {
        if (i > 0) p.append(document.createElement("br"));
        p.append(link3(document, a.getAttribute("href"), a.textContent));
      });
      cells.push(["Subscribe", p]);
    }
    const notice = view.querySelector(".tribe-events-c-messages__message div, .tribe-events-c-messages__message-list-item");
    if (notice && clean7(notice.textContent)) cells.push(["No Results", clean7(notice.textContent)]);
    if (!cells.length) cells.push(["Limit", "10"]);
    const block = WebImporter.Blocks.createBlock(document, { name: "event-list", cells });
    view.replaceWith(block);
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

  // tools/importer/parsers/embed-form.js
  var IGNORE_SCRIPT = /googletagmanager|google-analytics|gtag|facebook|doubleclick|hotjar|wp-content\/plugins|jquery/i;
  function clean9(t) {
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
  function parse13(element, { document }) {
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
      if (!clean9(n.textContent)) return;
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

  // tools/importer/parsers/library-index.js
  function clean10(t) {
    return (t || "").replace(/\s+/g, " ").trim();
  }
  function parse14(element, { document }) {
    const cells = [];
    const intro = [];
    const main = element.querySelector(".library-main, .vc_col-sm-8") || element;
    main.querySelectorAll("h1, p").forEach((n) => {
      const widget = n.closest('.library-block-container, .library-result-list, .library-home-featured, [class*="mayo-"]');
      if (widget && widget !== element && element.contains(widget)) return;
      if (n.closest(".vc_col-sm-4")) return;
      if (!clean10(n.textContent)) return;
      intro.push(n);
    });
    if (intro.length) cells.push([intro]);
    element.querySelectorAll(".library-block").forEach((b) => {
      const a = b.querySelector("h1 a[href], h2 a[href], h3 a[href], h4 a[href]") || b.querySelector("a[href]");
      if (!a) return;
      const title = clean10(a.textContent) || clean10((b.querySelector("h1, h2, h3, h4") || {}).textContent);
      if (!title) return;
      const p = document.createElement("p");
      const link4 = document.createElement("a");
      link4.href = a.getAttribute("href");
      link4.textContent = title;
      p.append(link4);
      const desc = b.querySelector(".library-block-content > p, p");
      const content = [p];
      if (desc && clean10(desc.textContent)) {
        const d = document.createElement("p");
        d.textContent = clean10(desc.textContent);
        content.push(d);
      }
      cells.push([content]);
    });
    if (!cells.length) return;
    const block = WebImporter.Blocks.createBlock(document, { name: "library-index", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/event-details.js
  function clean11(t) {
    return (t || "").replace(/\s+/g, " ").trim();
  }
  function linkEl(document, href, text) {
    const a = document.createElement("a");
    a.href = href;
    a.textContent = clean11(text) || href;
    return a;
  }
  function valueOf(document, dd) {
    const links = [...dd.querySelectorAll("a[href]")];
    if (links.length === 1 && clean11(links[0].textContent) === clean11(dd.textContent)) {
      return linkEl(document, links[0].getAttribute("href"), links[0].textContent);
    }
    if (links.length) {
      const p = document.createElement("p");
      [...dd.childNodes].forEach((n) => p.append(n.cloneNode(true)));
      p.querySelectorAll("svg, script, style").forEach((x) => x.remove());
      return p;
    }
    if (dd.querySelector("br, .tribe-street-address, .tribe-locality")) {
      const p = document.createElement("p");
      const parts = [...dd.querySelectorAll(".tribe-street-address, .tribe-locality, .tribe-region, .tribe-postal-code, .tribe-country-name")].map((x) => clean11(x.textContent)).filter(Boolean);
      p.textContent = parts.length ? parts.join(", ") : clean11(dd.textContent);
      return p;
    }
    return clean11(dd.textContent);
  }
  function groupLabel(group) {
    const cls = group.className || "";
    if (/venue/.test(cls)) return "venue";
    if (/organizer/.test(cls)) return "organizer";
    return "details";
  }
  function normalizeLabel(raw, groupType, dd) {
    const label = clean11(raw).replace(/:$/, "");
    if (!label) {
      if (dd && dd.matches(".tribe-venue")) return "Venue";
      if (dd && dd.matches(".tribe-organizer")) return "Organizer";
      if (dd && dd.matches(".tribe-venue-location, .location")) return "Address";
      return "";
    }
    if (groupType === "organizer" && /^(phone|email|website)$/i.test(label)) return `Organizer ${label}`;
    if (groupType === "venue" && /^website$/i.test(label)) return "Venue Website";
    return label;
  }
  function metaRows(document, element) {
    const rows = [];
    const groups = element.querySelectorAll(".tribe-events-meta-group");
    const scopes = groups.length ? [...groups] : [...element.querySelectorAll("dl")];
    scopes.forEach((g) => {
      const type = groupLabel(g);
      const dl = g.matches("dl") ? g : g.querySelector("dl");
      if (!dl) return;
      let pendingLabel = "";
      [...dl.children].forEach((child) => {
        if (child.tagName === "DT") {
          pendingLabel = child.textContent;
          return;
        }
        if (child.tagName !== "DD") return;
        let label = normalizeLabel(pendingLabel, type, child);
        if (!label && type === "venue" && !rows.some((r) => r[0] === "Venue")) label = "Venue";
        if (!label && type === "organizer" && !rows.some((r) => r[0] === "Organizer")) label = "Organizer";
        if (!label) label = child.matches(".tribe-venue-location, .location") ? "Address" : "";
        const value = valueOf(document, child);
        if (label && (typeof value !== "string" || value)) rows.push([label, value]);
        pendingLabel = "";
      });
      const map = g.querySelector('a.tribe-events-gmap[href], a[href*="maps.google"], a[href*="google.com/maps"]');
      if (map && !rows.some((r) => r[0] === "Map")) rows.push(["Map", linkEl(document, map.getAttribute("href"), map.textContent || "Google Map")]);
    });
    return rows;
  }
  function navRows(document, element) {
    const rows = [];
    const prev = element.querySelector('.tribe-events-nav-previous a[href], a.tribe-events-c-nav__prev[href], a[rel="prev"][href]');
    const next = element.querySelector('.tribe-events-nav-next a[href], a.tribe-events-c-nav__next[href], a[rel="next"][href]');
    if (prev) rows.push(["Previous", linkEl(document, prev.getAttribute("href"), clean11(prev.textContent).replace(/^«\s*/, ""))]);
    if (next) rows.push(["Next", linkEl(document, next.getAttribute("href"), clean11(next.textContent).replace(/\s*»$/, ""))]);
    return rows;
  }
  function parse15(element, { document }) {
    const cells = [];
    const title = element.querySelector(".tribe-events-single-event-title");
    if (title && clean11(title.textContent)) {
      const h = document.createElement("h1");
      h.textContent = clean11(title.textContent);
      cells.push([h, ""]);
    }
    const featured = element.querySelector(".tribe-events-event-image img[src]");
    if (featured) {
      const img2 = document.createElement("img");
      img2.src = featured.getAttribute("src");
      img2.alt = featured.getAttribute("alt") || "";
      cells.push([img2, ""]);
    }
    const meta = metaRows(document, element);
    if (!meta.some((r) => r[0] === "Date")) {
      const schedule = element.querySelector(".tribe-events-schedule h2, .tribe-events-schedule .tribe-event-date-start");
      if (schedule && clean11(schedule.textContent)) cells.push(["Date", clean11(schedule.textContent)]);
      const cost = element.querySelector(".tribe-events-schedule .tribe-events-cost");
      if (cost && clean11(cost.textContent) && !meta.some((r) => r[0] === "Cost")) cells.push(["Cost", clean11(cost.textContent)]);
    }
    cells.push(...meta);
    const reg = [...element.querySelectorAll("a[href]")].find((a) => /regist|sign up|rsvp|tickets/i.test(a.textContent) && !a.closest(".tribe-events-c-nav, .tribe-events-nav-pagination"));
    if (reg && !cells.some((r) => r[0] === "Register")) cells.push(["Register", linkEl(document, reg.getAttribute("href"), reg.textContent)]);
    cells.push(...navRows(document, element));
    if (!cells.length) return;
    const block = WebImporter.Blocks.createBlock(document, { name: "event-details", cells });
    element.replaceWith(block);
  }

  // tools/importer/transformers/beacon-buttons.js
  var PRIMARY = "a.button, a.qbutton, a.orangeInputBtn, a.orgInputBtn, a.donateInputBtn, a.cta-footer";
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
      document.querySelectorAll(".keywords, .slick-cloned").forEach((el) => el.remove());
      before(document, template);
    }
    if (hookName === "afterTransform") {
      after(document);
    }
  }

  // tools/importer/import-card-grid-page.js
  var PAGE_TEMPLATE = {
    "name": "card-grid-page",
    "urls": [
      "https://www.beaconhealthsystem.org/2018-annual-report/",
      "https://www.beaconhealthsystem.org/bariatric-surgery-services/",
      "https://www.beaconhealthsystem.org/beacon-food-relief-collaborative/",
      "https://www.beaconhealthsystem.org/beacon-urology-care/",
      "https://www.beaconhealthsystem.org/breast-cancer/",
      "https://www.beaconhealthsystem.org/complete-cancer-care/",
      "https://www.beaconhealthsystem.org/complete-heart-care/",
      "https://www.beaconhealthsystem.org/finess/",
      "https://www.beaconhealthsystem.org/heart-education-and-resources/",
      "https://www.beaconhealthsystem.org/heart-vascular-stroke-care/",
      "https://www.beaconhealthsystem.org/ian/",
      "https://www.beaconhealthsystem.org/infusion-therapy/",
      "https://www.beaconhealthsystem.org/laboratory-services/",
      "https://www.beaconhealthsystem.org/laurie/",
      "https://www.beaconhealthsystem.org/library/",
      "https://www.beaconhealthsystem.org/mammography/",
      "https://www.beaconhealthsystem.org/martin/",
      "https://www.beaconhealthsystem.org/neurological-care-team/",
      "https://www.beaconhealthsystem.org/neurological-care/",
      "https://www.beaconhealthsystem.org/neurology/",
      "https://www.beaconhealthsystem.org/news/",
      "https://www.beaconhealthsystem.org/nutritional-counseling/",
      "https://www.beaconhealthsystem.org/partner-of-notre-dame-athletics/",
      "https://www.beaconhealthsystem.org/ready-to-serve/",
      "https://www.beaconhealthsystem.org/rehabilitation-care-team/",
      "https://www.beaconhealthsystem.org/rehabilitation-services/",
      "https://www.beaconhealthsystem.org/safety-quality/",
      "https://www.beaconhealthsystem.org/services/family-medicine/",
      "https://www.beaconhealthsystem.org/services/medical/is-it-the-flu-a-cold-rsv-or-covid/",
      "https://www.beaconhealthsystem.org/spine-back-pain-treatments/",
      "https://www.beaconhealthsystem.org/stroke-education-and-resources-2/",
      "https://www.beaconhealthsystem.org/transforming-community-health/",
      "https://www.beaconhealthsystem.org/tree-of-love-mammogram-financial-assistance-program/",
      "https://www.beaconhealthsystem.org/vascular-care/",
      "https://www.beaconhealthsystem.org/womens-health/"
    ],
    "description": "Full-width page that opens with a row of repeated cards, followed by mixed content sections",
    "blocks": [
      {
        "name": "article-list",
        "instances": [
          "div.inspiring-stories-container > div",
          "div.latest_post_holder",
          "div.qode-blog-carousel-titled > div.qode-bct-posts-holder"
        ],
        "pageInstances": {
          "https://www.beaconhealthsystem.org/2018-annual-report/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1554050238981",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1554086699149 > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.vc_custom_1553889596109",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1554086637716",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.spotlight-row.vc_custom_1553878885243 > div > div > div > div > div.latest_post_holder.boxes.three_columns.two_rows",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1554086451326"
          ],
          "https://www.beaconhealthsystem.org/bariatric-surgery-services/": [
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/beacon-food-relief-collaborative/": [
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/beacon-urology-care/": [
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/breast-cancer/": [
            "#wpb-content-root > div:nth-child(5)",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.section-beacon-light-gray > div > div > div > div > div:nth-child(1)",
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/complete-cancer-care/": [
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/complete-heart-care/": [
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/finess/": [
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/heart-education-and-resources/": [
            "#wpb-content-root > div:nth-child(1)",
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/heart-vascular-stroke-care/": [
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/ian/": [
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/infusion-therapy/": [
            "#wpb-content-root > div:nth-child(2) > div > div > div > div > div:nth-child(2)",
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/laboratory-services/": [
            "#wpb-content-root > div:nth-child(2) > div > div > div > div > div:nth-child(2)",
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/laurie/": [
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/mammography/": [
            "#wpb-content-root > div:nth-child(4)",
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/martin/": [
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/neurological-care-team/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.section-beacon-light-gray",
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/neurological-care/": [
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/neurology/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.section-beacon-light-gray",
            "#wpb-content-root > div:nth-child(2)",
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/news/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1609538689436",
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/nutritional-counseling/": [
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/partner-of-notre-dame-athletics/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.light-gray-section > div > div > div > div > div > div > div > div > div > div.qode-advanced-image-gallery.qode-aig-carousel-type.qode-small-space > div > div.owl-stage-outer",
            "#wpb-content-root > div:nth-child(7)",
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/ready-to-serve/": [
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/rehabilitation-care-team/": [
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/rehabilitation-services/": [
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/safety-quality/": [
            "#wpb-content-root > div:nth-child(3) > div > div > div > div > div:nth-child(2)",
            "#wpb-content-root > div:nth-child(7)",
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/services/family-medicine/": [
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/services/medical/is-it-the-flu-a-cold-rsv-or-covid/": [
            "#wpb-content-root > div:nth-child(4)",
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/spine-back-pain-treatments/": [
            "#wpb-content-root > div:nth-child(1)",
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/stroke-education-and-resources-2/": [
            "#wpb-content-root > div:nth-child(1)",
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/transforming-community-health/": [
            "#wpb-content-root > div:nth-child(4) > div > div > div > div > div > div > div > div > div > div.qode-blog-carousel-titled > div.qode-bct-posts-holder",
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/tree-of-love-mammogram-financial-assistance-program/": [
            "#wpb-content-root > div:nth-child(3)",
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/vascular-care/": [
            "#wpb-content-root > div:nth-child(2) > div > div > div > div > div:nth-child(2)",
            "#wpb-content-root > div:nth-child(5)",
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ],
          "https://www.beaconhealthsystem.org/womens-health/": [
            "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
          ]
        }
      },
      {
        "name": "hero-banner",
        "instances": [],
        "pageInstances": {
          "https://www.beaconhealthsystem.org/2018-annual-report/": [
            "#wpb-content-root > div:nth-child(2)",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1553881157789"
          ],
          "https://www.beaconhealthsystem.org/partner-of-notre-dame-athletics/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue.nd-wellness-newsletter"
          ],
          "https://www.beaconhealthsystem.org/transforming-community-health/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue.nd-hype-video-section"
          ]
        }
      },
      {
        "name": "columns-media",
        "instances": [],
        "pageInstances": {
          "https://www.beaconhealthsystem.org/2018-annual-report/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1554087477330",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1554086592329"
          ],
          "https://www.beaconhealthsystem.org/bariatric-surgery-services/": [
            "#wpb-content-root > div:nth-child(1)",
            "#wpb-content-root > div:nth-child(3)"
          ],
          "https://www.beaconhealthsystem.org/beacon-food-relief-collaborative/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.section-beacon-relief"
          ],
          "https://www.beaconhealthsystem.org/beacon-urology-care/": [
            "#wpb-content-root > div:nth-child(1)",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple"
          ],
          "https://www.beaconhealthsystem.org/breast-cancer/": [
            "#wpb-content-root > div:nth-child(1)"
          ],
          "https://www.beaconhealthsystem.org/complete-cancer-care/": [
            "#wpb-content-root > div:nth-child(2) > div > div > div > div > div:nth-child(2)"
          ],
          "https://www.beaconhealthsystem.org/complete-heart-care/": [
            "#wpb-content-root > div:nth-child(1)",
            "#wpb-content-root > div:nth-child(2) > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner",
            "#wpb-content-root > div:nth-child(6)",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-berry"
          ],
          "https://www.beaconhealthsystem.org/finess/": [
            "#wpb-content-root > div:nth-of-type(2)",
            "#inspire-row-background"
          ],
          "https://www.beaconhealthsystem.org/heart-vascular-stroke-care/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue"
          ],
          "https://www.beaconhealthsystem.org/ian/": [
            "#wpb-content-root > div:nth-of-type(1)",
            "#inspire-row-background",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1620852884490"
          ],
          "https://www.beaconhealthsystem.org/infusion-therapy/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple"
          ],
          "https://www.beaconhealthsystem.org/laboratory-services/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue"
          ],
          "https://www.beaconhealthsystem.org/laurie/": [
            "#wpb-content-root > div:nth-of-type(1)",
            "#inspire-row-background"
          ],
          "https://www.beaconhealthsystem.org/mammography/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple",
            "#wpb-content-root > div:nth-child(8)"
          ],
          "https://www.beaconhealthsystem.org/martin/": [
            "#wpb-content-root > div:nth-of-type(1)",
            "#inspire-row-background"
          ],
          "https://www.beaconhealthsystem.org/neurological-care/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple",
            "#joint-commision-section"
          ],
          "https://www.beaconhealthsystem.org/news/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1609536406108"
          ],
          "https://www.beaconhealthsystem.org/nutritional-counseling/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple",
            "#wpb-content-root > div:nth-child(3)"
          ],
          "https://www.beaconhealthsystem.org/partner-of-notre-dame-athletics/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.hero-nd-blue > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner"
          ],
          "https://www.beaconhealthsystem.org/ready-to-serve/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple"
          ],
          "https://www.beaconhealthsystem.org/rehabilitation-care-team/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple"
          ],
          "https://www.beaconhealthsystem.org/rehabilitation-services/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-berry"
          ],
          "https://www.beaconhealthsystem.org/safety-quality/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple"
          ],
          "https://www.beaconhealthsystem.org/services/family-medicine/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue"
          ],
          "https://www.beaconhealthsystem.org/services/medical/is-it-the-flu-a-cold-rsv-or-covid/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue"
          ],
          "https://www.beaconhealthsystem.org/transforming-community-health/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.hero-nd-blue > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner"
          ],
          "https://www.beaconhealthsystem.org/tree-of-love-mammogram-financial-assistance-program/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple"
          ],
          "https://www.beaconhealthsystem.org/vascular-care/": [
            "#wpb-content-root > div:nth-child(1)"
          ],
          "https://www.beaconhealthsystem.org/womens-health/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple"
          ]
        }
      },
      {
        "name": "alert-banner",
        "instances": [
          "section.header-notice"
        ],
        "pageInstances": {
          "https://www.beaconhealthsystem.org/bariatric-surgery-services/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/beacon-food-relief-collaborative/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/beacon-urology-care/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/breast-cancer/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/complete-cancer-care/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/complete-heart-care/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/finess/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/heart-education-and-resources/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/heart-vascular-stroke-care/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/ian/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/infusion-therapy/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/laboratory-services/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/laurie/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/library/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/mammography/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/martin/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/neurological-care-team/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/neurological-care/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/neurology/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/news/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/nutritional-counseling/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/partner-of-notre-dame-athletics/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/ready-to-serve/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/rehabilitation-care-team/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/rehabilitation-services/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/safety-quality/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/services/family-medicine/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/services/medical/is-it-the-flu-a-cold-rsv-or-covid/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/spine-back-pain-treatments/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/stroke-education-and-resources-2/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/transforming-community-health/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/tree-of-love-mammogram-financial-assistance-program/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/vascular-care/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/womens-health/": [
            "body > div.wrapper > div > section"
          ]
        }
      },
      {
        "name": "breadcrumbs",
        "instances": [
          "#breadcrumbs",
          "div.beacon_breadcrumbs"
        ],
        "pageInstances": {
          "https://www.beaconhealthsystem.org/bariatric-surgery-services/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/beacon-food-relief-collaborative/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/beacon-urology-care/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/breast-cancer/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/complete-cancer-care/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/complete-heart-care/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/finess/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/heart-education-and-resources/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/heart-vascular-stroke-care/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/ian/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/infusion-therapy/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/laboratory-services/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/laurie/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/library/": [
            "body > div.wrapper > div > div > div.content_inner > div > div.beacon_breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/mammography/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/martin/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/neurological-care-team/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/neurological-care/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/neurology/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/news/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/nutritional-counseling/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/partner-of-notre-dame-athletics/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/ready-to-serve/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/rehabilitation-care-team/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/rehabilitation-services/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/safety-quality/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/services/family-medicine/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/services/medical/is-it-the-flu-a-cold-rsv-or-covid/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/spine-back-pain-treatments/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/stroke-education-and-resources-2/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/transforming-community-health/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/tree-of-love-mammogram-financial-assistance-program/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/vascular-care/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/womens-health/": [
            "#breadcrumbs"
          ]
        }
      },
      {
        "name": "cards-teaser",
        "instances": [
          "div.be-related-link-container"
        ],
        "pageInstances": {
          "https://www.beaconhealthsystem.org/bariatric-surgery-services/": [
            "#wpb-content-root > div:nth-child(2)",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/beacon-food-relief-collaborative/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/beacon-urology-care/": [
            "#wpb-content-root > div:nth-child(10) > div > div > div > div > div > div > div > div > div > div > div > div > div",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/breast-cancer/": [
            "#wpb-content-root > div:nth-child(8) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
            "#wpb-content-root > div:nth-child(11) > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > div > div",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/complete-cancer-care/": [
            "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div > div > div > div",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/complete-heart-care/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue",
            "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
            "#wpb-content-root > div:nth-child(8) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/finess/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/heart-education-and-resources/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/heart-vascular-stroke-care/": [
            "#wpb-content-root > div:nth-child(3)",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/ian/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/infusion-therapy/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/laboratory-services/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/laurie/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/library/": [
            "body > div.wrapper > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/mammography/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.vc_custom_1679579968462 > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/martin/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/neurological-care-team/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/neurological-care/": [
            "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/neurology/": [
            "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div > div > div > div",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/news/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/nutritional-counseling/": [
            "#wpb-content-root > div:nth-child(2) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
            "#wpb-content-root > div:nth-child(5) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue > div > div > div > div > div > div > div > div",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/partner-of-notre-dame-athletics/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue.nd-news-stories > div > div > div > div > div > div > div > div > div > div.latest_post_holder.boxes.three_columns.one_row",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/ready-to-serve/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1616779135770 > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/rehabilitation-care-team/": [
            "#wpb-content-root > div:nth-child(2)",
            "#wpb-content-root > div:nth-child(4) > div > div > div > div > div > div > div > div",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/rehabilitation-services/": [
            "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/safety-quality/": [
            "#wpb-content-root > div:nth-child(4) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
            "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/services/family-medicine/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/services/medical/is-it-the-flu-a-cold-rsv-or-covid/": [
            "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
            "#wpb-content-root > div:nth-child(8) > div > div > div > div > div > div > div > div",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/spine-back-pain-treatments/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/stroke-education-and-resources-2/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/transforming-community-health/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/tree-of-love-mammogram-financial-assistance-program/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/vascular-care/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/womens-health/": [
            "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
            "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div > div > div > div",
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
          "https://www.beaconhealthsystem.org/bariatric-surgery-services/": [
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
          ],
          "https://www.beaconhealthsystem.org/beacon-urology-care/": [
            "#yext-provider-cards > div.providers-title",
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
          ],
          "https://www.beaconhealthsystem.org/complete-heart-care/": [
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted > div"
          ],
          "https://www.beaconhealthsystem.org/heart-vascular-stroke-care/": [
            "#yext-provider-cards > div.providers-title",
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
          ],
          "https://www.beaconhealthsystem.org/neurological-care-team/": [
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
          ],
          "https://www.beaconhealthsystem.org/neurological-care/": [
            "#yext-provider-cards > div.providers-title",
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
          ],
          "https://www.beaconhealthsystem.org/neurology/": [
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
          ],
          "https://www.beaconhealthsystem.org/nutritional-counseling/": [
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
          ],
          "https://www.beaconhealthsystem.org/ready-to-serve/": [
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted > div"
          ],
          "https://www.beaconhealthsystem.org/services/family-medicine/": [
            "#yext-provider-cards > div.providers-title",
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
          ],
          "https://www.beaconhealthsystem.org/services/medical/is-it-the-flu-a-cold-rsv-or-covid/": [
            "#yext-provider-cards > div.providers-title",
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
          ],
          "https://www.beaconhealthsystem.org/vascular-care/": [
            "#yext-provider-cards > div.providers-title",
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
          ],
          "https://www.beaconhealthsystem.org/womens-health/": [
            "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > div > div.providers-slider.slick-initialized.slick-slider.slick-dotted",
            "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div > div > div > div:nth-child(2) > div > div > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
          ]
        }
      },
      {
        "name": "embed-video",
        "instances": [],
        "pageInstances": {
          "https://www.beaconhealthsystem.org/beacon-food-relief-collaborative/": [
            "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element"
          ],
          "https://www.beaconhealthsystem.org/partner-of-notre-dame-athletics/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue.nd-hype-video-section"
          ]
        }
      },
      {
        "name": "location-cards",
        "instances": [
          "#yext-location-cards > div.scroller"
        ],
        "pageInstances": {
          "https://www.beaconhealthsystem.org/beacon-urology-care/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/complete-cancer-care/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange"
          ],
          "https://www.beaconhealthsystem.org/heart-vascular-stroke-care/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/infusion-therapy/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/laboratory-services/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/mammography/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/neurological-care/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/nutritional-counseling/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/rehabilitation-services/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/services/family-medicine/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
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
          "https://www.beaconhealthsystem.org/beacon-urology-care/": [
            "#yext-faq > div > div.yext-question-container.\\34 283286474370480080",
            "#yext-faq > div > div.yext-question-container.\\37 132717254277196226",
            "#yext-faq > div > div.yext-question-container.\\37 978234390377664090",
            "#yext-faq > div > div.yext-question-container.\\38 350922719703962355",
            "#yext-faq > div > div.yext-question-container.\\38 87368313253614882"
          ],
          "https://www.beaconhealthsystem.org/laboratory-services/": [
            "#yext-faq > div > div.yext-question-container.\\36 973522059255846426",
            "#yext-faq > div > div.yext-question-container.\\35 326558718686899190",
            "#yext-faq > div > div.yext-question-container.\\33 677835980493968919",
            "#yext-faq > div > div.yext-question-container.\\33 577203077019228087",
            "#yext-faq > div > div.yext-question-container.\\34 940193741559074651",
            "#yext-faq > div > div.yext-question-container.\\39 134189567143188830",
            "#yext-faq > div > div.yext-question-container.\\39 62537111338912605"
          ],
          "https://www.beaconhealthsystem.org/mammography/": [
            "#wpb-content-root > div:nth-child(6) > div > div > div > div > div.q_accordion_holder.clearfix.wpb_content_element.accordion.without_icon.not-column-inherit.ui-accordion.ui-widget.ui-helper-reset"
          ],
          "https://www.beaconhealthsystem.org/neurological-care/": [
            "#yext-faq > div > div.yext-question-container.FAQ-453",
            "#yext-faq > div > div.yext-question-container.FAQ-451",
            "#yext-faq > div > div.yext-question-container.FAQ-454",
            "#yext-faq > div > div.yext-question-container.FAQ-452",
            "#yext-faq > div > div.yext-question-container.FAQ-455",
            "#yext-faq > div > div.yext-question-container.FAQ-215",
            "#yext-faq > div > div.yext-question-container.FAQ-237",
            "#yext-faq > div > div.yext-question-container.FAQ-238"
          ],
          "https://www.beaconhealthsystem.org/nutritional-counseling/": [
            "#wpb-content-root > div:nth-child(4) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
            "#yext-faq > div > div.yext-question-container.FAQ-251",
            "#yext-faq > div > div.yext-question-container.FAQ-382",
            "#yext-faq > div > div.yext-question-container.FAQ-441",
            "#yext-faq > div > div.yext-question-container.FAQ-409",
            "#yext-faq > div > div.yext-question-container.FAQ-257",
            "#yext-faq > div > div.yext-question-container.FAQ-444",
            "#yext-faq > div > div.yext-question-container.FAQ-396",
            "#yext-faq > div > div.yext-question-container.FAQ-224",
            "#yext-faq > div > div.yext-question-container.FAQ-494",
            "#yext-faq > div > div.yext-question-container.FAQ-252",
            "#yext-faq > div > div.yext-question-container.FAQ-250"
          ],
          "https://www.beaconhealthsystem.org/rehabilitation-care-team/": [
            "#yext-faq > div > div.yext-question-container.FAQ-83",
            "#yext-faq > div > div.yext-question-container.FAQ-219",
            "#yext-faq > div > div.yext-question-container.FAQ-216",
            "#yext-faq > div > div.yext-question-container.FAQ-240",
            "#yext-faq > div > div.yext-question-container.FAQ-197",
            "#yext-faq > div > div.yext-question-container.FAQ-225",
            "#yext-faq > div > div.yext-question-container.FAQ-217",
            "#yext-faq > div > div.yext-question-container.FAQ-454",
            "#yext-faq > div > div.yext-question-container.FAQ-218",
            "#yext-faq > div > div.yext-question-container.FAQ-461",
            "#yext-faq > div > div.yext-question-container.FAQ-198",
            "#yext-faq > div > div.yext-question-container.FAQ-196",
            "#yext-faq > div > div.yext-question-container.FAQ-226",
            "#yext-faq > div > div.yext-question-container.FAQ-220",
            "#yext-faq > div > div.yext-question-container.FAQ-215",
            "#yext-faq > div > div.yext-question-container.FAQ-241",
            "#yext-faq > div > div.yext-question-container.FAQ-237",
            "#yext-faq > div > div.yext-question-container.FAQ-238",
            "#yext-faq > div > div.yext-question-container.FAQ-199"
          ],
          "https://www.beaconhealthsystem.org/services/medical/is-it-the-flu-a-cold-rsv-or-covid/": [
            "#yext-faq > div > div.yext-question-container.FAQ-368",
            "#yext-faq > div > div.yext-question-container.FAQ-391",
            "#yext-faq > div > div.yext-question-container.FAQ-386",
            "#yext-faq > div > div.yext-question-container.FAQ-420",
            "#yext-faq > div > div.yext-question-container.FAQ-424",
            "#yext-faq > div > div.yext-question-container.FAQ-387",
            "#yext-faq > div > div.yext-question-container.FAQ-398",
            "#yext-faq > div > div.yext-question-container.FAQ-432",
            "#yext-faq > div > div.yext-question-container.FAQ-410",
            "#yext-faq > div > div.yext-question-container.FAQ-411",
            "#yext-faq > div > div.yext-question-container.FAQ-392"
          ],
          "https://www.beaconhealthsystem.org/transforming-community-health/": [
            "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(1)",
            "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(2)",
            "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(3)",
            "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(4)",
            "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(5)",
            "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(6)",
            "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(7)",
            "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(8)",
            "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(9)"
          ],
          "https://www.beaconhealthsystem.org/tree-of-love-mammogram-financial-assistance-program/": [
            "#yext-faq > div > div.yext-question-container.\\35 597487495698484853",
            "#yext-faq > div > div.yext-question-container.\\37 494124751754476820",
            "#yext-faq > div > div.yext-question-container.\\32 213555569236865443",
            "#yext-faq > div > div.yext-question-container.\\36 083287673872544319",
            "#yext-faq > div > div.yext-question-container.\\34 213456156842197532",
            "#yext-faq > div > div.yext-question-container.\\37 956761940022778345",
            "#yext-faq > div > div.yext-question-container.\\31 077087394196206353"
          ],
          "https://www.beaconhealthsystem.org/womens-health/": [
            "#yext-faq > div > div.yext-question-container.FAQ-232",
            "#yext-faq > div > div.yext-question-container.FAQ-371",
            "#yext-faq > div > div.yext-question-container.FAQ-373"
          ]
        }
      },
      {
        "name": "event-list",
        "instances": [],
        "pageInstances": {
          "https://www.beaconhealthsystem.org/complete-cancer-care/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue"
          ],
          "https://www.beaconhealthsystem.org/partner-of-notre-dame-athletics/": [
            "#wpb-content-root > div:nth-child(4) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-common-c-loader__dot.tribe-common-c-loader__dot--third",
            "#wpb-content-root > div:nth-child(4) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
            "#wpb-content-root > div:nth-child(4) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > section > div.tribe-events-c-subscribe-dropdown__container"
          ]
        }
      },
      {
        "name": "columns-callout",
        "instances": [
          "#inspire-row-4col"
        ],
        "pageInstances": {
          "https://www.beaconhealthsystem.org/finess/": [
            "#inspire-row-4col"
          ],
          "https://www.beaconhealthsystem.org/ian/": [
            "#inspire-row-4col"
          ],
          "https://www.beaconhealthsystem.org/laurie/": [
            "#inspire-row-4col"
          ],
          "https://www.beaconhealthsystem.org/martin/": [
            "#inspire-row-4col"
          ]
        }
      },
      {
        "name": "embed-form",
        "instances": [],
        "pageInstances": {
          "https://www.beaconhealthsystem.org/finess/": [
            "#wpb-content-root > div:nth-of-type(5)"
          ],
          "https://www.beaconhealthsystem.org/ian/": [
            "#wpb-content-root > div:nth-of-type(5)"
          ],
          "https://www.beaconhealthsystem.org/laurie/": [
            "#wpb-content-root > div:nth-of-type(4)"
          ],
          "https://www.beaconhealthsystem.org/martin/": [
            "#wpb-content-root > div:nth-of-type(4)"
          ]
        }
      },
      {
        "name": "library-index",
        "instances": [],
        "pageInstances": {
          "https://www.beaconhealthsystem.org/library/": [
            "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width"
          ]
        }
      },
      {
        "name": "event-details",
        "instances": [],
        "pageInstances": {
          "https://www.beaconhealthsystem.org/partner-of-notre-dame-athletics/": [
            "#wpb-content-root > div:nth-child(4) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > section > nav"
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
          "columns-media",
          "cards-provider",
          "location-cards",
          "accordion-faq",
          "columns-callout",
          "embed-video",
          "embed-form",
          "event-list",
          "event-details",
          "library-index",
          "article-list",
          "hero-banner",
          "cards-teaser"
        ],
        "defaultContent": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1554087429852 > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1554087429852 > div > div > div > div > div.wpb_single_image.wpb_content_element.vc_align_center",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1554086699149 > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.spotlight-row.vc_custom_1553878885243 > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue > div > div > div > div > div > div > div > div > div > div > div > h2",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue > div > div > div > div > div > div > div > div > div > div > div > p:nth-child(2)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue > div > div > div > div > div > div > div > div > div > div > div > ul",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue > div > div > div > div > div > div > div > div > div > div > div > p:nth-child(4)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue > div > div > div > div > div > div > div > div > div > div > div > p:nth-child(5)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue > div > div > div > div > div > div > div > div > div > div > div > p:nth-child(6)",
          "#wpb-content-root > div:nth-child(5)",
          "#wpb-content-root > div:nth-child(6) > div > div > div > div > div > div > div > div > div > div > div > h2",
          "#wpb-content-root > div:nth-child(6) > div > div > div > div > div > div > div > div > div > div > div > p",
          "#wpb-content-root > div:nth-child(6) > div > div > div > div > div > div > div > div > div > div > div > ul",
          "#wpb-content-root > div:nth-child(7)",
          "#wpb-content-root > div:nth-child(8)",
          "#wpb-content-root > div:nth-child(9) > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#yext-provider-cards > div.providers-title",
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > h3",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner > div > div > div > div > div > div > div > div > h3",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner > div > div > div > div > div > div > div > div > div > div:nth-child(1)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner > div > div > div > div > div > div > div > div > div > div:nth-child(2)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner > div > div > div > div > div > div > div > div > div > div:nth-child(3)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner > div > div > div > div > div > div > div > div > div > div:nth-child(4)",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#wpb-content-root > div:nth-child(4)",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-block-header",
          "#wpb-content-root > div:nth-child(2)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.section-light-gray",
          "#wpb-content-root > div:nth-child(6)",
          "#yext-location-cards > div.location-title",
          "#wpb-content-root > div:nth-child(10) > div > div > div > div > div > div > div > div > div > div > div > div > h3",
          "#wpb-content-root > div:nth-child(11) > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.section-beacon-light-gray > div > div > div > div > div:nth-child(2)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.section-beacon-light-gray > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#wpb-content-root > div:nth-child(7) > div > div > div > div > div > div > div > div > div > div:nth-child(1)",
          "#wpb-content-root > div:nth-child(7) > div > div > div > div > div > div > div > div > div > div:nth-child(2)",
          "#wpb-content-root > div:nth-child(8) > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#wpb-content-root > div:nth-child(10)",
          "#wpb-content-root > div:nth-child(11) > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > div > h3",
          "#wpb-content-root > div:nth-child(11) > div > div > div > div > div > div > div > div > div > div:nth-child(2)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div:nth-child(1)",
          "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div > div > div > h3",
          "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div > div > div > p",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1675701563770",
          "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#wpb-content-root > div:nth-of-type(6)",
          "#wpb-content-root > div:nth-child(3)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.vc_custom_1663124228862 > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#wpb-content-root > div:nth-of-type(5)",
          "body > div.wrapper > div > div > div.be-ix-link-block > div > div.be-block-header",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.vc_custom_1679579968462 > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.vc_custom_1679579968462 > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > h3",
          "#wpb-content-root > div:nth-child(6) > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1628799173871 > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple > div > div > div > div > div > div > div > div > div > div > div > h2",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple > div > div > div > div > div > div > div > div > div > div > div > ul",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > h2:nth-child(1)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(2)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > h2:nth-child(3)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(4)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(5)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > h3:nth-child(6)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(7)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(8)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(9)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(10)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > h2:nth-child(11)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(12)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > ul",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > h3:nth-child(14)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(15)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > h3:nth-child(16)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(17)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(18)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > h3:nth-child(19)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(20)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#wpb-content-root > div:nth-child(4) > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#wpb-content-root > div:nth-child(5) > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue > div > div > div > div > div > div > div > h3",
          "#wpb-content-root > div:nth-child(4) > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.light-gray-section > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue.nd-news-stories > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1616779135770 > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div > div > h2",
          "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div > div > p",
          "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div > div > ul",
          "#wpb-content-root > div:nth-child(4) > div > div > div > div > div > div > div > h3",
          "#wpb-content-root > div:nth-child(2) > div > div:nth-child(1)",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div:nth-child(1)",
          "#wpb-content-root > div:nth-child(8) > div > div > div > div > div > div > div > h3",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div > div > div > div > div > h2",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div > div > div > div > div > p:nth-child(2)",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div > div > div > div > div > p:nth-child(3)",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div > div > div > div > div > ul",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div > div > div > div > div > p:nth-child(5)",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div > div > div > div > div > h3:nth-child(6)",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div > div > div > div > div > p:nth-child(7)",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div > div > div > div > div > p:nth-child(8)",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div > div > div > div > div > h3:nth-child(9)",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div > div > div > div > div > p:nth-child(10)",
          "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div > div > p:nth-child(2)",
          "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div > div > p:nth-child(4)",
          "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div > div > p:nth-child(5)",
          "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div > div > h3:nth-child(6)",
          "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div > div > p:nth-child(7)",
          "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div > div > p:nth-child(8)",
          "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div > div > h3:nth-child(9)",
          "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div > div > p:nth-child(10)",
          "#wpb-content-root > div:nth-child(11)",
          "#wpb-content-root > div:nth-child(12)",
          "#wpb-content-root > div:nth-child(14)",
          "#wpb-content-root > div:nth-child(16)",
          "#wpb-content-root > div:nth-child(17)",
          "#wpb-content-root > div:nth-child(18)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div:nth-child(3)",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > div > div.providers-title",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div > div > div > div:nth-child(2) > div > div > div.providers-title",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "#wpb-content-root > div:nth-child(9)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple",
          "#wpb-content-root > div:nth-child(15)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-berry",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div:nth-child(2)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange",
          "#wpb-content-root > div:nth-child(13)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1609538679818"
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
          "columns-media",
          "cards-provider",
          "location-cards",
          "accordion-faq",
          "columns-callout",
          "embed-video",
          "embed-form",
          "event-list",
          "event-details",
          "library-index",
          "article-list",
          "hero-banner",
          "cards-teaser"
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
          "columns-media",
          "cards-provider",
          "location-cards",
          "accordion-faq",
          "columns-callout",
          "embed-video",
          "embed-form",
          "event-list",
          "event-details",
          "library-index",
          "article-list",
          "hero-banner",
          "cards-teaser"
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
          "columns-media",
          "cards-provider",
          "location-cards",
          "accordion-faq",
          "columns-callout",
          "embed-video",
          "embed-form",
          "event-list",
          "event-details",
          "library-index",
          "article-list",
          "hero-banner",
          "cards-teaser"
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
          "columns-media",
          "cards-provider",
          "location-cards",
          "accordion-faq",
          "columns-callout",
          "embed-video",
          "embed-form",
          "event-list",
          "event-details",
          "library-index",
          "article-list",
          "hero-banner",
          "cards-teaser"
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
          "columns-media",
          "cards-provider",
          "location-cards",
          "accordion-faq",
          "columns-callout",
          "embed-video",
          "embed-form",
          "event-list",
          "event-details",
          "library-index",
          "article-list",
          "hero-banner",
          "cards-teaser"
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
          "columns-media",
          "cards-provider",
          "location-cards",
          "accordion-faq",
          "columns-callout",
          "embed-video",
          "embed-form",
          "event-list",
          "event-details",
          "library-index",
          "article-list",
          "hero-banner",
          "cards-teaser"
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
          "columns-media",
          "cards-provider",
          "location-cards",
          "accordion-faq",
          "columns-callout",
          "embed-video",
          "embed-form",
          "event-list",
          "event-details",
          "library-index",
          "article-list",
          "hero-banner",
          "cards-teaser"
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
          "columns-media",
          "cards-provider",
          "location-cards",
          "accordion-faq",
          "columns-callout",
          "embed-video",
          "embed-form",
          "event-list",
          "event-details",
          "library-index",
          "article-list",
          "hero-banner",
          "cards-teaser"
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
          "columns-media",
          "cards-provider",
          "location-cards",
          "accordion-faq",
          "columns-callout",
          "embed-video",
          "embed-form",
          "event-list",
          "event-details",
          "library-index",
          "article-list",
          "hero-banner",
          "cards-teaser"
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
          "columns-media",
          "cards-provider",
          "location-cards",
          "accordion-faq",
          "columns-callout",
          "embed-video",
          "embed-form",
          "event-list",
          "event-details",
          "library-index",
          "article-list",
          "hero-banner",
          "cards-teaser"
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
          "columns-media",
          "cards-provider",
          "location-cards",
          "accordion-faq",
          "columns-callout",
          "embed-video",
          "embed-form",
          "event-list",
          "event-details",
          "library-index",
          "article-list",
          "hero-banner",
          "cards-teaser"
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
          "columns-media",
          "cards-provider",
          "location-cards",
          "accordion-faq",
          "columns-callout",
          "embed-video",
          "embed-form",
          "event-list",
          "event-details",
          "library-index",
          "article-list",
          "hero-banner",
          "cards-teaser"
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
          "columns-media",
          "cards-provider",
          "location-cards",
          "accordion-faq",
          "columns-callout",
          "embed-video",
          "embed-form",
          "event-list",
          "event-details",
          "library-index",
          "article-list",
          "hero-banner",
          "cards-teaser"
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
          "columns-media",
          "cards-provider",
          "location-cards",
          "accordion-faq",
          "columns-callout",
          "embed-video",
          "embed-form",
          "event-list",
          "event-details",
          "library-index",
          "article-list",
          "hero-banner",
          "cards-teaser"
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
          "columns-media",
          "cards-provider",
          "location-cards",
          "accordion-faq",
          "columns-callout",
          "embed-video",
          "embed-form",
          "event-list",
          "event-details",
          "library-index",
          "article-list",
          "hero-banner",
          "cards-teaser"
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
          "columns-media",
          "cards-provider",
          "location-cards",
          "accordion-faq",
          "columns-callout",
          "embed-video",
          "embed-form",
          "event-list",
          "event-details",
          "library-index",
          "article-list",
          "hero-banner",
          "cards-teaser"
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
          "columns-media",
          "cards-provider",
          "location-cards",
          "accordion-faq",
          "columns-callout",
          "embed-video",
          "embed-form",
          "event-list",
          "event-details",
          "library-index",
          "article-list",
          "hero-banner",
          "cards-teaser"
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
          "columns-media",
          "cards-provider",
          "location-cards",
          "accordion-faq",
          "columns-callout",
          "embed-video",
          "embed-form",
          "event-list",
          "event-details",
          "library-index",
          "article-list",
          "hero-banner",
          "cards-teaser"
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
          "columns-media",
          "cards-provider",
          "location-cards",
          "accordion-faq",
          "columns-callout",
          "embed-video",
          "embed-form",
          "event-list",
          "event-details",
          "library-index",
          "article-list",
          "hero-banner",
          "cards-teaser"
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
      "https://www.beaconhealthsystem.org/2018-annual-report/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/bariatric-surgery-services/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/beacon-food-relief-collaborative/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/beacon-urology-care/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/breast-cancer/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/complete-cancer-care/": [
        "div.blog-three-up > div:nth-child(1) > a:nth-child(1)",
        "div.blog-three-up > div:nth-child(2) > a:nth-child(1)",
        "a.wp-video-popup",
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/complete-heart-care/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/finess/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/heart-education-and-resources/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/heart-vascular-stroke-care/": [
        "div.blog-three-up > div:nth-child(1) > a:nth-child(1)",
        "a.wp-video-popup",
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/ian/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/infusion-therapy/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/laboratory-services/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/laurie/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/library/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/mammography/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/martin/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/neurological-care-team/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/neurological-care/": [
        "div.blog-three-up > div:nth-child(1) > a:nth-child(1)",
        "div.blog-three-up > div:nth-child(2) > a:nth-child(1)",
        "a.wp-video-popup",
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/neurology/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/news/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/nutritional-counseling/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/partner-of-notre-dame-athletics/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/ready-to-serve/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/rehabilitation-care-team/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/rehabilitation-services/": [
        "div.blog-three-up > div:nth-child(1) > a:nth-child(1)",
        "div.blog-three-up > div:nth-child(2) > a:nth-child(1)",
        "a.wp-video-popup",
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/safety-quality/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/services/family-medicine/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/services/medical/is-it-the-flu-a-cold-rsv-or-covid/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/spine-back-pain-treatments/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/stroke-education-and-resources-2/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/transforming-community-health/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/tree-of-love-mammogram-financial-assistance-program/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/vascular-care/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/womens-health/": [
        "div.geo-modal"
      ]
    }
  };
  var parsers = {
    "article-list": parse,
    "hero-banner": parse2,
    "columns-media": parse3,
    "alert-banner": parse4,
    "breadcrumbs": parse5,
    "cards-teaser": parse6,
    "cards-provider": parse7,
    "embed-video": parse8,
    "location-cards": parse9,
    "accordion-faq": parse10,
    "event-list": parse11,
    "columns-callout": parse12,
    "embed-form": parse13,
    "library-index": parse14,
    "event-details": parse15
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
  var import_card_grid_page_default = {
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
  return __toCommonJS(import_card_grid_page_exports);
})();
