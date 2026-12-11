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

  // tools/importer/import-sidebar-content-page.js
  var import_sidebar_content_page_exports = {};
  __export(import_sidebar_content_page_exports, {
    default: () => import_sidebar_content_page_default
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
    let inContent = false;
    const items = [...element.querySelectorAll("#message-list > li, ul.header-notification-bar > li")];
    let visible = items.filter((li) => !isHidden(li) && li.textContent.trim());
    if (!visible.length) visible = items.filter((li) => li.textContent.trim());
    if (visible.length) {
      visible.forEach((li) => cells.push([noticeCell(document, li)]));
    } else if (!element.matches("section.header-notice") && !element.querySelector(".left-section")) {
      const inner = element.querySelector(".becon-section-yellow") || element;
      const cell = document.createElement("div");
      const flow = [...inner.querySelectorAll("h1, h2, h3, h4, h5, h6, p, ul, ol, img")].filter((n) => !n.parentElement.closest("p, ul, ol, h1, h2, h3, h4, h5, h6"));
      (flow.length ? flow : [...inner.childNodes]).forEach((n) => cell.append(n));
      if (cell.textContent.trim() || cell.querySelector("img")) cells.push([cell]);
      inContent = true;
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
    const name = inContent ? "alert-banner (orange)" : "alert-banner";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/breadcrumbs.js
  function parse2(element, { document }) {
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
  function clean(t) {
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
      a.textContent = clean(text);
      h.append(a);
    } else {
      h.textContent = clean(text);
    }
    return h;
  }
  function makePara(document, text) {
    const p = document.createElement("p");
    p.textContent = clean(text);
    return p;
  }
  function imageOf(document, unit) {
    const img = unit.querySelector("img");
    if (!img || !img.getAttribute("src")) return "";
    const out = document.createElement("img");
    out.src = img.getAttribute("src");
    out.alt = img.getAttribute("alt") || "";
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
      if (!clean(n.textContent) && !n.querySelector("img")) return;
      if (n.tagName === "P" && n.querySelector("img") && !clean(n.textContent)) return;
      nodes.push(n);
    });
    return nodes;
  }
  function relatedLinkRows(document, element) {
    return [...element.querySelectorAll("a.be-related-link")].map((a) => {
      const title = a.querySelector(".headline, h1, h2, h3, h4, h5, h6");
      const desc = a.querySelector(".desc, p");
      const body = [makeHeading(document, "h4", title ? title.textContent : a.textContent, usableHref(a))];
      if (desc && clean(desc.textContent)) body.push(makePara(document, desc.textContent));
      return [imageOf(document, a), body];
    });
  }
  function mayoRows(document, element) {
    return [...element.querySelectorAll(".mayo-card")].filter(notCloned).map((card) => {
      const t = card.querySelector(".mayo-title") || card.querySelector(".mayo-heading");
      const a = card.querySelector(".mayo-title a[href]") || card.querySelector(".mayo-heading a[href]");
      const body = [makeHeading(document, "h3", t ? t.textContent : "", usableHref(a))];
      const abs = card.querySelector(".mayo-abstract");
      if (abs && clean(abs.textContent)) body.push(makePara(document, abs.textContent));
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
        if (!clean(n.textContent)) return;
        body.push(n.tagName === "UL" || n.tagName === "OL" || n.tagName === "P" ? n : makePara(document, n.textContent));
      });
      unit.querySelectorAll("a.button, a.qbutton").forEach((btn) => {
        if (!body.some((x) => x.contains && x.contains(btn))) body.push(btn);
      });
      return [imageOf(document, unit), body];
    });
  }
  function columnRows(document, element) {
    const cols = [...element.querySelectorAll(".wpb_column")].filter((c) => !c.querySelector(".wpb_column")).filter((c) => clean(c.textContent) || c.querySelector(MEDIA_SEL));
    if (!cols.length) return [];
    const isMediaOnly = (c) => !clean(c.textContent) && c.querySelector(MEDIA_SEL);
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
  function parse3(element, { document }) {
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
    const img = document.createElement("img");
    img.src = i.getAttribute("src");
    img.alt = i.getAttribute("alt") || "";
    return img;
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
  function parse5(element, { document }) {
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

  // tools/importer/parsers/location-cards.js
  function clean3(t) {
    return (t || "").replace(/\s+/g, " ").trim();
  }
  function link(document, href, text) {
    const a = document.createElement("a");
    a.href = href;
    a.textContent = clean3(text) || href;
    return a;
  }
  function para(document, child) {
    const p = document.createElement("p");
    p.append(child);
    return p;
  }
  function cardRow(document, card) {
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
      if (a && a.getAttribute("href") !== "#") h.append(link(document, a.getAttribute("href"), a.textContent));
      else h.textContent = clean3(title.textContent);
      body.push(h);
    }
    const street = card.querySelector(".location-subtitle-address");
    if (street && clean3(street.textContent)) {
      const h = document.createElement("h4");
      h.textContent = clean3(street.textContent);
      body.push(h);
    }
    const hours = card.querySelector(".location-hours");
    if (hours && clean3(hours.textContent)) {
      const p = document.createElement("p");
      p.textContent = clean3(hours.textContent);
      body.push(p);
    }
    const phone = card.querySelector(".location-phone a[href]");
    if (phone) body.push(para(document, link(document, phone.getAttribute("href"), phone.textContent)));
    const address = card.querySelector(".location-address");
    if (address && clean3(address.textContent)) {
      const src = address.querySelector("a") || address;
      const p = document.createElement("p");
      [...src.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          if (clean3(n.textContent)) p.append(n.textContent.replace(/\s+/g, " "));
        } else if (n.tagName === "BR") {
          p.append(document.createElement("br"));
        } else if (n.tagName !== "I") {
          p.append(clean3(n.textContent));
        }
      });
      body.push(p);
    }
    const cta = card.querySelector(".location-directions a[href]");
    if (cta && cta.getAttribute("href") !== "#") body.push(para(document, link(document, cta.getAttribute("href"), cta.textContent || "Learn More")));
    return [image3, body];
  }
  function parse6(element, { document }) {
    const cards = [...element.querySelectorAll(".card")].filter((c) => !c.classList.contains("slick-cloned") && !c.closest(".slick-cloned")).filter((c) => c.querySelector(".location-title, .card-body"));
    if (!cards.length) {
      element.querySelectorAll("iframe[src]").forEach((f) => {
        let src = f.getAttribute("src");
        if (src.startsWith("//")) src = `https:${src}`;
        f.replaceWith(para(document, link(document, src, src)));
      });
      return;
    }
    const cells = [
      ["API Key", ""],
      ["Experience Key", ""],
      ["Vertical Key", ""],
      ...cards.map((c) => cardRow(document, c))
    ];
    const block = WebImporter.Blocks.createBlock(document, { name: "location-cards", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cta-callout.js
  var BLOCK_SEL2 = "h1, h2, h3, h4, h5, h6, p, ul, ol, blockquote, table";
  var ICON_SEL = 'i.fa, i[class*="fa-"], script, style';
  function clean4(t) {
    return (t || "").replace(/[\s ]+/g, " ").trim();
  }
  function buttonParagraph(document, a) {
    const p = document.createElement("p");
    const link4 = document.createElement("a");
    link4.href = a.getAttribute("href");
    link4.textContent = clean4(a.textContent);
    p.append(link4);
    return p;
  }
  function splitParagraph(document, p) {
    const lines = [[]];
    [...p.childNodes].forEach((n) => {
      if (n.nodeType === 1 && n.tagName === "BR") lines.push([]);
      else lines[lines.length - 1].push(n);
    });
    const nonEmpty = lines.filter((l) => l.some((n) => clean4(n.textContent)));
    if (nonEmpty.length < 2) return null;
    const soleLink = (l) => {
      const els = l.filter((n) => n.nodeType === 1 || clean4(n.textContent));
      return els.length === 1 && els[0].nodeType === 1 && els[0].matches("a[href]") ? els[0] : null;
    };
    if (!nonEmpty.some(soleLink)) return null;
    const out = [];
    let text = null;
    nonEmpty.forEach((l) => {
      const a = soleLink(l);
      if (a) {
        text = null;
        out.push(buttonParagraph(document, a));
        return;
      }
      if (!text) {
        text = document.createElement("p");
        out.push(text);
      } else {
        text.append(document.createElement("br"));
      }
      l.forEach((n) => text.append(n));
    });
    return out;
  }
  function handleBlock(document, el, out) {
    el.querySelectorAll(ICON_SEL).forEach((i) => i.remove());
    if (!clean4(el.textContent) && !el.querySelector("img")) return;
    if (el.tagName === "P") {
      const links = el.querySelectorAll("a[href]");
      if (links.length === 1 && clean4(el.textContent) === clean4(links[0].textContent)) {
        out.push(buttonParagraph(document, links[0]));
        return;
      }
      const split = splitParagraph(document, el);
      if (split) {
        out.push(...split);
        return;
      }
    }
    out.push(el);
  }
  function collect(document, root) {
    const out = [];
    const walk = (node) => {
      [...node.children].forEach((el) => {
        if (["SCRIPT", "STYLE", "NOSCRIPT"].includes(el.tagName)) return;
        if (el.matches(BLOCK_SEL2)) {
          handleBlock(document, el, out);
          return;
        }
        if (el.matches("div.ind-tile, div.up-tile > div")) {
          el.querySelectorAll(ICON_SEL).forEach((i) => i.remove());
          const links = [...el.querySelectorAll("a[href]")].filter((a) => clean4(a.textContent));
          if (links.length) links.forEach((a) => out.push(buttonParagraph(document, a)));
          else if (el.querySelector(BLOCK_SEL2)) walk(el);
          else if (clean4(el.textContent)) {
            const p = document.createElement("p");
            p.textContent = clean4(el.textContent);
            out.push(p);
          }
          return;
        }
        if (el.matches("a[href]")) {
          el.querySelectorAll(ICON_SEL).forEach((i) => i.remove());
          if (clean4(el.textContent)) out.push(buttonParagraph(document, el));
          return;
        }
        if (el.tagName === "DIV" && !el.querySelector(`${BLOCK_SEL2}, a, img, div`) && clean4(el.textContent)) {
          const p = document.createElement("p");
          p.textContent = clean4(el.textContent);
          out.push(p);
          return;
        }
        walk(el);
      });
    };
    walk(root);
    return out;
  }
  function parse7(element, { document }) {
    const content = collect(document, element);
    if (!content.length) return;
    const block = WebImporter.Blocks.createBlock(document, { name: "cta-callout", cells: [[content]] });
    element.replaceWith(block);
  }

  // tools/importer/parsers/photo-gallery.js
  function clean5(t) {
    return (t || "").replace(/[\s ]+/g, " ").trim();
  }
  function imageSrc(img) {
    const attr = (n) => {
      const v = img.getAttribute(n);
      return v && !/^data:/.test(v) ? v.trim() : "";
    };
    const direct = attr("src") || attr("data-src") || attr("data-lazy-src") || attr("data-original");
    if (direct) return direct;
    const set = attr("srcset") || attr("data-srcset") || attr("data-lazy-srcset");
    if (!set) return "";
    const candidates = set.split(",").map((c) => {
      const [url, d] = c.trim().split(/\s+/);
      return { url, w: parseFloat(d) || 0 };
    }).filter((c) => c.url);
    candidates.sort((a, b) => b.w - a.w);
    return candidates.length ? candidates[0].url : "";
  }
  function isImageFile(href) {
    return /\.(jpe?g|png|gif|webp|avif|svg)(\?.*)?$/i.test(href || "");
  }
  function parse8(element, { document }) {
    let items = [...element.querySelectorAll(".qode-aig-image")];
    if (!items.length) {
      items = [...element.querySelectorAll("figure, .gallery-item")].filter((i) => i.querySelector("img"));
    }
    if (!items.length) items = [...element.querySelectorAll("img")];
    const cells = [];
    items.forEach((item) => {
      const imgs = item.matches("img") ? [item] : [...item.querySelectorAll("img")];
      imgs.forEach((src, i) => {
        const url = imageSrc(src);
        if (!url) return;
        const img = document.createElement("img");
        img.src = url;
        img.alt = src.getAttribute("alt") || src.getAttribute("title") || "";
        const caption = [];
        if (i === imgs.length - 1 && !item.matches("img")) {
          const capEl = item.querySelector(".qode-aig-image-caption, .qode-aig-title, .aig-gallery-hover, figcaption, .wp-caption-text, .gallery-caption");
          const capText = clean5(capEl && capEl.textContent);
          if (capText) {
            const p = document.createElement("p");
            p.textContent = capText;
            caption.push(p);
          }
          const link4 = item.querySelector("a[href]");
          const href = link4 && link4.getAttribute("href");
          if (href && !href.startsWith("#") && !isImageFile(href) && !/^javascript:/i.test(href)) {
            const p = document.createElement("p");
            const a = document.createElement("a");
            a.href = href;
            a.textContent = clean5(link4.textContent) || capText || href;
            p.append(a);
            caption.push(p);
          }
        }
        cells.push([img, caption.length ? caption : ""]);
      });
    });
    if (!cells.length) return;
    if (cells.every((r) => r[1] === "")) cells.forEach((r) => r.pop());
    const name = element.matches(".qode-advanced-image-gallery") ? "photo-gallery (alt)" : "photo-gallery";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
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
  function parse9(element, { document }) {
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

  // tools/importer/parsers/cards-provider.js
  function clean6(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }
  function para2(document, ...nodes) {
    const p = document.createElement("p");
    nodes.forEach((n, i) => {
      if (i > 0 && typeof nodes[i - 1] !== "string" && typeof n !== "string") p.append(" ");
      p.append(n);
    });
    return p;
  }
  function link2(document, href, text) {
    const a = document.createElement("a");
    a.href = href;
    a.textContent = clean6(text);
    return a;
  }
  function cardRow2(document, card) {
    const srcImg = card.querySelector(".provider-photo img");
    let photo = "";
    if (srcImg && srcImg.getAttribute("src")) {
      const img = document.createElement("img");
      img.src = srcImg.getAttribute("src");
      img.alt = srcImg.getAttribute("alt") || "";
      photo = img;
    }
    const body = [];
    const nameEl = card.querySelector(".provider-name");
    if (nameEl) {
      const h = document.createElement("h3");
      const a = nameEl.querySelector("a[href]");
      if (a) h.append(link2(document, a.getAttribute("href"), a.textContent));
      else h.textContent = clean6(nameEl.textContent);
      body.push(h);
    }
    const services = [...card.querySelectorAll(".provider-service")].map((s) => clean6(s.textContent)).filter(Boolean);
    if (services.length) body.push(para2(document, services.join(", ")));
    const practice = card.querySelector(".provider-location-practice");
    if (practice && clean6(practice.textContent)) {
      const strong = document.createElement("strong");
      strong.textContent = clean6(practice.textContent);
      body.push(para2(document, strong));
    }
    const ratingNum = card.querySelector(".ratings-number");
    const ratingCount = card.querySelector(".ratings-count");
    if (ratingNum && clean6(ratingNum.textContent)) {
      const count = clean6(ratingCount ? ratingCount.textContent : "").replace(/[()]/g, "");
      body.push(para2(document, count ? `${clean6(ratingNum.textContent)} (${count})` : clean6(ratingNum.textContent)));
    }
    card.querySelectorAll(".provider-accepting-new-patients, .provider-video-visit, .provider-telehealth").forEach((s) => {
      const t = clean6(s.textContent);
      if (t) body.push(para2(document, t));
    });
    const address = card.querySelector(".location-address");
    if (address && clean6(address.textContent)) {
      const a = address.querySelector("a") || address;
      const p = document.createElement("p");
      [...a.childNodes].forEach((n) => {
        if (n.nodeType === 3) p.append(clean6(n.textContent) ? `${n.textContent.replace(/\s+/g, " ")}` : "");
        else if (n.tagName === "BR") p.append(document.createElement("br"));
        else p.append(clean6(n.textContent));
      });
      if (p.lastChild && p.lastChild.tagName === "BR") p.lastChild.remove();
      body.push(p);
    }
    const links = [];
    const dir = card.querySelector(".location-get-directions a[href]");
    if (dir) links.push(link2(document, dir.getAttribute("href"), dir.textContent || "Get Directions"));
    const ins = card.querySelector(".insurances a[href]");
    if (ins) links.push(link2(document, ins.getAttribute("href"), ins.textContent || "Insurance"));
    if (links.length) {
      const p = document.createElement("p");
      links.forEach((l, i) => {
        if (i > 0) p.append(" | ");
        p.append(l);
      });
      body.push(p);
    }
    const ctaSrc = card.querySelector(".provider-cta a[href]");
    const cta = ctaSrc ? link2(document, ctaSrc.getAttribute("href"), ctaSrc.textContent) : "";
    return [photo, body, cta];
  }
  function parse10(element, { document }) {
    let cards;
    if (element.classList.contains("yext-provider-card")) {
      if (!element.isConnected || !element.parentElement) return;
      cards = [...element.parentElement.children].filter((c) => c.classList.contains("yext-provider-card"));
      if (cards[0] !== element) return;
      cards.slice(1).forEach((c) => c.remove());
    } else {
      cards = [...element.querySelectorAll(".yext-provider-card")];
    }
    cards = cards.filter((c) => !c.classList.contains("slick-cloned") && !c.closest(".slick-cloned"));
    if (!cards.length) {
      return;
    }
    const cells = cards.map((card) => cardRow2(document, card));
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-provider", cells });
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

  // tools/importer/parsers/event-details.js
  function clean8(t) {
    return (t || "").replace(/\s+/g, " ").trim();
  }
  function linkEl(document, href, text) {
    const a = document.createElement("a");
    a.href = href;
    a.textContent = clean8(text) || href;
    return a;
  }
  function valueOf(document, dd) {
    const links = [...dd.querySelectorAll("a[href]")];
    if (links.length === 1 && clean8(links[0].textContent) === clean8(dd.textContent)) {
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
      const parts = [...dd.querySelectorAll(".tribe-street-address, .tribe-locality, .tribe-region, .tribe-postal-code, .tribe-country-name")].map((x) => clean8(x.textContent)).filter(Boolean);
      p.textContent = parts.length ? parts.join(", ") : clean8(dd.textContent);
      return p;
    }
    return clean8(dd.textContent);
  }
  function groupLabel(group) {
    const cls = group.className || "";
    if (/venue/.test(cls)) return "venue";
    if (/organizer/.test(cls)) return "organizer";
    return "details";
  }
  function normalizeLabel(raw, groupType, dd) {
    const label = clean8(raw).replace(/:$/, "");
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
    if (prev) rows.push(["Previous", linkEl(document, prev.getAttribute("href"), clean8(prev.textContent).replace(/^«\s*/, ""))]);
    if (next) rows.push(["Next", linkEl(document, next.getAttribute("href"), clean8(next.textContent).replace(/\s*»$/, ""))]);
    return rows;
  }
  function parse12(element, { document }) {
    const cells = [];
    const title = element.querySelector(".tribe-events-single-event-title");
    if (title && clean8(title.textContent)) {
      const h = document.createElement("h1");
      h.textContent = clean8(title.textContent);
      cells.push([h, ""]);
    }
    const featured = element.querySelector(".tribe-events-event-image img[src]");
    if (featured) {
      const img = document.createElement("img");
      img.src = featured.getAttribute("src");
      img.alt = featured.getAttribute("alt") || "";
      cells.push([img, ""]);
    }
    const meta = metaRows(document, element);
    if (!meta.some((r) => r[0] === "Date")) {
      const schedule = element.querySelector(".tribe-events-schedule h2, .tribe-events-schedule .tribe-event-date-start");
      if (schedule && clean8(schedule.textContent)) cells.push(["Date", clean8(schedule.textContent)]);
      const cost = element.querySelector(".tribe-events-schedule .tribe-events-cost");
      if (cost && clean8(cost.textContent) && !meta.some((r) => r[0] === "Cost")) cells.push(["Cost", clean8(cost.textContent)]);
    }
    cells.push(...meta);
    const reg = [...element.querySelectorAll("a[href]")].find((a) => /regist|sign up|rsvp|tickets/i.test(a.textContent) && !a.closest(".tribe-events-c-nav, .tribe-events-nav-pagination"));
    if (reg && !cells.some((r) => r[0] === "Register")) cells.push(["Register", linkEl(document, reg.getAttribute("href"), reg.textContent)]);
    cells.push(...navRows(document, element));
    if (!cells.length) return;
    const block = WebImporter.Blocks.createBlock(document, { name: "event-details", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/table.js
  var BLOCK_TAGS = "p, ul, ol, h1, h2, h3, h4, h5, h6, div, blockquote";
  function clean9(t) {
    return (t || "").replace(/[\s ]+/g, " ").trim();
  }
  function sourceRows(table) {
    const own = (sel) => [...table.querySelectorAll(sel)].filter((tr) => tr.closest("table") === table);
    return [
      ...own(":scope > thead > tr"),
      ...own(":scope > tbody > tr, :scope > tr"),
      ...own(":scope > tfoot > tr")
    ];
  }
  function cellsOf(tr) {
    return [...tr.children].filter((c) => c.matches("td, th"));
  }
  function isBoldCell(cell) {
    const text = clean9(cell.textContent);
    if (!text) return true;
    const bold = [...cell.querySelectorAll("strong, b")].filter((b) => !b.parentElement.closest("strong, b")).map((b) => clean9(b.textContent)).join(" ");
    return clean9(bold) === text;
  }
  function isHeaderRow(tr) {
    const cells = cellsOf(tr);
    if (!cells.length) return false;
    if (cells.every((c) => c.tagName === "TH")) return true;
    return cells.some((c) => clean9(c.textContent)) && cells.every(isBoldCell);
  }
  function cellContent(document, cell, header) {
    cell.querySelectorAll("script, style").forEach((n) => n.remove());
    if (header) {
      cell.querySelectorAll("strong, b").forEach((b) => {
        if (clean9(b.textContent) === clean9(cell.textContent)) b.replaceWith(...b.childNodes);
      });
    }
    const hasBlocks = [...cell.children].some((c) => c.matches(BLOCK_TAGS));
    if (!hasBlocks) {
      if (!clean9(cell.textContent) && !cell.querySelector("img")) return "";
      return [...cell.childNodes];
    }
    const out = [];
    let run = null;
    [...cell.childNodes].forEach((n) => {
      if (n.nodeType === 1 && n.matches(BLOCK_TAGS)) {
        run = null;
        if (clean9(n.textContent) || n.querySelector("img")) out.push(n);
        return;
      }
      if (n.nodeType === 1 && n.tagName === "BR") {
        run = null;
        return;
      }
      if (!run) {
        if (n.nodeType === 3 && !clean9(n.textContent)) return;
        run = document.createElement("p");
        out.push(run);
      }
      run.append(n);
    });
    const kept = out.filter((p) => clean9(p.textContent) || p.querySelector("img"));
    return kept.length ? kept : "";
  }
  function parse13(element, { document }) {
    const table = element.matches("table") ? element : element.querySelector("table");
    if (!table) return;
    const trs = sourceRows(table);
    if (!trs.length) return;
    const header = trs.length === 1 || isHeaderRow(trs[0]);
    const grid = [];
    const pending = [];
    trs.forEach((tr, r) => {
      const row2 = [];
      let col = 0;
      const skipSpanned = () => {
        while (pending[col] > 0) {
          row2[col] = "";
          pending[col] -= 1;
          col += 1;
        }
      };
      cellsOf(tr).forEach((cell) => {
        skipSpanned();
        const span = Math.max(1, parseInt(cell.getAttribute("colspan"), 10) || 1);
        const rspan = Math.max(1, parseInt(cell.getAttribute("rowspan"), 10) || 1);
        row2[col] = cellContent(document, cell, header && r === 0);
        for (let i = 0; i < span; i += 1) {
          if (i > 0) row2[col + i] = "";
          if (rspan > 1) pending[col + i] = rspan - 1;
        }
        col += span;
      });
      skipSpanned();
      grid.push(row2);
    });
    const width = Math.max(...grid.map((r) => r.length));
    if (!width) return;
    const cells = grid.map((r) => Array.from({ length: width }, (_, i) => r[i] === void 0 ? "" : r[i])).filter((r, i) => i === 0 || r.some((c) => c !== ""));
    const caption = table.querySelector(":scope > caption");
    if (caption && clean9(caption.textContent)) {
      const p = document.createElement("p");
      p.append(...caption.childNodes);
      element.before(p);
    }
    const name = header ? "table" : "table (no-header)";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-tiles.js
  var BLOCK_SEL3 = "h1, h2, h3, h4, h5, h6, p, ul, ol, blockquote, table, hr";
  function clean10(t) {
    return (t || "").replace(/[\s ]+/g, " ").trim();
  }
  function image2(document, i) {
    const img = document.createElement("img");
    img.src = i.getAttribute("src") || i.getAttribute("data-src") || "";
    img.alt = i.getAttribute("alt") || "";
    return img;
  }
  function tileContent(document, tile) {
    const out = [];
    const walk = (node) => {
      [...node.children].forEach((el) => {
        if (["SCRIPT", "STYLE", "NOSCRIPT"].includes(el.tagName)) return;
        if (el.matches("img")) {
          if (el.getAttribute("src") || el.getAttribute("data-src")) out.push(image2(document, el));
          return;
        }
        if (el.matches("iframe, video")) {
          const source = el.querySelector("source[src]");
          const src = el.getAttribute("src") || el.getAttribute("data-src") || source && source.getAttribute("src");
          if (src) {
            const p = document.createElement("p");
            const a = document.createElement("a");
            a.href = src.startsWith("//") ? `https:${src}` : src;
            a.textContent = a.href;
            p.append(a);
            out.push(p);
          }
          return;
        }
        if (el.matches(BLOCK_SEL3)) {
          if (el.tagName === "HR" || clean10(el.textContent) || el.querySelector("img")) out.push(el);
          return;
        }
        if (el.matches("a[href]") && clean10(el.textContent)) {
          const p = document.createElement("p");
          const a = document.createElement("a");
          a.href = el.getAttribute("href");
          a.textContent = clean10(el.textContent);
          p.append(a);
          out.push(p);
          return;
        }
        if (el.tagName === "DIV" && !el.querySelector(`${BLOCK_SEL3}, img, iframe, video, a, div`) && clean10(el.textContent)) {
          const p = document.createElement("p");
          p.textContent = clean10(el.textContent);
          out.push(p);
          return;
        }
        walk(el);
      });
    };
    walk(tile);
    return out;
  }
  function parse14(element, { document }) {
    const root = element.matches(".mission-grid-container") ? element : element.querySelector(".mission-grid-container") || element;
    let tiles = [...root.querySelectorAll(":scope > .mission-grid-tile")];
    if (!tiles.length) tiles = [...root.querySelectorAll(".mission-grid-tile")];
    if (!tiles.length) tiles = [...root.children].filter((c) => c.tagName === "DIV");
    const tileCells = tiles.map((t) => ({ el: t, content: tileContent(document, t) })).filter((t) => t.content.length);
    if (!tileCells.length) {
      const all = tileContent(document, root);
      if (!all.length) return;
      tileCells.push({ el: root, content: all });
    }
    const rows = [];
    let rest = tileCells;
    const first = tileCells[0];
    if (tileCells.length === 1 || first.el.classList.contains("mission-tile") || tileCells.length % 2 === 1) {
      rows.push([first.content, ""]);
      rest = tileCells.slice(1);
    }
    for (let i = 0; i < rest.length; i += 2) {
      rows.push([rest[i].content, rest[i + 1] ? rest[i + 1].content : ""]);
    }
    const block = WebImporter.Blocks.createBlock(document, { name: "columns-tiles", cells: rows });
    element.replaceWith(block);
  }

  // tools/importer/parsers/embed-video.js
  function clean11(t) {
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
  function parse15(element, { document }) {
    const media = mediaSource(element);
    if (!media) return;
    const mediaWrap = media.closest(".wpb_video_widget, .wpb_raw_code, .wpb_raw_html") || media;
    const before2 = [];
    const after2 = [];
    const seen = [];
    element.querySelectorAll("h1, h2, h3, h4, h5, h6, p, ul, ol, a.button").forEach((n) => {
      if (mediaWrap.contains(n)) return;
      if (seen.some((x) => x.contains(n))) return;
      if (!clean11(n.textContent)) return;
      seen.push(n);
      const isBefore = n.compareDocumentPosition(mediaWrap) & 4;
      (isBefore ? before2 : after2).push(n);
    });
    const posterSrc = [...element.querySelectorAll("img[src]")].find((i) => !seen.some((x) => x.contains(i)));
    const mediaCell = [];
    if (posterSrc) {
      const img = document.createElement("img");
      img.src = posterSrc.getAttribute("src");
      img.alt = posterSrc.getAttribute("alt") || "";
      mediaCell.push(img);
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
    const isBoxed = !isBackground && element.matches(".service-detail-row") && after2.length && !before2.length;
    let name = "embed-video";
    if (isBackground) name = "embed-video (background)";
    else if (isBoxed) name = "embed-video (boxed)";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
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
        const para3 = doc.createElement("p");
        wrap.replaceWith(para3);
        para3.append(wrap);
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
      // sidebar mobile toggle (display:none on desktop; EDS stacks the sidebar on mobile instead)
      "a.btnSidebar",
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
      document.querySelectorAll("span.__eae_cssd").forEach((span) => {
        span.replaceWith(document.createTextNode(Array.from(span.textContent).reverse().join("")));
      });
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
      if (section.style === "sidebar" && !el.textContent.trim()) return;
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

  // tools/importer/import-sidebar-content-page.js
  var PAGE_TEMPLATE = {
    "name": "sidebar-content-page",
    "urls": [
      "https://www.beaconhealthsystem.org/20068-2/",
      "https://www.beaconhealthsystem.org/achievements-accomplishments-and-accolades-in-2018/",
      "https://www.beaconhealthsystem.org/acute-care/",
      "https://www.beaconhealthsystem.org/adult-inpatient-mental-health-care/",
      "https://www.beaconhealthsystem.org/advance-directives/",
      "https://www.beaconhealthsystem.org/alert/",
      "https://www.beaconhealthsystem.org/anxiety/",
      "https://www.beaconhealthsystem.org/arthritis/",
      "https://www.beaconhealthsystem.org/associate-resources/",
      "https://www.beaconhealthsystem.org/associate-resources/health/",
      "https://www.beaconhealthsystem.org/athletic-trainers/",
      "https://www.beaconhealthsystem.org/back-and-spine-care/",
      "https://www.beaconhealthsystem.org/balloon-sinuplasty/",
      "https://www.beaconhealthsystem.org/beacon-academy/",
      "https://www.beaconhealthsystem.org/beacon-allegan-volunteers/",
      "https://www.beaconhealthsystem.org/beacon-cancer-care-support-team/",
      "https://www.beaconhealthsystem.org/beacon-connected-care/for-employers/",
      "https://www.beaconhealthsystem.org/beacon-connected-care/scheduled-visits/",
      "https://www.beaconhealthsystem.org/beacon-connected-care/troubleshooting/",
      "https://www.beaconhealthsystem.org/beacon-dowagiac-volunteer-information/",
      "https://www.beaconhealthsystem.org/beacon-home-care-pharmacy/",
      "https://www.beaconhealthsystem.org/beacon-kalamazoo-birthing-center/",
      "https://www.beaconhealthsystem.org/beacon-kalamazoo-birthing-center/virtual-tour/",
      "https://www.beaconhealthsystem.org/beacon-kalamazoo-volunteers/",
      "https://www.beaconhealthsystem.org/beacon-medical-group-missed-appointment-policy/",
      "https://www.beaconhealthsystem.org/beacon-pharmacy-services/",
      "https://www.beaconhealthsystem.org/beacon-specialty-pharmacy-services/",
      "https://www.beaconhealthsystem.org/behavioral-health-conditions/",
      "https://www.beaconhealthsystem.org/behavioral-health-education-and-resources/",
      "https://www.beaconhealthsystem.org/benefits-contact-information/",
      "https://www.beaconhealthsystem.org/blog/breastfeeding/",
      "https://www.beaconhealthsystem.org/blog/clase-en-espanol/",
      "https://www.beaconhealthsystem.org/blog/maternity-center-tours/",
      "https://www.beaconhealthsystem.org/blood-cancer-care/",
      "https://www.beaconhealthsystem.org/bone-and-joint-conditions/",
      "https://www.beaconhealthsystem.org/bone-density/",
      "https://www.beaconhealthsystem.org/bone-oncology-care/",
      "https://www.beaconhealthsystem.org/bone-oncology-care/bone-cyst/",
      "https://www.beaconhealthsystem.org/bone-oncology-care/chondroma/",
      "https://www.beaconhealthsystem.org/bone-oncology-care/osteochondroma/",
      "https://www.beaconhealthsystem.org/brain-injury-intensive-outpatient-program/",
      "https://www.beaconhealthsystem.org/breast-care-education-and-resources/",
      "https://www.beaconhealthsystem.org/breast-care-services-and-procedures/",
      "https://www.beaconhealthsystem.org/breast-care/",
      "https://www.beaconhealthsystem.org/breastfeeding-services/",
      "https://www.beaconhealthsystem.org/business-services/",
      "https://www.beaconhealthsystem.org/business-services/correctional-health-care-staffing/",
      "https://www.beaconhealthsystem.org/business-services/occupational-health/",
      "https://www.beaconhealthsystem.org/business-services/school-nursing/",
      "https://www.beaconhealthsystem.org/cancer-care-at-beacon-what-to-expect/",
      "https://www.beaconhealthsystem.org/cancer-care-resources/",
      "https://www.beaconhealthsystem.org/cancer-care/three-ways-to-support-a-cancer-patient/",
      "https://www.beaconhealthsystem.org/cancer-education-and-resources/",
      "https://www.beaconhealthsystem.org/cancer-publications/",
      "https://www.beaconhealthsystem.org/cancer-research/",
      "https://www.beaconhealthsystem.org/cancer-services/",
      "https://www.beaconhealthsystem.org/cancer-treatment-specialties/",
      "https://www.beaconhealthsystem.org/cardiac-therapy/",
      "https://www.beaconhealthsystem.org/cardiopulmonary-rehabilitation/",
      "https://www.beaconhealthsystem.org/cardiovascular-testing/",
      "https://www.beaconhealthsystem.org/care-coordination/",
      "https://www.beaconhealthsystem.org/childbirth-classes/",
      "https://www.beaconhealthsystem.org/childbirth-e-class/",
      "https://www.beaconhealthsystem.org/common-orthopedic-conditions/",
      "https://www.beaconhealthsystem.org/community-hospital-of-bremen-volunteers/",
      "https://www.beaconhealthsystem.org/community-support-request-form/",
      "https://www.beaconhealthsystem.org/computed-tomography-ct-scans/",
      "https://www.beaconhealthsystem.org/concussion-clinic/",
      "https://www.beaconhealthsystem.org/concussions/",
      "https://www.beaconhealthsystem.org/contact-us/",
      "https://www.beaconhealthsystem.org/courier-services/",
      "https://www.beaconhealthsystem.org/ct-pet-scan/",
      "https://www.beaconhealthsystem.org/ct-scan/",
      "https://www.beaconhealthsystem.org/da-vinci-robotic-surgery/",
      "https://www.beaconhealthsystem.org/depression-services/",
      "https://www.beaconhealthsystem.org/dexa-scans-bone-density/",
      "https://www.beaconhealthsystem.org/diabetes-care/",
      "https://www.beaconhealthsystem.org/dining-options/",
      "https://www.beaconhealthsystem.org/disclaimers/",
      "https://www.beaconhealthsystem.org/discounts/",
      "https://www.beaconhealthsystem.org/elbow-care/",
      "https://www.beaconhealthsystem.org/elkhart-general-center-for-women-and-children/",
      "https://www.beaconhealthsystem.org/elkhart-general-childbirth-classes/",
      "https://www.beaconhealthsystem.org/elkhart-general-volunteer-faq/",
      "https://www.beaconhealthsystem.org/elkhart-general-volunteer-orientation-dates/",
      "https://www.beaconhealthsystem.org/elkhart-general-volunteer-requirements/",
      "https://www.beaconhealthsystem.org/elkhart-general-volunteer-service-areas/",
      "https://www.beaconhealthsystem.org/emergency-education-and-resources/",
      "https://www.beaconhealthsystem.org/flu-clinic-dates-and-locations/",
      "https://www.beaconhealthsystem.org/foot-and-ankle-care/",
      "https://www.beaconhealthsystem.org/foot-ankle-care/",
      "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/",
      "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/disability/",
      "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/education/",
      "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/retirement/",
      "https://www.beaconhealthsystem.org/fractures/",
      "https://www.beaconhealthsystem.org/genetic-counseling/",
      "https://www.beaconhealthsystem.org/gift-shops/",
      "https://www.beaconhealthsystem.org/gynecologic-cancer-care/",
      "https://www.beaconhealthsystem.org/gynecologic-oncology/",
      "https://www.beaconhealthsystem.org/gynecology/",
      "https://www.beaconhealthsystem.org/hand-wrist-and-elbow-care/",
      "https://www.beaconhealthsystem.org/hand-wrist-and-elbow-care/mallet-finger/",
      "https://www.beaconhealthsystem.org/hand-wrist-care/",
      "https://www.beaconhealthsystem.org/hello-world/",
      "https://www.beaconhealthsystem.org/hip-care/",
      "https://www.beaconhealthsystem.org/hip-care/hip-fracture-education/",
      "https://www.beaconhealthsystem.org/hip-care/snapping-hip/",
      "https://www.beaconhealthsystem.org/homecare-and-hospice-services/",
      "https://www.beaconhealthsystem.org/hospital-chargemaster/",
      "https://www.beaconhealthsystem.org/hospital-price-transparency-and-price-estimator-tool/",
      "https://www.beaconhealthsystem.org/hospitalist-program/",
      "https://www.beaconhealthsystem.org/hospitals/",
      "https://www.beaconhealthsystem.org/how-balloon-sinuplasty-technology-works/",
      "https://www.beaconhealthsystem.org/hybrid-operating-suites/",
      "https://www.beaconhealthsystem.org/indiana-inpatient-palliative-care/",
      "https://www.beaconhealthsystem.org/information-about-nondiscrimination-and-accessibility-to-quality-health-care/",
      "https://www.beaconhealthsystem.org/inpatient-mental-health-care-for-adolescents/",
      "https://www.beaconhealthsystem.org/inpatient-rehabilitation/",
      "https://www.beaconhealthsystem.org/interventional-psychiatric-treatments/",
      "https://www.beaconhealthsystem.org/joint-replacement/",
      "https://www.beaconhealthsystem.org/ketamine-therapy/",
      "https://www.beaconhealthsystem.org/kidney-health/",
      "https://www.beaconhealthsystem.org/knee-care/",
      "https://www.beaconhealthsystem.org/language-interpreters/",
      "https://www.beaconhealthsystem.org/leadership/",
      "https://www.beaconhealthsystem.org/library/terms-of-use/",
      "https://www.beaconhealthsystem.org/life-insurance/",
      "https://www.beaconhealthsystem.org/lung-cancer-care/",
      "https://www.beaconhealthsystem.org/maternal-transport/",
      "https://www.beaconhealthsystem.org/maternity/",
      "https://www.beaconhealthsystem.org/mayo-clinic-care-network/",
      "https://www.beaconhealthsystem.org/measles-resources/",
      "https://www.beaconhealthsystem.org/medical-nutrition-therapy/",
      "https://www.beaconhealthsystem.org/medical-oncology/",
      "https://www.beaconhealthsystem.org/medical-records/",
      "https://www.beaconhealthsystem.org/memorial-childbirth-center/",
      "https://www.beaconhealthsystem.org/memorial-childbirth-center/tour/",
      "https://www.beaconhealthsystem.org/memorial-childbirth-classes/",
      "https://www.beaconhealthsystem.org/memorial-childbirth-unit/",
      "https://www.beaconhealthsystem.org/memorial-emergency-care-center-and-memorial-leighton-trauma-center/",
      "https://www.beaconhealthsystem.org/memorial-hospital-volunteers/",
      "https://www.beaconhealthsystem.org/memorial-special-care-obstetrics/",
      "https://www.beaconhealthsystem.org/memorial-volunteer-orientation-dates/",
      "https://www.beaconhealthsystem.org/memorial-volunteer-requirements/",
      "https://www.beaconhealthsystem.org/memorial-volunteer-service-areas/",
      "https://www.beaconhealthsystem.org/memorial-volunteers-faqs/",
      "https://www.beaconhealthsystem.org/mental-and-behavioral-health-care/",
      "https://www.beaconhealthsystem.org/michigan-inpatient-palliative-care/",
      "https://www.beaconhealthsystem.org/michigan-outpatient-palliative-care/",
      "https://www.beaconhealthsystem.org/midwifery/",
      "https://www.beaconhealthsystem.org/mini-medical-university-for-teens/",
      "https://www.beaconhealthsystem.org/mission-vision-and-values/",
      "https://www.beaconhealthsystem.org/mother-baby-unit/",
      "https://www.beaconhealthsystem.org/mri-services/",
      "https://www.beaconhealthsystem.org/musculoskeletal-testing/",
      "https://www.beaconhealthsystem.org/neck-and-head-care/",
      "https://www.beaconhealthsystem.org/neurological-rehabilitation/",
      "https://www.beaconhealthsystem.org/neurological-testing/",
      "https://www.beaconhealthsystem.org/news/2017/10/25/healthiest-workplaces/",
      "https://www.beaconhealthsystem.org/news/2018/05/08/beacon-expands-to-deliver-convenient-access/",
      "https://www.beaconhealthsystem.org/news/2018/06/01/notice-of-data-privacy-event/",
      "https://www.beaconhealthsystem.org/non-surgical-weight-loss-options/",
      "https://www.beaconhealthsystem.org/notices/",
      "https://www.beaconhealthsystem.org/nuclear-medicine/",
      "https://www.beaconhealthsystem.org/occupational-nursing/",
      "https://www.beaconhealthsystem.org/occupational-therapy/",
      "https://www.beaconhealthsystem.org/orthopedic-care-at-beacon/",
      "https://www.beaconhealthsystem.org/orthopedic-care-team/",
      "https://www.beaconhealthsystem.org/orthopedic-education-and-resources/",
      "https://www.beaconhealthsystem.org/orthopedic-oncology/",
      "https://www.beaconhealthsystem.org/orthopedic-specialties/",
      "https://www.beaconhealthsystem.org/orthopedic-specialties/shoulder-care/",
      "https://www.beaconhealthsystem.org/orthopedic-trauma-surgery/",
      "https://www.beaconhealthsystem.org/outpatient-rehabilitation-services/",
      "https://www.beaconhealthsystem.org/paid-time-off/",
      "https://www.beaconhealthsystem.org/pain-treatment-options/",
      "https://www.beaconhealthsystem.org/palliative-care/",
      "https://www.beaconhealthsystem.org/paragon-clinics/",
      "https://www.beaconhealthsystem.org/parking/",
      "https://www.beaconhealthsystem.org/patient-care-concerns/",
      "https://www.beaconhealthsystem.org/patient-guide-to-surveys-and-ratings/",
      "https://www.beaconhealthsystem.org/patient-privacy/",
      "https://www.beaconhealthsystem.org/patient-rights-and-responsibilities/",
      "https://www.beaconhealthsystem.org/patient-safety-and-security/",
      "https://www.beaconhealthsystem.org/patients-and-visitors/digital-registration/",
      "https://www.beaconhealthsystem.org/patients-and-visitors/facility-dogs/",
      "https://www.beaconhealthsystem.org/patients-and-visitors/room-service/",
      "https://www.beaconhealthsystem.org/patients-and-visitors/visiting-hours-policies/",
      "https://www.beaconhealthsystem.org/paws-program/",
      "https://www.beaconhealthsystem.org/pediatric-hematology-and-oncology/",
      "https://www.beaconhealthsystem.org/pediatrics-education-and-support/",
      "https://www.beaconhealthsystem.org/physical-therapy/",
      "https://www.beaconhealthsystem.org/physical-therapy/athletic-training-and-physical-therapy-whats-the-difference/",
      "https://www.beaconhealthsystem.org/post-traumatic-stress-disorder/",
      "https://www.beaconhealthsystem.org/psychosis/",
      "https://www.beaconhealthsystem.org/pulmonary-rehabilitation/",
      "https://www.beaconhealthsystem.org/radiation-oncology/",
      "https://www.beaconhealthsystem.org/radiology/",
      "https://www.beaconhealthsystem.org/recreational-therapy/",
      "https://www.beaconhealthsystem.org/rehabilitation-service-locations/",
      "https://www.beaconhealthsystem.org/reportable-events/",
      "https://www.beaconhealthsystem.org/schizophrenia/",
      "https://www.beaconhealthsystem.org/scholarships-and-tuition-reimbursement/",
      "https://www.beaconhealthsystem.org/services/maternity/bremen-obstetrics/",
      "https://www.beaconhealthsystem.org/services/mental-and-behavioral-health-care/attention-deficit-hyperactivity-disorder-adhd/",
      "https://www.beaconhealthsystem.org/services/mental-and-behavioral-health-care/bipolar-disorder/",
      "https://www.beaconhealthsystem.org/services/sports-surgeries/",
      "https://www.beaconhealthsystem.org/shoulder-care/",
      "https://www.beaconhealthsystem.org/sleep-centers/",
      "https://www.beaconhealthsystem.org/sleep-disorders-care-team/",
      "https://www.beaconhealthsystem.org/speech-therapy/",
      "https://www.beaconhealthsystem.org/spiritual-care/",
      "https://www.beaconhealthsystem.org/sports-medicine-clinic/",
      "https://www.beaconhealthsystem.org/sports-medicine/",
      "https://www.beaconhealthsystem.org/sprains-chronic-pain/",
      "https://www.beaconhealthsystem.org/spravato-nasal-spray/",
      "https://www.beaconhealthsystem.org/stop-bang-evaluation/",
      "https://www.beaconhealthsystem.org/strategic-initiatives/",
      "https://www.beaconhealthsystem.org/suicide-prevention-and-psychiatric-emergency-services/",
      "https://www.beaconhealthsystem.org/surgery-services-and-procedures/",
      "https://www.beaconhealthsystem.org/surgery/",
      "https://www.beaconhealthsystem.org/surgical-services/",
      "https://www.beaconhealthsystem.org/swing-bed-program/",
      "https://www.beaconhealthsystem.org/temporary-medical-staffing/",
      "https://www.beaconhealthsystem.org/the-benefits-of-balloon-sinuplasty-technology/",
      "https://www.beaconhealthsystem.org/the-daisy-award-for-extraordinary-nurses/",
      "https://www.beaconhealthsystem.org/the-sunshine-award-nominate-a-beacon-associate-who-shines/",
      "https://www.beaconhealthsystem.org/three-rivers-health-birthing-center/",
      "https://www.beaconhealthsystem.org/three-rivers-health-storm-recovery/",
      "https://www.beaconhealthsystem.org/three-rivers-health-volunteer-opportunities/",
      "https://www.beaconhealthsystem.org/transcranial-magnetic-stimulation/",
      "https://www.beaconhealthsystem.org/trauma-team/",
      "https://www.beaconhealthsystem.org/treatment-options-for-heavy-menstrual-bleeding/",
      "https://www.beaconhealthsystem.org/treatment-options-for-sleep-disorders/",
      "https://www.beaconhealthsystem.org/types-of-sleep-disorders/",
      "https://www.beaconhealthsystem.org/ultrasound/",
      "https://www.beaconhealthsystem.org/volunteer-at-beacon-health-system/",
      "https://www.beaconhealthsystem.org/volunteer-at-beacon-health-system/elkhart-general-hospital-volunteers/",
      "https://www.beaconhealthsystem.org/website-privacy-statement/",
      "https://www.beaconhealthsystem.org/wellness/",
      "https://www.beaconhealthsystem.org/what-is-endometriosis/",
      "https://www.beaconhealthsystem.org/what-is-overactive-bladder/",
      "https://www.beaconhealthsystem.org/where-to-go/getcoronavirus-covid-19/",
      "https://www.beaconhealthsystem.org/workplace-wiki/",
      "https://www.beaconhealthsystem.org/wound-care-2/",
      "https://www.beaconhealthsystem.org/wound-care-services-and-procedures/",
      "https://www.beaconhealthsystem.org/wound-care-team/",
      "https://www.beaconhealthsystem.org/x-ray-services/",
      "https://www.beaconhealthsystem.org/your-beacon-benefits/",
      "https://www.beaconhealthsystem.org/your-behavioral-health-care-team/",
      "https://www.beaconhealthsystem.org/your-path-to-healing/"
    ],
    "description": "Content page with a left 25% sidebar section navigation beside a 75% main text column, breadcrumbs above",
    "blocks": [
      {
        "name": "alert-banner",
        "instances": [
          "section.header-notice"
        ],
        "pageInstances": {
          "https://www.beaconhealthsystem.org/20068-2/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/achievements-accomplishments-and-accolades-in-2018/": [
            "body > div.wrapper > div > section",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1553650772951"
          ],
          "https://www.beaconhealthsystem.org/acute-care/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/adult-inpatient-mental-health-care/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/advance-directives/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/alert/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/anxiety/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/arthritis/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/associate-resources/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/associate-resources/health/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/athletic-trainers/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/back-and-spine-care/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/balloon-sinuplasty/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/beacon-academy/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/beacon-allegan-volunteers/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/beacon-cancer-care-support-team/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/beacon-connected-care/for-employers/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/beacon-connected-care/scheduled-visits/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/beacon-connected-care/troubleshooting/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/beacon-dowagiac-volunteer-information/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/beacon-home-care-pharmacy/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/beacon-kalamazoo-birthing-center/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/beacon-kalamazoo-birthing-center/virtual-tour/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/beacon-kalamazoo-volunteers/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/beacon-medical-group-missed-appointment-policy/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/beacon-pharmacy-services/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/beacon-specialty-pharmacy-services/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/behavioral-health-conditions/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/behavioral-health-education-and-resources/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/benefits-contact-information/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/blog/breastfeeding/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/blog/clase-en-espanol/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/blog/maternity-center-tours/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/blood-cancer-care/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/bone-and-joint-conditions/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/bone-density/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/bone-oncology-care/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/bone-oncology-care/bone-cyst/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/bone-oncology-care/chondroma/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/bone-oncology-care/osteochondroma/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/brain-injury-intensive-outpatient-program/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/breast-care-education-and-resources/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/breast-care-services-and-procedures/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/breast-care/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/breastfeeding-services/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/business-services/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/business-services/correctional-health-care-staffing/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/business-services/occupational-health/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/business-services/school-nursing/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/cancer-care-at-beacon-what-to-expect/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/cancer-care-resources/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/cancer-care/three-ways-to-support-a-cancer-patient/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/cancer-education-and-resources/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/cancer-publications/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/cancer-research/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/cancer-services/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/cancer-treatment-specialties/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/cardiac-therapy/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/cardiopulmonary-rehabilitation/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/cardiovascular-testing/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/care-coordination/": [
            "body > div.wrapper > div > section",
            "#wpb-content-root > div > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1549547579008"
          ],
          "https://www.beaconhealthsystem.org/childbirth-classes/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/childbirth-e-class/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/common-orthopedic-conditions/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/community-hospital-of-bremen-volunteers/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/community-support-request-form/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/computed-tomography-ct-scans/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/concussion-clinic/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/concussions/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/contact-us/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/courier-services/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/ct-pet-scan/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/ct-scan/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/da-vinci-robotic-surgery/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/depression-services/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/dexa-scans-bone-density/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/diabetes-care/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/dining-options/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/disclaimers/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/discounts/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/elbow-care/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/elkhart-general-center-for-women-and-children/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/elkhart-general-childbirth-classes/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/elkhart-general-volunteer-faq/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/elkhart-general-volunteer-orientation-dates/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/elkhart-general-volunteer-requirements/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/elkhart-general-volunteer-service-areas/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/emergency-education-and-resources/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/flu-clinic-dates-and-locations/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/foot-and-ankle-care/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/foot-ankle-care/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/disability/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/education/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/retirement/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/fractures/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/genetic-counseling/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/gift-shops/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/gynecologic-cancer-care/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/gynecologic-oncology/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/gynecology/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/hand-wrist-and-elbow-care/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/hand-wrist-and-elbow-care/mallet-finger/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/hand-wrist-care/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/hello-world/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/hip-care/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/hip-care/hip-fracture-education/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/hip-care/snapping-hip/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/homecare-and-hospice-services/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/hospital-chargemaster/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/hospital-price-transparency-and-price-estimator-tool/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/hospitalist-program/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/hospitals/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/how-balloon-sinuplasty-technology-works/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/hybrid-operating-suites/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/indiana-inpatient-palliative-care/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/information-about-nondiscrimination-and-accessibility-to-quality-health-care/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/inpatient-mental-health-care-for-adolescents/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/inpatient-rehabilitation/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/interventional-psychiatric-treatments/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/joint-replacement/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/ketamine-therapy/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/kidney-health/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/knee-care/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/language-interpreters/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/leadership/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/library/terms-of-use/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/life-insurance/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/lung-cancer-care/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/maternal-transport/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/maternity/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/mayo-clinic-care-network/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/measles-resources/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/medical-nutrition-therapy/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/medical-oncology/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/medical-records/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/memorial-childbirth-center/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/memorial-childbirth-center/tour/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/memorial-childbirth-classes/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/memorial-childbirth-unit/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/memorial-emergency-care-center-and-memorial-leighton-trauma-center/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/memorial-hospital-volunteers/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/memorial-special-care-obstetrics/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/memorial-volunteer-orientation-dates/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/memorial-volunteer-requirements/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/memorial-volunteer-service-areas/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/memorial-volunteers-faqs/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/mental-and-behavioral-health-care/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/michigan-inpatient-palliative-care/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/michigan-outpatient-palliative-care/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/midwifery/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/mini-medical-university-for-teens/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/mission-vision-and-values/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/mother-baby-unit/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/mri-services/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/musculoskeletal-testing/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/neck-and-head-care/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/neurological-rehabilitation/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/neurological-testing/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/news/2017/10/25/healthiest-workplaces/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/news/2018/05/08/beacon-expands-to-deliver-convenient-access/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/news/2018/06/01/notice-of-data-privacy-event/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/non-surgical-weight-loss-options/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/notices/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/nuclear-medicine/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/occupational-nursing/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/occupational-therapy/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/orthopedic-care-at-beacon/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/orthopedic-care-team/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/orthopedic-education-and-resources/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/orthopedic-oncology/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/orthopedic-specialties/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/orthopedic-specialties/shoulder-care/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/orthopedic-trauma-surgery/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/outpatient-rehabilitation-services/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/paid-time-off/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/pain-treatment-options/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/palliative-care/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/paragon-clinics/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/parking/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/patient-care-concerns/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/patient-guide-to-surveys-and-ratings/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/patient-privacy/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/patient-rights-and-responsibilities/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/patient-safety-and-security/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/patients-and-visitors/digital-registration/": [
            "body > div.wrapper > div > section",
            "#wpb-content-root > div:nth-child(1) > div > div > div > div > div:nth-child(1) > div > div.becon-section-yellow"
          ],
          "https://www.beaconhealthsystem.org/patients-and-visitors/facility-dogs/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/patients-and-visitors/room-service/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/patients-and-visitors/visiting-hours-policies/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/paws-program/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/pediatric-hematology-and-oncology/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/pediatrics-education-and-support/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/physical-therapy/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/physical-therapy/athletic-training-and-physical-therapy-whats-the-difference/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/post-traumatic-stress-disorder/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/psychosis/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/pulmonary-rehabilitation/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/radiation-oncology/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/radiology/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/recreational-therapy/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/rehabilitation-service-locations/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/reportable-events/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/schizophrenia/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/scholarships-and-tuition-reimbursement/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/services/maternity/bremen-obstetrics/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/services/mental-and-behavioral-health-care/attention-deficit-hyperactivity-disorder-adhd/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/services/mental-and-behavioral-health-care/bipolar-disorder/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/services/sports-surgeries/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/shoulder-care/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/sleep-centers/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/sleep-disorders-care-team/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/speech-therapy/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/spiritual-care/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/sports-medicine-clinic/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/sports-medicine/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/sprains-chronic-pain/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/spravato-nasal-spray/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/stop-bang-evaluation/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/strategic-initiatives/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/suicide-prevention-and-psychiatric-emergency-services/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/surgery-services-and-procedures/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/surgery/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/surgical-services/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/swing-bed-program/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/temporary-medical-staffing/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/the-benefits-of-balloon-sinuplasty-technology/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/the-daisy-award-for-extraordinary-nurses/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/the-sunshine-award-nominate-a-beacon-associate-who-shines/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/three-rivers-health-birthing-center/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/three-rivers-health-storm-recovery/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/three-rivers-health-volunteer-opportunities/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/transcranial-magnetic-stimulation/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/trauma-team/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/treatment-options-for-heavy-menstrual-bleeding/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/treatment-options-for-sleep-disorders/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/types-of-sleep-disorders/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/ultrasound/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/volunteer-at-beacon-health-system/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/volunteer-at-beacon-health-system/elkhart-general-hospital-volunteers/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/website-privacy-statement/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/wellness/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/what-is-endometriosis/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/what-is-overactive-bladder/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/where-to-go/getcoronavirus-covid-19/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/workplace-wiki/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/wound-care-2/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/wound-care-services-and-procedures/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/wound-care-team/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/x-ray-services/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/your-beacon-benefits/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/your-behavioral-health-care-team/": [
            "body > div.wrapper > div > section"
          ],
          "https://www.beaconhealthsystem.org/your-path-to-healing/": [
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
          "https://www.beaconhealthsystem.org/20068-2/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/achievements-accomplishments-and-accolades-in-2018/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/acute-care/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/adult-inpatient-mental-health-care/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/advance-directives/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/alert/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/anxiety/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/arthritis/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/associate-resources/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/associate-resources/health/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/athletic-trainers/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/back-and-spine-care/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/balloon-sinuplasty/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/beacon-academy/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/beacon-allegan-volunteers/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/beacon-cancer-care-support-team/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/beacon-connected-care/for-employers/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/beacon-connected-care/scheduled-visits/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/beacon-connected-care/troubleshooting/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/beacon-dowagiac-volunteer-information/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/beacon-home-care-pharmacy/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/beacon-kalamazoo-birthing-center/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/beacon-kalamazoo-birthing-center/virtual-tour/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/beacon-kalamazoo-volunteers/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/beacon-medical-group-missed-appointment-policy/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/beacon-pharmacy-services/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/beacon-specialty-pharmacy-services/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/behavioral-health-conditions/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/behavioral-health-education-and-resources/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/benefits-contact-information/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/blog/breastfeeding/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/blog/clase-en-espanol/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/blog/maternity-center-tours/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/blood-cancer-care/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/bone-and-joint-conditions/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/bone-density/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/bone-oncology-care/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/bone-oncology-care/bone-cyst/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/bone-oncology-care/chondroma/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/bone-oncology-care/osteochondroma/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/brain-injury-intensive-outpatient-program/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/breast-care-education-and-resources/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/breast-care-services-and-procedures/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/breast-care/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/breastfeeding-services/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/business-services/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/business-services/correctional-health-care-staffing/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/business-services/occupational-health/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/business-services/school-nursing/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/cancer-care-at-beacon-what-to-expect/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/cancer-care-resources/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/cancer-care/three-ways-to-support-a-cancer-patient/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/cancer-education-and-resources/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/cancer-publications/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/cancer-research/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/cancer-services/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/cancer-treatment-specialties/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/cardiac-therapy/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/cardiopulmonary-rehabilitation/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/cardiovascular-testing/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/care-coordination/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/childbirth-classes/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/childbirth-e-class/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/common-orthopedic-conditions/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/community-hospital-of-bremen-volunteers/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/community-support-request-form/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/computed-tomography-ct-scans/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/concussion-clinic/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/concussions/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/contact-us/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/courier-services/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/ct-pet-scan/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/ct-scan/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/da-vinci-robotic-surgery/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/depression-services/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/dexa-scans-bone-density/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/diabetes-care/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/dining-options/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/disclaimers/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/discounts/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/elbow-care/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/elkhart-general-center-for-women-and-children/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/elkhart-general-childbirth-classes/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/elkhart-general-volunteer-faq/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/elkhart-general-volunteer-orientation-dates/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/elkhart-general-volunteer-requirements/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/elkhart-general-volunteer-service-areas/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/emergency-education-and-resources/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/flu-clinic-dates-and-locations/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/foot-and-ankle-care/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/foot-ankle-care/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/disability/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/education/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/retirement/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/fractures/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/genetic-counseling/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/gift-shops/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/gynecologic-cancer-care/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/gynecologic-oncology/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/gynecology/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/hand-wrist-and-elbow-care/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/hand-wrist-and-elbow-care/mallet-finger/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/hand-wrist-care/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/hello-world/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/hip-care/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/hip-care/hip-fracture-education/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/hip-care/snapping-hip/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/homecare-and-hospice-services/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/hospital-chargemaster/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/hospital-price-transparency-and-price-estimator-tool/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/hospitalist-program/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/hospitals/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/how-balloon-sinuplasty-technology-works/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/hybrid-operating-suites/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/indiana-inpatient-palliative-care/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/information-about-nondiscrimination-and-accessibility-to-quality-health-care/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/inpatient-mental-health-care-for-adolescents/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/inpatient-rehabilitation/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/interventional-psychiatric-treatments/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/joint-replacement/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/ketamine-therapy/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/kidney-health/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/knee-care/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/language-interpreters/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/leadership/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/library/terms-of-use/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/life-insurance/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/lung-cancer-care/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/maternal-transport/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/maternity/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/mayo-clinic-care-network/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/measles-resources/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/medical-nutrition-therapy/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/medical-oncology/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/medical-records/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/memorial-childbirth-center/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/memorial-childbirth-center/tour/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/memorial-childbirth-classes/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/memorial-childbirth-unit/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/memorial-emergency-care-center-and-memorial-leighton-trauma-center/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/memorial-hospital-volunteers/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/memorial-special-care-obstetrics/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/memorial-volunteer-orientation-dates/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/memorial-volunteer-requirements/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/memorial-volunteer-service-areas/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/memorial-volunteers-faqs/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/mental-and-behavioral-health-care/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/michigan-inpatient-palliative-care/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/michigan-outpatient-palliative-care/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/midwifery/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/mini-medical-university-for-teens/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/mission-vision-and-values/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/mother-baby-unit/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/mri-services/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/musculoskeletal-testing/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/neck-and-head-care/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/neurological-rehabilitation/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/neurological-testing/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/news/2017/10/25/healthiest-workplaces/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/news/2018/05/08/beacon-expands-to-deliver-convenient-access/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/news/2018/06/01/notice-of-data-privacy-event/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/non-surgical-weight-loss-options/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/notices/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/nuclear-medicine/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/occupational-nursing/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/occupational-therapy/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/orthopedic-care-at-beacon/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/orthopedic-care-team/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/orthopedic-education-and-resources/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/orthopedic-oncology/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/orthopedic-specialties/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/orthopedic-specialties/shoulder-care/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/orthopedic-trauma-surgery/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/outpatient-rehabilitation-services/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/paid-time-off/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/pain-treatment-options/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/palliative-care/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/paragon-clinics/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/parking/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/patient-care-concerns/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/patient-guide-to-surveys-and-ratings/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/patient-privacy/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/patient-rights-and-responsibilities/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/patient-safety-and-security/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/patients-and-visitors/digital-registration/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/patients-and-visitors/facility-dogs/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/patients-and-visitors/room-service/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/patients-and-visitors/visiting-hours-policies/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/paws-program/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/pediatric-hematology-and-oncology/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/pediatrics-education-and-support/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/physical-therapy/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/physical-therapy/athletic-training-and-physical-therapy-whats-the-difference/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/post-traumatic-stress-disorder/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/psychosis/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/pulmonary-rehabilitation/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/radiation-oncology/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/radiology/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/recreational-therapy/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/rehabilitation-service-locations/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/reportable-events/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/schizophrenia/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/scholarships-and-tuition-reimbursement/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/services/maternity/bremen-obstetrics/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/services/mental-and-behavioral-health-care/attention-deficit-hyperactivity-disorder-adhd/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/services/mental-and-behavioral-health-care/bipolar-disorder/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/services/sports-surgeries/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/shoulder-care/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/sleep-centers/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/sleep-disorders-care-team/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/speech-therapy/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/spiritual-care/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/sports-medicine-clinic/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/sports-medicine/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/sprains-chronic-pain/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/spravato-nasal-spray/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/stop-bang-evaluation/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/strategic-initiatives/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/suicide-prevention-and-psychiatric-emergency-services/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/surgery-services-and-procedures/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/surgery/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/surgical-services/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/swing-bed-program/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/temporary-medical-staffing/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/the-benefits-of-balloon-sinuplasty-technology/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/the-daisy-award-for-extraordinary-nurses/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/the-sunshine-award-nominate-a-beacon-associate-who-shines/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/three-rivers-health-birthing-center/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/three-rivers-health-storm-recovery/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/three-rivers-health-volunteer-opportunities/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/transcranial-magnetic-stimulation/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/trauma-team/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/treatment-options-for-heavy-menstrual-bleeding/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/treatment-options-for-sleep-disorders/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/types-of-sleep-disorders/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/ultrasound/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/volunteer-at-beacon-health-system/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/volunteer-at-beacon-health-system/elkhart-general-hospital-volunteers/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/website-privacy-statement/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/wellness/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/what-is-endometriosis/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/what-is-overactive-bladder/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/where-to-go/getcoronavirus-covid-19/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/workplace-wiki/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/wound-care-2/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/wound-care-services-and-procedures/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/wound-care-team/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/x-ray-services/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/your-beacon-benefits/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/your-behavioral-health-care-team/": [
            "#breadcrumbs"
          ],
          "https://www.beaconhealthsystem.org/your-path-to-healing/": [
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
          "https://www.beaconhealthsystem.org/20068-2/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/achievements-accomplishments-and-accolades-in-2018/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/acute-care/": [
            "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/adult-inpatient-mental-health-care/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/advance-directives/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/alert/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/anxiety/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/arthritis/": [
            "#wpb-content-root > div > div > div > div > div > div:nth-child(3) > div > div > div",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/associate-resources/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/associate-resources/health/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/athletic-trainers/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/back-and-spine-care/": [
            "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/balloon-sinuplasty/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/beacon-academy/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/beacon-allegan-volunteers/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/beacon-cancer-care-support-team/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/beacon-connected-care/for-employers/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/beacon-connected-care/scheduled-visits/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/beacon-connected-care/troubleshooting/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/beacon-dowagiac-volunteer-information/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/beacon-home-care-pharmacy/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/beacon-kalamazoo-birthing-center/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/beacon-kalamazoo-birthing-center/virtual-tour/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/beacon-kalamazoo-volunteers/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/beacon-medical-group-missed-appointment-policy/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/beacon-pharmacy-services/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/beacon-specialty-pharmacy-services/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/behavioral-health-conditions/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/behavioral-health-education-and-resources/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/benefits-contact-information/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/blog/breastfeeding/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/blog/clase-en-espanol/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/blog/maternity-center-tours/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/blood-cancer-care/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/bone-and-joint-conditions/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/bone-density/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/bone-oncology-care/": [
            "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/bone-oncology-care/bone-cyst/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/bone-oncology-care/chondroma/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/bone-oncology-care/osteochondroma/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/brain-injury-intensive-outpatient-program/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/breast-care-education-and-resources/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/breast-care-services-and-procedures/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/breast-care/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/breastfeeding-services/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/business-services/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/business-services/correctional-health-care-staffing/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/business-services/occupational-health/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/business-services/school-nursing/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/cancer-care-at-beacon-what-to-expect/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/cancer-care-resources/": [
            "#wpb-content-root > div:nth-child(2) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
            "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/cancer-care/three-ways-to-support-a-cancer-patient/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/cancer-education-and-resources/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/cancer-publications/": [
            "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/cancer-research/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/cancer-services/": [
            "#wpb-content-root > div > div > div > div > div > div:nth-child(2)",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/cancer-treatment-specialties/": [
            "#wpb-content-root > div > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/cardiac-therapy/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/cardiopulmonary-rehabilitation/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/cardiovascular-testing/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/care-coordination/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/childbirth-classes/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/childbirth-e-class/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/common-orthopedic-conditions/": [
            "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element.vc_custom_1593808322965",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/community-hospital-of-bremen-volunteers/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/community-support-request-form/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/computed-tomography-ct-scans/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/concussion-clinic/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/concussions/": [
            "#wpb-content-root > div:nth-child(2) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/contact-us/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/courier-services/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/ct-pet-scan/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/ct-scan/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/da-vinci-robotic-surgery/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/depression-services/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/dexa-scans-bone-density/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/diabetes-care/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/dining-options/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/disclaimers/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/discounts/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/elbow-care/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/elkhart-general-center-for-women-and-children/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/elkhart-general-childbirth-classes/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/elkhart-general-volunteer-faq/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/elkhart-general-volunteer-orientation-dates/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/elkhart-general-volunteer-requirements/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/elkhart-general-volunteer-service-areas/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/emergency-education-and-resources/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/flu-clinic-dates-and-locations/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/foot-and-ankle-care/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/foot-ankle-care/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/disability/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/education/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/retirement/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/fractures/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/genetic-counseling/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/gift-shops/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/gynecologic-cancer-care/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/gynecologic-oncology/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/gynecology/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/hand-wrist-and-elbow-care/": [
            "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/hand-wrist-and-elbow-care/mallet-finger/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/hand-wrist-care/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/hello-world/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/hip-care/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/hip-care/hip-fracture-education/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/hip-care/snapping-hip/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/homecare-and-hospice-services/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/hospital-chargemaster/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/hospital-price-transparency-and-price-estimator-tool/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/hospitalist-program/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/hospitals/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/how-balloon-sinuplasty-technology-works/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/hybrid-operating-suites/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/indiana-inpatient-palliative-care/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/information-about-nondiscrimination-and-accessibility-to-quality-health-care/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/inpatient-mental-health-care-for-adolescents/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/inpatient-rehabilitation/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/interventional-psychiatric-treatments/": [
            "#wpb-content-root > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div:nth-child(2)",
            "#wpb-content-root > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div:nth-child(5)",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/joint-replacement/": [
            "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/ketamine-therapy/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/kidney-health/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/knee-care/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/language-interpreters/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/leadership/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/library/terms-of-use/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/life-insurance/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/lung-cancer-care/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/maternal-transport/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/maternity/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/mayo-clinic-care-network/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/measles-resources/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/medical-nutrition-therapy/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/medical-oncology/": [
            "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/medical-records/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/memorial-childbirth-center/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/memorial-childbirth-center/tour/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/memorial-childbirth-classes/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/memorial-childbirth-unit/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/memorial-emergency-care-center-and-memorial-leighton-trauma-center/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/memorial-hospital-volunteers/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/memorial-special-care-obstetrics/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/memorial-volunteer-orientation-dates/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/memorial-volunteer-requirements/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/memorial-volunteer-service-areas/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/memorial-volunteers-faqs/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/mental-and-behavioral-health-care/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/michigan-inpatient-palliative-care/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/michigan-outpatient-palliative-care/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/midwifery/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/mini-medical-university-for-teens/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/mission-vision-and-values/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/mother-baby-unit/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/mri-services/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/musculoskeletal-testing/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/neck-and-head-care/": [
            "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/neurological-rehabilitation/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/neurological-testing/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/news/2017/10/25/healthiest-workplaces/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/news/2018/05/08/beacon-expands-to-deliver-convenient-access/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/news/2018/06/01/notice-of-data-privacy-event/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/non-surgical-weight-loss-options/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/notices/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/nuclear-medicine/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/occupational-nursing/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/occupational-therapy/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/orthopedic-care-at-beacon/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/orthopedic-care-team/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/orthopedic-education-and-resources/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/orthopedic-oncology/": [
            "#wpb-content-root > div:nth-child(3) > div > div > div > div > div:nth-child(2)",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/orthopedic-specialties/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/orthopedic-specialties/shoulder-care/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/orthopedic-trauma-surgery/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/outpatient-rehabilitation-services/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/paid-time-off/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/pain-treatment-options/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/palliative-care/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/paragon-clinics/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/parking/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/patient-care-concerns/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/patient-guide-to-surveys-and-ratings/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/patient-privacy/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/patient-rights-and-responsibilities/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/patient-safety-and-security/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/patients-and-visitors/digital-registration/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/patients-and-visitors/facility-dogs/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/patients-and-visitors/room-service/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/patients-and-visitors/visiting-hours-policies/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/paws-program/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/pediatric-hematology-and-oncology/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/pediatrics-education-and-support/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/physical-therapy/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/physical-therapy/athletic-training-and-physical-therapy-whats-the-difference/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/post-traumatic-stress-disorder/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/psychosis/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/pulmonary-rehabilitation/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/radiation-oncology/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/radiology/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/recreational-therapy/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/rehabilitation-service-locations/": [
            "#wpb-content-root > div:nth-child(4) > div > div > div > div > div > div > div > div",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/reportable-events/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/schizophrenia/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/scholarships-and-tuition-reimbursement/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/services/maternity/bremen-obstetrics/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/services/mental-and-behavioral-health-care/attention-deficit-hyperactivity-disorder-adhd/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/services/mental-and-behavioral-health-care/bipolar-disorder/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/services/sports-surgeries/": [
            "#wpb-content-root > div:nth-child(2) > div > div > div > div > div:nth-child(4) > div > div > div",
            "#wpb-content-root > div:nth-child(2) > div > div > div > div > div:nth-child(5) > div > div > div",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/shoulder-care/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/sleep-centers/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/sleep-disorders-care-team/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/speech-therapy/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/spiritual-care/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/sports-medicine-clinic/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/sports-medicine/": [
            "#wpb-content-root > div:nth-child(2) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/sprains-chronic-pain/": [
            "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/spravato-nasal-spray/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/stop-bang-evaluation/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/strategic-initiatives/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/suicide-prevention-and-psychiatric-emergency-services/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/surgery-services-and-procedures/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/surgery/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/surgical-services/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/swing-bed-program/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/temporary-medical-staffing/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/the-benefits-of-balloon-sinuplasty-technology/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/the-daisy-award-for-extraordinary-nurses/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/the-sunshine-award-nominate-a-beacon-associate-who-shines/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/three-rivers-health-birthing-center/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/three-rivers-health-storm-recovery/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/three-rivers-health-volunteer-opportunities/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/transcranial-magnetic-stimulation/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/trauma-team/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/treatment-options-for-heavy-menstrual-bleeding/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/treatment-options-for-sleep-disorders/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/types-of-sleep-disorders/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/ultrasound/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/volunteer-at-beacon-health-system/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/volunteer-at-beacon-health-system/elkhart-general-hospital-volunteers/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/website-privacy-statement/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/wellness/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/what-is-endometriosis/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/what-is-overactive-bladder/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/where-to-go/getcoronavirus-covid-19/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/workplace-wiki/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/wound-care-2/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/wound-care-services-and-procedures/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/wound-care-team/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/x-ray-services/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/your-beacon-benefits/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/your-behavioral-health-care-team/": [
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ],
          "https://www.beaconhealthsystem.org/your-path-to-healing/": [
            "#wpb-content-root > div:nth-child(2)",
            "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
          ]
        }
      },
      {
        "name": "columns-media",
        "instances": [],
        "pageInstances": {
          "https://www.beaconhealthsystem.org/achievements-accomplishments-and-accolades-in-2018/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1553650332568",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1553650457111",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1553650522198",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1553650561566",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1553650586367",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1553650603180",
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1553650635908"
          ],
          "https://www.beaconhealthsystem.org/interventional-psychiatric-treatments/": [
            "#wpb-content-root > div > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid"
          ],
          "https://www.beaconhealthsystem.org/ketamine-therapy/": [
            "#wpb-content-root > div > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid"
          ],
          "https://www.beaconhealthsystem.org/mayo-clinic-care-network/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-berry"
          ],
          "https://www.beaconhealthsystem.org/medical-records/": [
            "#wpb-content-root > div > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner"
          ],
          "https://www.beaconhealthsystem.org/orthopedic-trauma-surgery/": [
            "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.vc_custom_1629732639611"
          ],
          "https://www.beaconhealthsystem.org/spravato-nasal-spray/": [
            "#wpb-content-root > div > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid"
          ],
          "https://www.beaconhealthsystem.org/strategic-initiatives/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1633638154985"
          ],
          "https://www.beaconhealthsystem.org/transcranial-magnetic-stimulation/": [
            "#wpb-content-root > div > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid"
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
          "https://www.beaconhealthsystem.org/acute-care/": [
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
          "https://www.beaconhealthsystem.org/beacon-connected-care/scheduled-visits/": [
            "#wpb-content-root > div:nth-child(2) > div > div > div > div > div.q_accordion_holder.clearfix.wpb_content_element.accordion.without_icon.not-column-inherit.ui-accordion.ui-widget.ui-helper-reset"
          ],
          "https://www.beaconhealthsystem.org/beacon-home-care-pharmacy/": [
            "#wpb-content-root > div > div > div > div > div > div.q_accordion_holder.clearfix.wpb_content_element.accordion.without_icon.not-column-inherit.ui-accordion.ui-widget.ui-helper-reset"
          ],
          "https://www.beaconhealthsystem.org/cancer-care-at-beacon-what-to-expect/": [
            "#yext-faq > div > div.yext-question-container.\\33 775862781461768457",
            "#yext-faq > div > div.yext-question-container.\\37 198780753584225527",
            "#yext-faq > div > div.yext-question-container.\\35 553748182197760142",
            "#yext-faq > div > div.yext-question-container.\\36 243028231552310111",
            "#yext-faq > div > div.yext-question-container.\\33 084209367802209726",
            "#yext-faq > div > div.yext-question-container.\\38 041103781885501716"
          ],
          "https://www.beaconhealthsystem.org/cardiovascular-testing/": [
            "#yext-faq > div > div.yext-question-container.\\32 769028419108814981",
            "#yext-faq > div > div.yext-question-container.\\33 350734045569161289",
            "#yext-faq > div > div.yext-question-container.\\31 980399602803601164"
          ],
          "https://www.beaconhealthsystem.org/computed-tomography-ct-scans/": [
            "#yext-faq > div > div.yext-question-container.\\32 769028419108814981",
            "#yext-faq > div > div.yext-question-container.\\33 350734045569161289",
            "#yext-faq > div > div.yext-question-container.\\31 980399602803601164",
            "#yext-faq > div > div.yext-question-container.\\39 008688108433759628"
          ],
          "https://www.beaconhealthsystem.org/gynecologic-cancer-care/": [
            "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.q_accordion_holder.clearfix.wpb_content_element.accordion.without_icon.not-column-inherit.ui-accordion.ui-widget.ui-helper-reset"
          ],
          "https://www.beaconhealthsystem.org/joint-replacement/": [
            "#yext-faq > div > div.yext-question-container.FAQ-338",
            "#yext-faq > div > div.yext-question-container.FAQ-340",
            "#yext-faq > div > div.yext-question-container.FAQ-503",
            "#yext-faq > div > div.yext-question-container.FAQ-91",
            "#yext-faq > div > div.yext-question-container.faq_500",
            "#yext-faq > div > div.yext-question-container.FAQ-337",
            "#yext-faq > div > div.yext-question-container.FAQ-501",
            "#yext-faq > div > div.yext-question-container.FAQ-93",
            "#yext-faq > div > div.yext-question-container.FAQ-88",
            "#yext-faq > div > div.yext-question-container.FAQ-500",
            "#yext-faq > div > div.yext-question-container.FAQ-89",
            "#yext-faq > div > div.yext-question-container.FAQ-90",
            "#yext-faq > div > div.yext-question-container.FAQ-87",
            "#yext-faq > div > div.yext-question-container.\\35 534464245466724471",
            "#yext-faq > div > div.yext-question-container.FAQ-336",
            "#yext-faq > div > div.yext-question-container.\\32 04611509869730650",
            "#yext-faq > div > div.yext-question-container.\\33 403072491248862845",
            "#yext-faq > div > div.yext-question-container.FAQ-332",
            "#yext-faq > div > div.yext-question-container.FAQ-333",
            "#yext-faq > div > div.yext-question-container.FAQ-335",
            "#yext-faq > div > div.yext-question-container.FAQ-94",
            "#yext-faq > div > div.yext-question-container.FAQ-499",
            "#yext-faq > div > div.yext-question-container.FAQ-341",
            "#yext-faq > div > div.yext-question-container.FAQ-339",
            "#yext-faq > div > div.yext-question-container.FAQ-334"
          ],
          "https://www.beaconhealthsystem.org/lung-cancer-care/": [
            "#wpb-content-root > div:nth-child(2)"
          ],
          "https://www.beaconhealthsystem.org/musculoskeletal-testing/": [
            "#yext-faq > div > div.yext-question-container.\\32 769028419108814981",
            "#yext-faq > div > div.yext-question-container.\\33 350734045569161289",
            "#yext-faq > div > div.yext-question-container.\\31 980399602803601164"
          ],
          "https://www.beaconhealthsystem.org/neurological-testing/": [
            "#yext-faq > div > div.yext-question-container.\\32 769028419108814981",
            "#yext-faq > div > div.yext-question-container.\\33 350734045569161289",
            "#yext-faq > div > div.yext-question-container.\\31 980399602803601164"
          ],
          "https://www.beaconhealthsystem.org/orthopedic-specialties/": [
            "#yext-faq > div > div.yext-question-container.FAQ-338",
            "#yext-faq > div > div.yext-question-container.FAQ-340",
            "#yext-faq > div > div.yext-question-container.FAQ-503",
            "#yext-faq > div > div.yext-question-container.FAQ-91",
            "#yext-faq > div > div.yext-question-container.faq_500",
            "#yext-faq > div > div.yext-question-container.FAQ-337",
            "#yext-faq > div > div.yext-question-container.FAQ-501",
            "#yext-faq > div > div.yext-question-container.FAQ-93",
            "#yext-faq > div > div.yext-question-container.FAQ-88",
            "#yext-faq > div > div.yext-question-container.FAQ-500",
            "#yext-faq > div > div.yext-question-container.FAQ-89",
            "#yext-faq > div > div.yext-question-container.FAQ-90",
            "#yext-faq > div > div.yext-question-container.FAQ-87",
            "#yext-faq > div > div.yext-question-container.\\35 534464245466724471",
            "#yext-faq > div > div.yext-question-container.FAQ-336",
            "#yext-faq > div > div.yext-question-container.\\32 04611509869730650",
            "#yext-faq > div > div.yext-question-container.\\33 403072491248862845",
            "#yext-faq > div > div.yext-question-container.FAQ-332",
            "#yext-faq > div > div.yext-question-container.FAQ-333",
            "#yext-faq > div > div.yext-question-container.FAQ-335",
            "#yext-faq > div > div.yext-question-container.FAQ-94",
            "#yext-faq > div > div.yext-question-container.FAQ-499",
            "#yext-faq > div > div.yext-question-container.FAQ-341",
            "#yext-faq > div > div.yext-question-container.FAQ-339",
            "#yext-faq > div > div.yext-question-container.FAQ-334"
          ],
          "https://www.beaconhealthsystem.org/patients-and-visitors/digital-registration/": [
            "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(1)",
            "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(2)",
            "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(3)",
            "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(4)",
            "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(5)",
            "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(6)",
            "#yext-faq > div > div.yext-question-container.\\32 599079239870994242",
            "#yext-faq > div > div.yext-question-container.\\32 361163577994561663",
            "#yext-faq > div > div.yext-question-container.\\39 031293840000843383",
            "#yext-faq > div > div.yext-question-container.\\33 857295828838270834",
            "#yext-faq > div > div.yext-question-container.\\31 385459027941307226",
            "#yext-faq > div > div.yext-question-container.\\39 59689841774804391",
            "#yext-faq > div > div.yext-question-container.\\32 532313855003894622",
            "#yext-faq > div > div.yext-question-container.\\36 692816011720394689",
            "#yext-faq > div > div.yext-question-container.\\36 636293491691329810",
            "#yext-faq > div > div.yext-question-container.\\34 778206163296933863",
            "#yext-faq > div > div.yext-question-container.\\34 667461955142355396",
            "#yext-faq > div > div.yext-question-container.\\33 641476491038213886",
            "#yext-faq > div > div.yext-question-container.\\35 268666797433991524",
            "#yext-faq > div > div.yext-question-container.\\38 649955944516401406",
            "#yext-faq > div > div.yext-question-container.\\39 061959809860217133",
            "#yext-faq > div > div.yext-question-container.\\36 363826828437140841",
            "#yext-faq > div > div.yext-question-container.\\33 29076480203863034",
            "#yext-faq > div > div.yext-question-container.\\31 081555748577557190",
            "#yext-faq > div > div.yext-question-container.\\33 291938046794703367",
            "#yext-faq > div > div.yext-question-container.\\37 558620325834462531",
            "#yext-faq > div > div.yext-question-container.\\35 353979911413663469"
          ],
          "https://www.beaconhealthsystem.org/sports-medicine/": [
            "#wpb-content-root > div:nth-child(4)"
          ],
          "https://www.beaconhealthsystem.org/ultrasound/": [
            "#yext-faq > div > div.yext-question-container.\\32 959074169505414613",
            "#yext-faq > div > div.yext-question-container.\\32 769028419108814981",
            "#yext-faq > div > div.yext-question-container.\\33 350734045569161289",
            "#yext-faq > div > div.yext-question-container.\\32 733334693735062876"
          ]
        }
      },
      {
        "name": "location-cards",
        "instances": [
          "#yext-location-cards > div.scroller"
        ],
        "pageInstances": {
          "https://www.beaconhealthsystem.org/arthritis/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/beacon-pharmacy-services/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/blood-cancer-care/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/bone-density/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/breast-care-education-and-resources/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/breast-care/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/cancer-care-resources/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/cancer-services/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/cancer-treatment-specialties/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/cardiopulmonary-rehabilitation/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/contact-us/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/da-vinci-robotic-surgery/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/dexa-scans-bone-density/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/genetic-counseling/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/gift-shops/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/gynecology/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/homecare-and-hospice-services/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/hospitals/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/inpatient-rehabilitation/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/kidney-health/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/library/terms-of-use/": [
            "#yext-results > div:nth-child(1)",
            "#yext-results > div:nth-child(2)",
            "#yext-results > div:nth-child(3)",
            "#yext-location-cards > div > div:nth-child(1)",
            "#yext-location-cards > div > div:nth-child(2)",
            "#yext-location-cards > div > div:nth-child(3)"
          ],
          "https://www.beaconhealthsystem.org/maternity/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/memorial-special-care-obstetrics/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/mental-and-behavioral-health-care/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/midwifery/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/mri-services/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/nuclear-medicine/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/outpatient-rehabilitation-services/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/pain-treatment-options/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/patients-and-visitors/digital-registration/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/radiology/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/rehabilitation-service-locations/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/services/sports-surgeries/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/sleep-centers/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/sports-medicine/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/surgery-services-and-procedures/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/surgery/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/treatment-options-for-sleep-disorders/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/types-of-sleep-disorders/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/ultrasound/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/wound-care-2/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/wound-care-services-and-procedures/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/x-ray-services/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ],
          "https://www.beaconhealthsystem.org/your-path-to-healing/": [
            "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
          ]
        }
      },
      {
        "name": "cta-callout",
        "instances": [],
        "pageInstances": {
          "https://www.beaconhealthsystem.org/beacon-cancer-care-support-team/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.service-detail-row.vc_custom_1593567227944"
          ],
          "https://www.beaconhealthsystem.org/common-orthopedic-conditions/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.service-detail-row.vc_custom_1593798833775"
          ],
          "https://www.beaconhealthsystem.org/gynecologic-oncology/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.service-detail-row.vc_custom_1593570916841"
          ],
          "https://www.beaconhealthsystem.org/joint-replacement/": [
            "#wpb-content-root > div:nth-child(4)"
          ],
          "https://www.beaconhealthsystem.org/medical-oncology/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.service-detail-row.vc_custom_1593567920313"
          ],
          "https://www.beaconhealthsystem.org/radiation-oncology/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.service-detail-row.vc_custom_1593570916841"
          ]
        }
      },
      {
        "name": "photo-gallery",
        "instances": [
          "div.qode-advanced-image-gallery"
        ],
        "pageInstances": {
          "https://www.beaconhealthsystem.org/beacon-kalamazoo-birthing-center/virtual-tour/": [
            "#wpb-content-root > div > div > div > div > div > div.qode-advanced-image-gallery.qode-aig-masonry-type.qode-normal-space"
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
          "https://www.beaconhealthsystem.org/blog/breastfeeding/": [
            "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > div > div > div"
          ],
          "https://www.beaconhealthsystem.org/blog/clase-en-espanol/": [
            "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > div > div > div"
          ],
          "https://www.beaconhealthsystem.org/blog/maternity-center-tours/": [
            "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > div > div > div"
          ],
          "https://www.beaconhealthsystem.org/news/2017/10/25/healthiest-workplaces/": [
            "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > div > div > div"
          ],
          "https://www.beaconhealthsystem.org/news/2018/05/08/beacon-expands-to-deliver-convenient-access/": [
            "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > div > div > div"
          ],
          "https://www.beaconhealthsystem.org/news/2018/06/01/notice-of-data-privacy-event/": [
            "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > div > div > div"
          ]
        }
      },
      {
        "name": "cards-provider",
        "instances": [
          "#yext-provider-cards > div.providers-slider"
        ],
        "pageInstances": {
          "https://www.beaconhealthsystem.org/bone-oncology-care/": [
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
          ],
          "https://www.beaconhealthsystem.org/cardiopulmonary-rehabilitation/": [
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
          ],
          "https://www.beaconhealthsystem.org/elbow-care/": [
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
          ],
          "https://www.beaconhealthsystem.org/foot-and-ankle-care/": [
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
          ],
          "https://www.beaconhealthsystem.org/fractures/": [
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
          ],
          "https://www.beaconhealthsystem.org/genetic-counseling/": [
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted > div"
          ],
          "https://www.beaconhealthsystem.org/gynecologic-oncology/": [
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
          ],
          "https://www.beaconhealthsystem.org/hand-wrist-care/": [
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted > div"
          ],
          "https://www.beaconhealthsystem.org/hip-care/": [
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
          ],
          "https://www.beaconhealthsystem.org/indiana-inpatient-palliative-care/": [
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
          ],
          "https://www.beaconhealthsystem.org/knee-care/": [
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
          ],
          "https://www.beaconhealthsystem.org/library/terms-of-use/": [
            "#yext-provider-cards > div:nth-child(2)",
            "#yext-provider-cards > div:nth-child(3)",
            "#yext-provider-cards > div:nth-child(4)"
          ],
          "https://www.beaconhealthsystem.org/maternity/": [
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
          ],
          "https://www.beaconhealthsystem.org/medical-oncology/": [
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
          ],
          "https://www.beaconhealthsystem.org/michigan-inpatient-palliative-care/": [
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
          ],
          "https://www.beaconhealthsystem.org/michigan-outpatient-palliative-care/": [
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted > div"
          ],
          "https://www.beaconhealthsystem.org/orthopedic-specialties/shoulder-care/": [
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
          ],
          "https://www.beaconhealthsystem.org/orthopedic-trauma-surgery/": [
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
          ],
          "https://www.beaconhealthsystem.org/pediatric-hematology-and-oncology/": [
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
          ],
          "https://www.beaconhealthsystem.org/psychosis/": [
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
          ],
          "https://www.beaconhealthsystem.org/radiation-oncology/": [
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
          ],
          "https://www.beaconhealthsystem.org/schizophrenia/": [
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
          ],
          "https://www.beaconhealthsystem.org/services/sports-surgeries/": [
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted > div"
          ],
          "https://www.beaconhealthsystem.org/shoulder-care/": [
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
          ],
          "https://www.beaconhealthsystem.org/sports-medicine/": [
            "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
          ]
        }
      },
      {
        "name": "event-list",
        "instances": [],
        "pageInstances": {
          "https://www.beaconhealthsystem.org/flu-clinic-dates-and-locations/": [
            "#wpb-content-root > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-common-c-loader__dot.tribe-common-c-loader__dot--third",
            "#wpb-content-root > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > section > header > div.tribe-events-header__events-bar.tribe-events-c-events-bar.tribe-events-c-events-bar--border",
            "#wpb-content-root > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
            "#wpb-content-root > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > section > div.tribe-events-c-subscribe-dropdown__container"
          ]
        }
      },
      {
        "name": "event-details",
        "instances": [],
        "pageInstances": {
          "https://www.beaconhealthsystem.org/flu-clinic-dates-and-locations/": [
            "#wpb-content-root > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > section > nav"
          ]
        }
      },
      {
        "name": "table",
        "instances": [
          "div.two_columns_25_75 > div.column2 table"
        ],
        "pageInstances": {
          "https://www.beaconhealthsystem.org/hospital-chargemaster/": [
            "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > table"
          ],
          "https://www.beaconhealthsystem.org/notices/": [
            "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > table:nth-child(13)",
            "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > table:nth-child(17)"
          ],
          "https://www.beaconhealthsystem.org/trauma-team/": [
            "#wpb-content-root > div > div > div > div > div > div > div > table"
          ]
        }
      },
      {
        "name": "columns-tiles",
        "instances": [],
        "pageInstances": {
          "https://www.beaconhealthsystem.org/mission-vision-and-values/": [
            "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > div"
          ]
        }
      },
      {
        "name": "embed-video",
        "instances": [],
        "pageInstances": {
          "https://www.beaconhealthsystem.org/orthopedic-care-at-beacon/": [
            "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.service-detail-row.vc_custom_1596050651678"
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
        "id": "sidebar",
        "name": "section navigation sidebar (25% left column)",
        "selector": [
          "div.two_columns_25_75 > div.column1"
        ],
        "style": "sidebar",
        "blocks": [],
        "defaultContent": []
      },
      {
        "id": "main-intro",
        "name": "main column (classic editor content, or content before the first WPBakery row)",
        "selector": [
          "div.two_columns_25_75 > div.column2 > div.column_inner > :first-child:not(#wpb-content-root)",
          "#wpb-content-root > :first-child:not(div.vc_row)"
        ],
        "style": null,
        "blocks": [
          "cards-teaser",
          "columns-media",
          "accordion-faq",
          "location-cards",
          "article-list",
          "cta-callout",
          "photo-gallery",
          "cards-provider",
          "event-list",
          "event-details",
          "table",
          "columns-tiles",
          "embed-video"
        ],
        "defaultContent": [
          "body > div.wrapper > div > div > div > div.container > div > div > div.column1",
          "#wpb-content-root > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-block-header",
          "#wpb-content-root > div:nth-child(1)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#yext-location-cards > div.location-title",
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider > div > div > div > div.card-image",
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider > div > div > div > div.card-body > h5",
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider > div > div > div > div.card-body > a",
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider > div > div > div > div.card-body > ul",
          "#wpb-content-root > div:nth-child(2)",
          "#wpb-content-root > div > div > div > div > div > div > div > h1",
          "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(2)",
          "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(4)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(3) > div > div > h3",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(3) > div > div > p",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(3) > div > div > div > div > div > div > h3:nth-child(1)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(3) > div > div > div > div > div > div > ul:nth-child(2)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(3) > div > div > div > div > div > div > h3:nth-child(4)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(3) > div > div > div > div > div > div > ul:nth-child(5)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(3) > div > div > div > div > div > div > h3:nth-child(7)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(3) > div > div > div > div > div > div > p",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(3) > div > div > div > div > div > div > ul:nth-child(9)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.service-detail-row.vc_custom_1593800906920 > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#wpb-content-root > div:nth-child(4)",
          "#wpb-content-root > div > div > div > div > div > div > div > div > div > div > div:nth-child(1)",
          "#wpb-content-root > div > div > div > div > div > div > div > div > div > div > div:nth-child(2)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(2)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(3)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(5)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h1",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(2)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h2:nth-child(3)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(4)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > ul:nth-child(5)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h2:nth-child(7)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h3:nth-child(8)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > ul:nth-child(9)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h3:nth-child(10)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > ul:nth-child(11)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h3:nth-child(12)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > ul:nth-child(13)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h3:nth-child(14)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > ul:nth-child(15)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h3:nth-child(16)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > ul:nth-child(17)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h3:nth-child(18)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > ul:nth-child(19)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h3:nth-child(20)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > ul:nth-child(21)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h3:nth-child(22)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > ul:nth-child(23)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h3:nth-child(24)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > ul:nth-child(25)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h2:nth-child(27)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(28)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h2:nth-child(29)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(30)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h2:nth-child(31)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(32)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h2:nth-child(33)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(34)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h2:nth-child(35)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(36)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h2:nth-child(37)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(38)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h3:nth-child(39)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > ol:nth-child(40)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h3:nth-child(41)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > ol:nth-child(42)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(43)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > h2",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(3)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > h3:nth-child(4)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(5)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(6)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > h3:nth-child(7)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(8)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(9)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > h3:nth-child(10)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(11)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(12)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > h3:nth-child(13)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(14)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > ul:nth-child(15)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(16)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > ul:nth-child(17)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(18)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > h3:nth-child(19)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(20)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > h3:nth-child(21)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(22)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(23)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(24)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(25)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(26)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(27)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(28)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(29)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(30)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(31)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(32)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(33)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > h3:nth-child(34)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(35)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(36)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > h3:nth-child(37)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(38)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > ul:nth-child(39)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > h3:nth-child(40)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(41)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(42)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(43)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > ul:nth-child(44)",
          "#wpb-content-root > div > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1740664243412",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(4)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > h1",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(2)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(3)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > ul:nth-child(4)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > h2:nth-child(5)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(6)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > ul:nth-child(7)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > h2:nth-child(8)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(9)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(10)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > h2:nth-child(11)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > ul:nth-child(12)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(13)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(14)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(15)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > div > h2",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > div > h3",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > div > ul",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > div > p",
          "#wpb-content-root > div > div > div > div > div > div > div > h2:nth-child(5)",
          "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(6)",
          "#wpb-content-root > div > div > div > div > div > div > div > h3:nth-child(7)",
          "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(8)",
          "#wpb-content-root > div > div > div > div > div > div > div > h3:nth-child(9)",
          "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(10)",
          "#wpb-content-root > div > div > div > div > div > div > div > h3:nth-child(12)",
          "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(13)",
          "#wpb-content-root > div > div > div > div > div > div > div > h3:nth-child(14)",
          "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(15)",
          "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(16)",
          "#wpb-content-root > div > div > div > div > div > div > div > h2:nth-child(17)",
          "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(18)",
          "#wpb-content-root > div > div > div > div > div > div > div > h2:nth-child(19)",
          "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(20)",
          "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(21)",
          "#post-19628 > div > div.post_image",
          "#post-19628 > div > div.post_text > div > h1",
          "#post-19628 > div > div.post_text > div > div",
          "#post-19628 > div > div.post_text > div > p",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > div > div > h3",
          "#post-19623 > div > div.post_image",
          "#post-19623 > div > div.post_text > div > h1",
          "#post-19623 > div > div.post_text > div > div",
          "#post-19623 > div > div.post_text > div > p",
          "#post-1 > div > div.post_image",
          "#post-1 > div > div.post_text > div > h1",
          "#post-1 > div > div.post_text > div > div",
          "#post-1 > div > div.post_text > div > p",
          "#yext-provider-cards > div.providers-title",
          "#wpb-content-root > div > div > div > div > div > div > div > h2:nth-child(3)",
          "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(5)",
          "#wpb-content-root > div > div > div > div > div > div > div > h2:nth-child(6)",
          "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(7)",
          "#wpb-content-root > div > div > div > div > div > div > div > h3",
          "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(9)",
          "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(11)",
          "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(12)",
          "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(14)",
          "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(16)",
          "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(17)",
          "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(19)",
          "#wpb-content-root > div > div > div > div > div > div > div > h2:nth-child(20)",
          "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(22)",
          "#wpb-content-root > div > div > div > div > div > div > div > h2:nth-child(23)",
          "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(24)",
          "#wpb-content-root > div > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#wpb-content-root > div > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner > div > div > div > div > div.wpb_single_image.wpb_content_element.vc_align_left",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1779890059086",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div:nth-child(2)",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > h3",
          "#wpb-content-root > div:nth-child(4) > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(4)",
          "#wpb-content-root > div > div > div > div > div > div > div > h2:nth-child(7)",
          "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(8)",
          "#wpb-content-root > div > div > div > div > div > div > div > h2:nth-child(9)",
          "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(10)",
          "#wpb-content-root > div > div > div > div > div > div > div > h2:nth-child(11)",
          "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(12)",
          "#wpb-content-root > div:nth-child(3)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h2",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(5)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(6)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h3:nth-child(7)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h4:nth-child(8)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(9)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h4:nth-child(10)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(11)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h4:nth-child(12)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(13)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h4:nth-child(14)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(15)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h4:nth-child(17)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(18)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h4:nth-child(19)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(20)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h4:nth-child(21)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(22)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h4:nth-child(23)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(24)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h3:nth-child(25)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h4:nth-child(26)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(27)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h4:nth-child(28)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(29)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h4:nth-child(30)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(31)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h4:nth-child(32)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(33)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h4:nth-child(34)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(35)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h4:nth-child(36)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(37)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h4:nth-child(38)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(39)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(41)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1593799885595",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1596036314524",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > h1",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(2)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(3)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(4)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > h2:nth-child(2)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(5)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > ul:nth-child(6)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(7)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > h2:nth-child(8)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > h3:nth-child(9)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(10)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(11)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(12)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > ul:nth-child(13)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > h3:nth-child(14)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(15)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(16)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(17)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(18)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(19)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(20)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(21)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(22)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(23)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(24)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > h3:nth-child(25)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(26)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(27)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(28)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > h2:nth-child(30)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > h3:nth-child(31)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(32)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(33)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(34)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > ul:nth-child(35)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(36)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > h3:nth-child(37)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(38)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(39)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > h3:nth-child(40)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(41)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(4) > div > h2",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(4) > div > div.elementor-element.elementor-element-78f2f58.elementor-widget.elementor-widget-theme-post-title.elementor-page-title.elementor-widget-heading",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(4) > div > div.elementor-element.elementor-element-a8abf36.elementor-widget.elementor-widget-theme-post-content",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > h2:nth-child(3)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(4)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > ul:nth-child(5)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > h2:nth-child(6)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(7)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > ul:nth-child(8)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > h2:nth-child(9)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > ul:nth-child(11)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > h2:nth-child(12)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > h2:nth-child(13)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div:nth-child(1)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.vc_custom_1629732639611 > div > div > div > div > div:nth-child(1)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.vc_custom_1629732639611 > div > div > div > div > div.wpb_single_image.wpb_content_element.vc_align_left",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.vc_custom_1629732639611 > div > div > div > div > div:nth-child(3)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div:nth-child(3)",
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted > ul",
          "#wpb-content-root > div:nth-child(1) > div > div:nth-child(1)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1593571478090",
          "#wpb-content-root > div:nth-child(5)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > h2:nth-child(2)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > h3:nth-child(3)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > h3:nth-child(5)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(8)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > ul",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > h2:nth-child(16)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(17)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(18)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(19)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(3)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > ul:nth-child(7)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(8)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h3",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(10)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(12)",
          "#covid-test-pricing",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h4:nth-child(15)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(16)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(21)",
          "#wpb-content-root > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > h2:nth-child(1)",
          "#wpb-content-root > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > h3",
          "#wpb-content-root > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > p",
          "#wpb-content-root > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > h2:nth-child(6)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div:nth-child(1)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div:nth-child(3)",
          "#wpb-content-root > div:nth-child(5) > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#wpb-content-root > div:nth-child(6)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(6)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(8)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(10)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(12)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(14)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(16)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(18)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(20)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(22)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(24)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(26)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(28)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(30)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(32)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > article > div.beacon_content.beacon_content_title",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > article > div.beacon_content.Article > section:nth-child(2)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > article > div.beacon_content.Article > section.mayo-section.general-terms-and-conditions",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > article > div.beacon_content.Article > div.beacon_content.beacon_content_last_update",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > article > div.beacon-copyright",
          "#ad-unit-loc",
          "#yext-provider-cards > h4",
          "#yext-service-cards > h4",
          "#yext-location-cards > h4",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > h2",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > h2",
          "#wpb-content-root > div > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1641920874889",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1541008141879",
          "#wpb-content-root > div:nth-child(3) > div > div.wpb_column.vc_column_container.vc_col-sm-12.vc_col-has-fill",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(1)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(5)",
          "#post-26 > div.post_content_holder > div.post_image",
          "#post-26 > div.post_content_holder > div.post_text > div > h1",
          "#post-26 > div.post_content_holder > div.post_text > div > div.post_info",
          "#wpb-content-root",
          "#post-26 > div.single_tags.clearfix",
          "#post-30924 > div.post_content_holder > div.post_image",
          "#post-30924 > div.post_content_holder > div.post_text > div > h1",
          "#post-30924 > div.post_content_holder > div.post_text > div > div",
          "#post-30924 > div.post_content_holder > div.post_text > div > h3",
          "#post-30924 > div.post_content_holder > div.post_text > div > p:nth-child(4)",
          "#post-30924 > div.post_content_holder > div.post_text > div > p:nth-child(5)",
          "#post-30924 > div.post_content_holder > div.post_text > div > p:nth-child(6)",
          "#post-30924 > div.post_content_holder > div.post_text > div > p:nth-child(7)",
          "#post-30924 > div.post_content_holder > div.post_text > div > p:nth-child(8)",
          "#post-30924 > div.post_content_holder > div.post_text > div > p:nth-child(9)",
          "#post-30924 > div.post_content_holder > div.post_text > div > p:nth-child(10)",
          "#post-30924 > div.post_content_holder > div.post_text > div > p:nth-child(11)",
          "#post-30924 > div.post_content_holder > div.post_text > div > p:nth-child(12)",
          "#post-30924 > div.post_content_holder > div.post_text > div > p:nth-child(13)",
          "#post-30924 > div.post_content_holder > div.post_text > div > h4",
          "#post-30924 > div.post_content_holder > div.post_text > div > p:nth-child(15)",
          "#post-30924 > div.single_tags.clearfix",
          "#post-30900 > div.post_content_holder > div.post_image",
          "#post-30900 > div.post_content_holder > div.post_text > div > h1",
          "#post-30900 > div.post_content_holder > div.post_text > div > div",
          "#post-30900 > div.post_content_holder > div.post_text > div > h2:nth-child(3)",
          "#post-30900 > div.post_content_holder > div.post_text > div > p:nth-child(4)",
          "#post-30900 > div.post_content_holder > div.post_text > div > h2:nth-child(5)",
          "#post-30900 > div.post_content_holder > div.post_text > div > p:nth-child(6)",
          "#post-30900 > div.post_content_holder > div.post_text > div > h2:nth-child(7)",
          "#post-30900 > div.post_content_holder > div.post_text > div > p:nth-child(8)",
          "#post-30900 > div.post_content_holder > div.post_text > div > h2:nth-child(9)",
          "#post-30900 > div.post_content_holder > div.post_text > div > p:nth-child(10)",
          "#post-30900 > div.post_content_holder > div.post_text > div > h2:nth-child(11)",
          "#post-30900 > div.post_content_holder > div.post_text > div > p:nth-child(12)",
          "#post-30900 > div.post_content_holder > div.post_text > div > h2:nth-child(13)",
          "#post-30900 > div.post_content_holder > div.post_text > div > p:nth-child(14)",
          "#post-30900 > div.post_content_holder > div.post_text > div > h2:nth-child(15)",
          "#post-30900 > div.post_content_holder > div.post_text > div > p:nth-child(16)",
          "#post-30900 > div.post_content_holder > div.post_text > div > p:nth-child(17)",
          "#post-30900 > div.post_content_holder > div.post_text > div > p:nth-child(18)",
          "#post-30900 > div.post_content_holder > div.post_text > div > p:nth-child(19)",
          "#post-30900 > div.post_content_holder > div.post_text > div > p:nth-child(20)",
          "#post-30900 > div.post_content_holder > div.post_text > div > p:nth-child(21)",
          "#post-30900 > div.post_content_holder > div.post_text > div > p:nth-child(22)",
          "#post-30900 > div.single_tags.clearfix",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(11)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(12)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(16)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(20)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(21)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(22)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(23)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(24)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(25)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(27)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(28)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(29)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(30)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(31)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(32)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(33)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(34)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(35)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(36)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(37)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(38)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(39)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(40)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(42)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(43)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(44)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(45)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(46)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(47)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(48)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1596050643169 > div > div > div > div > div > div > div > h2",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div:nth-child(3)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1634591985839 > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1593799885595 > div > div > div > div > div > div > p:nth-child(2)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1593799885595 > div > div > div > div > div > div > p:nth-child(3)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(15)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(17)",
          "#wpb-content-root > div > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div:nth-child(1) > div > div:nth-child(1)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > h2",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > h3",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > div > div > div > div",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1593571478090 > div > div > div > div > div:nth-child(1)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1593571478090 > div > div > div > div > div:nth-child(2)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div:nth-child(2)",
          "#wpb-content-root > div:nth-child(4) > div > div > div > div > div > div > div > h3",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > div > div > div > div:nth-child(1)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > div > div > div > div.wpb_single_image.wpb_content_element.vc_align_left",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > div > div > div > div:nth-child(3)",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(2) > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div:nth-child(4) > div > div > h3",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div:nth-child(4) > div > div > p",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div:nth-child(5) > div > div > h3",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div:nth-child(5) > div > div > p",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_widgetised_column.wpb_content_element",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.service-detail-row.vc_custom_1596030228997 > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#wpb-content-root > div > div > div > div > div > div > div > h2",
          "#wpb-content-root > div > div > div > div > div > div > div > div.elementor-element.elementor-element-acbc784.elementor-widget.elementor-widget-text-editor",
          "#wpb-content-root > div > div > div > div > div > div > div > div.elementor-element.elementor-element-1e6ea8d.elementor-widget.elementor-widget-text-editor",
          "#wpb-content-root > div > div > div > div > div > div > div > div.elementor-element.elementor-element-2549311.elementor-widget.elementor-widget-oew-buttons",
          "#wpb-content-root > div > div > div > div > div > div > div > div.elementor-element.elementor-element-b664667.elementor-widget.elementor-widget-heading",
          "#wpb-content-root > div > div > div > div > div > div > div > div.elementor-element.elementor-element-2bfede4.elementor-widget.elementor-widget-text-editor",
          "#wpb-content-root > div > div > div > div > div > div > div > div.elementor-element.elementor-element-8b019e2.elementor-widget.elementor-widget-heading",
          "#wpb-content-root > div > div > div > div > div > div > div > div.elementor-element.elementor-element-0dd257b.elementor-widget.elementor-widget-text-editor",
          "#wpb-content-root > div > div > div > div > div > div > div > div.elementor-element.elementor-element-a7ce208.elementor-widget.elementor-widget-heading",
          "#wpb-content-root > div > div > div > div > div > div > div > div.elementor-element.elementor-element-85abf5c.elementor-widget.elementor-widget-text-editor",
          "#wpb-content-root > h2:nth-child(4)",
          "#wpb-content-root > h2:nth-child(5)",
          "#wpb-content-root > h1:nth-child(7)",
          "#wpb-content-root > h3:nth-child(8)",
          "#wpb-content-root > h3:nth-child(9)",
          "#wpb-content-root > h3:nth-child(10)",
          "#wpb-content-root > h3:nth-child(11)",
          "#wpb-content-root > h3:nth-child(12)",
          "#wpb-content-root > h3:nth-child(13)",
          "#wpb-content-root > h2:nth-child(14)",
          "#wpb-content-root > h3:nth-child(15)",
          "#wpb-content-root > h2:nth-child(17)",
          "#wpb-content-root > h3:nth-child(18)",
          "#wpb-content-root > h2:nth-child(19)",
          "#wpb-content-root > p:nth-child(20)",
          "#wpb-content-root > ol",
          "#wpb-content-root > p:nth-child(22)",
          "#wpb-content-root > h3:nth-child(23)",
          "#wpb-content-root > h3:nth-child(24)",
          "#wpb-content-root > h3:nth-child(25)",
          "#wpb-content-root > h3:nth-child(26)",
          "#wpb-content-root > h3:nth-child(27)",
          "#wpb-content-root > h3:nth-child(28)",
          "#wpb-content-root > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > h3",
          "#wpb-content-root > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > ul",
          "#wpb-content-root > div:nth-child(4) > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
          "#wpb-content-root > div > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.vc_custom_1562618498113",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.service-detail-row.vc_custom_1593800906920 > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "#wpb-content-root > div > div > div > div > div > a",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner",
          "#wpb-content-root > div > div > div > div > div > div.call_to_action.simple",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(6)",
          "#wpb-content-root > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > article > div.beacon_content.Article > div.lang-toggle",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div > div > div:nth-child(1)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div > div > div:nth-child(2)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div > div > div:nth-child(3)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div > div > div:nth-child(4)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div > div > div:nth-child(5)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div > div > div:nth-child(6)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div > div > div:nth-child(7)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div > div > div:nth-child(8)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1596050643169 > div > div > div > div > div > div > div > div > div > div:nth-child(1)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1596050643169 > div > div > div > div > div > div > div > div > div > div:nth-child(2)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1596050643169 > div > div > div > div > div > div > div > div > div > div:nth-child(3)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1596050643169 > div > div > div > div > div > div > div > div > div > div:nth-child(4)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1596050643169 > div > div > div > div > div > div > div > div > div > div:nth-child(5)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1596050643169 > div > div > div > div > div > div > div > div > div > div:nth-child(6)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1596050643169 > div > div > div > div > div > div > div > div > div > div:nth-child(7)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1596050643169 > div > div > div > div > div > div > div > div > div > div:nth-child(8)",
          "#wpb-content-root > div:nth-child(4) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "#wpb-content-root > div:nth-child(5) > div > div > div > div > a",
          "#wpb-content-root > div > div > div > div > div > a:nth-child(4)",
          "#wpb-content-root > div > div > div > div > div > a:nth-child(9)",
          "#wpb-content-root > div > div > div > div > div > a:nth-child(13)",
          "#wpb-content-root > div > div > div > div > div > a:nth-child(18)",
          "#wpb-content-root > div > div > div > div > div > a:nth-child(19)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.service-detail-row.vc_custom_1596030228997 > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "body > div.wrapper > div > div > div > div.container",
          "#wpb-content-root > div > div > div > div > div > div > div > div:nth-child(3)",
          "#wpb-content-root > div > div > div > div > div > div > div > div:nth-child(11)"
        ]
      },
      {
        "id": "row-1",
        "name": "main column row 1",
        "selector": [
          "#wpb-content-root > div.vc_row:nth-of-type(1)"
        ],
        "style": null,
        "blocks": [
          "cards-teaser",
          "columns-media",
          "accordion-faq",
          "location-cards",
          "article-list",
          "cta-callout",
          "photo-gallery",
          "cards-provider",
          "event-list",
          "event-details",
          "table",
          "columns-tiles",
          "embed-video"
        ],
        "defaultContent": []
      },
      {
        "id": "row-2",
        "name": "main column row 2",
        "selector": [
          "#wpb-content-root > div.vc_row:nth-of-type(2)"
        ],
        "style": null,
        "blocks": [
          "cards-teaser",
          "columns-media",
          "accordion-faq",
          "location-cards",
          "article-list",
          "cta-callout",
          "photo-gallery",
          "cards-provider",
          "event-list",
          "event-details",
          "table",
          "columns-tiles",
          "embed-video"
        ],
        "defaultContent": []
      },
      {
        "id": "row-3",
        "name": "main column row 3",
        "selector": [
          "#wpb-content-root > div.vc_row:nth-of-type(3)"
        ],
        "style": null,
        "blocks": [
          "cards-teaser",
          "columns-media",
          "accordion-faq",
          "location-cards",
          "article-list",
          "cta-callout",
          "photo-gallery",
          "cards-provider",
          "event-list",
          "event-details",
          "table",
          "columns-tiles",
          "embed-video"
        ],
        "defaultContent": []
      },
      {
        "id": "row-4",
        "name": "main column row 4",
        "selector": [
          "#wpb-content-root > div.vc_row:nth-of-type(4)"
        ],
        "style": null,
        "blocks": [
          "cards-teaser",
          "columns-media",
          "accordion-faq",
          "location-cards",
          "article-list",
          "cta-callout",
          "photo-gallery",
          "cards-provider",
          "event-list",
          "event-details",
          "table",
          "columns-tiles",
          "embed-video"
        ],
        "defaultContent": []
      },
      {
        "id": "row-5",
        "name": "main column row 5",
        "selector": [
          "#wpb-content-root > div.vc_row:nth-of-type(5)"
        ],
        "style": null,
        "blocks": [
          "cards-teaser",
          "columns-media",
          "accordion-faq",
          "location-cards",
          "article-list",
          "cta-callout",
          "photo-gallery",
          "cards-provider",
          "event-list",
          "event-details",
          "table",
          "columns-tiles",
          "embed-video"
        ],
        "defaultContent": []
      },
      {
        "id": "row-6",
        "name": "main column row 6",
        "selector": [
          "#wpb-content-root > div.vc_row:nth-of-type(6)"
        ],
        "style": null,
        "blocks": [
          "cards-teaser",
          "columns-media",
          "accordion-faq",
          "location-cards",
          "article-list",
          "cta-callout",
          "photo-gallery",
          "cards-provider",
          "event-list",
          "event-details",
          "table",
          "columns-tiles",
          "embed-video"
        ],
        "defaultContent": []
      },
      {
        "id": "row-7",
        "name": "main column row 7",
        "selector": [
          "#wpb-content-root > div.vc_row:nth-of-type(7)"
        ],
        "style": null,
        "blocks": [
          "cards-teaser",
          "columns-media",
          "accordion-faq",
          "location-cards",
          "article-list",
          "cta-callout",
          "photo-gallery",
          "cards-provider",
          "event-list",
          "event-details",
          "table",
          "columns-tiles",
          "embed-video"
        ],
        "defaultContent": []
      },
      {
        "id": "row-8",
        "name": "main column row 8",
        "selector": [
          "#wpb-content-root > div.vc_row:nth-of-type(8)"
        ],
        "style": null,
        "blocks": [
          "cards-teaser",
          "columns-media",
          "accordion-faq",
          "location-cards",
          "article-list",
          "cta-callout",
          "photo-gallery",
          "cards-provider",
          "event-list",
          "event-details",
          "table",
          "columns-tiles",
          "embed-video"
        ],
        "defaultContent": []
      },
      {
        "id": "row-9",
        "name": "main column row 9",
        "selector": [
          "#wpb-content-root > div.vc_row:nth-of-type(9)"
        ],
        "style": null,
        "blocks": [
          "cards-teaser",
          "columns-media",
          "accordion-faq",
          "location-cards",
          "article-list",
          "cta-callout",
          "photo-gallery",
          "cards-provider",
          "event-list",
          "event-details",
          "table",
          "columns-tiles",
          "embed-video"
        ],
        "defaultContent": []
      },
      {
        "id": "row-10",
        "name": "main column row 10",
        "selector": [
          "#wpb-content-root > div.vc_row:nth-of-type(10)"
        ],
        "style": null,
        "blocks": [
          "cards-teaser",
          "columns-media",
          "accordion-faq",
          "location-cards",
          "article-list",
          "cta-callout",
          "photo-gallery",
          "cards-provider",
          "event-list",
          "event-details",
          "table",
          "columns-tiles",
          "embed-video"
        ],
        "defaultContent": []
      },
      {
        "id": "row-11",
        "name": "main column row 11",
        "selector": [
          "#wpb-content-root > div.vc_row:nth-of-type(11)"
        ],
        "style": null,
        "blocks": [
          "cards-teaser",
          "columns-media",
          "accordion-faq",
          "location-cards",
          "article-list",
          "cta-callout",
          "photo-gallery",
          "cards-provider",
          "event-list",
          "event-details",
          "table",
          "columns-tiles",
          "embed-video"
        ],
        "defaultContent": []
      },
      {
        "id": "row-12",
        "name": "main column row 12",
        "selector": [
          "#wpb-content-root > div.vc_row:nth-of-type(12)"
        ],
        "style": null,
        "blocks": [
          "cards-teaser",
          "columns-media",
          "accordion-faq",
          "location-cards",
          "article-list",
          "cta-callout",
          "photo-gallery",
          "cards-provider",
          "event-list",
          "event-details",
          "table",
          "columns-tiles",
          "embed-video"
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
      "https://www.beaconhealthsystem.org/20068-2/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/achievements-accomplishments-and-accolades-in-2018/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/acute-care/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/adult-inpatient-mental-health-care/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/advance-directives/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/alert/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/anxiety/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/arthritis/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/associate-resources/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/associate-resources/health/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/athletic-trainers/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/back-and-spine-care/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/balloon-sinuplasty/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/beacon-academy/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/beacon-allegan-volunteers/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/beacon-cancer-care-support-team/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/beacon-connected-care/for-employers/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/beacon-connected-care/scheduled-visits/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/beacon-connected-care/troubleshooting/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/beacon-dowagiac-volunteer-information/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/beacon-home-care-pharmacy/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/beacon-kalamazoo-birthing-center/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/beacon-kalamazoo-birthing-center/virtual-tour/": [
        "div.geo-modal",
        "div.vc_column-inner > div:nth-child(1) > div:nth-child(4)",
        "div.vc_column-inner > div:nth-child(1) > div:nth-child(5)"
      ],
      "https://www.beaconhealthsystem.org/beacon-kalamazoo-volunteers/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/beacon-medical-group-missed-appointment-policy/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/beacon-pharmacy-services/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/beacon-specialty-pharmacy-services/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/behavioral-health-conditions/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/behavioral-health-education-and-resources/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/benefits-contact-information/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/blog/breastfeeding/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/blog/clase-en-espanol/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/blog/maternity-center-tours/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/blood-cancer-care/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/bone-and-joint-conditions/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/bone-density/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/bone-oncology-care/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/bone-oncology-care/bone-cyst/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/bone-oncology-care/chondroma/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/bone-oncology-care/osteochondroma/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/brain-injury-intensive-outpatient-program/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/breast-care-education-and-resources/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/breast-care-services-and-procedures/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/breast-care/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/breastfeeding-services/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/business-services/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/business-services/correctional-health-care-staffing/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/business-services/occupational-health/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/business-services/school-nursing/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/cancer-care-at-beacon-what-to-expect/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/cancer-care-resources/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/cancer-care/three-ways-to-support-a-cancer-patient/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/cancer-education-and-resources/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/cancer-publications/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/cancer-research/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/cancer-services/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/cancer-treatment-specialties/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/cardiac-therapy/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/cardiopulmonary-rehabilitation/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/cardiovascular-testing/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/care-coordination/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/childbirth-classes/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/childbirth-e-class/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/common-orthopedic-conditions/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/community-hospital-of-bremen-volunteers/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/community-support-request-form/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/computed-tomography-ct-scans/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/concussion-clinic/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/concussions/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/contact-us/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/courier-services/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/ct-pet-scan/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/ct-scan/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/da-vinci-robotic-surgery/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/depression-services/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/dexa-scans-bone-density/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/diabetes-care/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/dining-options/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/disclaimers/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/discounts/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/elbow-care/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/elkhart-general-center-for-women-and-children/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/elkhart-general-childbirth-classes/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/elkhart-general-volunteer-faq/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/elkhart-general-volunteer-orientation-dates/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/elkhart-general-volunteer-requirements/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/elkhart-general-volunteer-service-areas/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/emergency-education-and-resources/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/flu-clinic-dates-and-locations/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/foot-and-ankle-care/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/foot-ankle-care/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/disability/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/education/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/retirement/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/fractures/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/genetic-counseling/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/gift-shops/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/gynecologic-cancer-care/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/gynecologic-oncology/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/gynecology/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/hand-wrist-and-elbow-care/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/hand-wrist-and-elbow-care/mallet-finger/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/hand-wrist-care/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/hello-world/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/hip-care/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/hip-care/hip-fracture-education/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/hip-care/snapping-hip/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/homecare-and-hospice-services/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/hospital-chargemaster/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/hospital-price-transparency-and-price-estimator-tool/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/hospitalist-program/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/hospitals/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/how-balloon-sinuplasty-technology-works/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/hybrid-operating-suites/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/indiana-inpatient-palliative-care/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/information-about-nondiscrimination-and-accessibility-to-quality-health-care/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/inpatient-mental-health-care-for-adolescents/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/inpatient-rehabilitation/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/interventional-psychiatric-treatments/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/joint-replacement/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/ketamine-therapy/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/kidney-health/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/knee-care/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/language-interpreters/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/leadership/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/library/terms-of-use/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/life-insurance/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/lung-cancer-care/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/maternal-transport/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/maternity/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/mayo-clinic-care-network/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/measles-resources/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/medical-nutrition-therapy/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/medical-oncology/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/medical-records/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/memorial-childbirth-center/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/memorial-childbirth-center/tour/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/memorial-childbirth-classes/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/memorial-childbirth-unit/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/memorial-emergency-care-center-and-memorial-leighton-trauma-center/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/memorial-hospital-volunteers/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/memorial-special-care-obstetrics/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/memorial-volunteer-orientation-dates/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/memorial-volunteer-requirements/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/memorial-volunteer-service-areas/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/memorial-volunteers-faqs/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/mental-and-behavioral-health-care/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/michigan-inpatient-palliative-care/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/michigan-outpatient-palliative-care/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/midwifery/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/mini-medical-university-for-teens/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/mission-vision-and-values/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/mother-baby-unit/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/mri-services/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/musculoskeletal-testing/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/neck-and-head-care/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/neurological-rehabilitation/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/neurological-testing/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/news/2017/10/25/healthiest-workplaces/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/news/2018/05/08/beacon-expands-to-deliver-convenient-access/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/news/2018/06/01/notice-of-data-privacy-event/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/non-surgical-weight-loss-options/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/notices/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/nuclear-medicine/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/occupational-nursing/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/occupational-therapy/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/orthopedic-care-at-beacon/": [
        "div.wp-video-popup-wrapper",
        "a.wp-video-popup",
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/orthopedic-care-team/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/orthopedic-education-and-resources/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/orthopedic-oncology/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/orthopedic-specialties/": [
        "div.blog-three-up > div:nth-child(1) > div:nth-child(1)",
        "div.blog-three-up > div:nth-child(1) > a:nth-child(1)",
        "div.blog-three-up > div:nth-child(2) > div:nth-child(1)",
        "div.blog-three-up > div:nth-child(2) > a:nth-child(1)",
        "div.wp-video-popup-wrapper",
        "a.wp-video-popup",
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/orthopedic-specialties/shoulder-care/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/orthopedic-trauma-surgery/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/outpatient-rehabilitation-services/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/paid-time-off/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/pain-treatment-options/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/palliative-care/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/paragon-clinics/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/parking/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/patient-care-concerns/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/patient-guide-to-surveys-and-ratings/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/patient-privacy/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/patient-rights-and-responsibilities/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/patient-safety-and-security/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/patients-and-visitors/digital-registration/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/patients-and-visitors/facility-dogs/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/patients-and-visitors/room-service/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/patients-and-visitors/visiting-hours-policies/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/paws-program/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/pediatric-hematology-and-oncology/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/pediatrics-education-and-support/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/physical-therapy/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/physical-therapy/athletic-training-and-physical-therapy-whats-the-difference/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/post-traumatic-stress-disorder/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/psychosis/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/pulmonary-rehabilitation/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/radiation-oncology/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/radiology/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/recreational-therapy/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/rehabilitation-service-locations/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/reportable-events/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/schizophrenia/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/scholarships-and-tuition-reimbursement/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/services/maternity/bremen-obstetrics/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/services/mental-and-behavioral-health-care/attention-deficit-hyperactivity-disorder-adhd/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/services/mental-and-behavioral-health-care/bipolar-disorder/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/services/sports-surgeries/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/shoulder-care/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/sleep-centers/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/sleep-disorders-care-team/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/speech-therapy/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/spiritual-care/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/sports-medicine-clinic/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/sports-medicine/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/sprains-chronic-pain/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/spravato-nasal-spray/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/stop-bang-evaluation/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/strategic-initiatives/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/suicide-prevention-and-psychiatric-emergency-services/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/surgery-services-and-procedures/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/surgery/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/surgical-services/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/swing-bed-program/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/temporary-medical-staffing/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/the-benefits-of-balloon-sinuplasty-technology/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/the-daisy-award-for-extraordinary-nurses/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/the-sunshine-award-nominate-a-beacon-associate-who-shines/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/three-rivers-health-birthing-center/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/three-rivers-health-storm-recovery/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/three-rivers-health-volunteer-opportunities/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/transcranial-magnetic-stimulation/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/trauma-team/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/treatment-options-for-heavy-menstrual-bleeding/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/treatment-options-for-sleep-disorders/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/types-of-sleep-disorders/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/ultrasound/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/volunteer-at-beacon-health-system/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/volunteer-at-beacon-health-system/elkhart-general-hospital-volunteers/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/website-privacy-statement/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/wellness/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/what-is-endometriosis/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/what-is-overactive-bladder/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/where-to-go/getcoronavirus-covid-19/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/workplace-wiki/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/wound-care-2/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/wound-care-services-and-procedures/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/wound-care-team/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/x-ray-services/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/your-beacon-benefits/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/your-behavioral-health-care-team/": [
        "div.geo-modal"
      ],
      "https://www.beaconhealthsystem.org/your-path-to-healing/": [
        "div.geo-modal"
      ]
    }
  };
  var parsers = {
    "alert-banner": parse,
    "breadcrumbs": parse2,
    "cards-teaser": parse3,
    "columns-media": parse4,
    "accordion-faq": parse5,
    "location-cards": parse6,
    "cta-callout": parse7,
    "photo-gallery": parse8,
    "article-list": parse9,
    "cards-provider": parse10,
    "event-list": parse11,
    "event-details": parse12,
    "table": parse13,
    "columns-tiles": parse14,
    "embed-video": parse15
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
  var import_sidebar_content_page_default = {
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
  return __toCommonJS(import_sidebar_content_page_exports);
})();
