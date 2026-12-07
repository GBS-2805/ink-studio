(() => {
  // services/blockAtoms.ts
  var TEXTY = /* @__PURE__ */ new Set(["h1", "h2", "h3", "h4", "h5", "h6", "p", "span", "a", "button", "label", "li", "td", "th", "strong", "em", "small", "code", "blockquote", "figcaption", "summary", "div"]);
  function collectBlockAtoms(win, root, baseHref, natW, natH) {
    try {
      const doc = root.ownerDocument || root;
      const scope = doc && doc.body || root;
      scope.querySelectorAll("[data-ink-atom]").forEach((el) => el.removeAttribute("data-ink-atom"));
    } catch {
    }
    const inlineKids = (el) => Array.prototype.every.call(el.children, (c) => {
      const ccs = win.getComputedStyle(c);
      return ccs.display.startsWith("inline") || c.tagName.toLowerCase() === "svg" || c.tagName.toLowerCase() === "br";
    });
    let rootCand = null;
    const rootCands = [];
    const scan = (relaxed) => {
      const cands2 = [];
      root.querySelectorAll("*").forEach((el) => {
        const tag = el.tagName.toLowerCase();
        const cs = win.getComputedStyle(el);
        if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) return;
        const r = el.getBoundingClientRect();
        if (r.width < 8 || r.height < 6) return;
        const isTextRun = (el.textContent || "").trim().length > 0 && el.childElementCount > 0 && inlineKids(el);
        if (r.width > natW * 0.98 && r.height > natH * 0.9 && !(relaxed && isTextRun)) {
          if (!relaxed) rootCands.push(el);
          return;
        }
        if (tag === "script" || tag === "style" || tag === "noscript" || tag === "br" || tag === "path" || tag === "circle" || tag === "rect" || tag === "line" || tag === "g") return;
        if (tag === "button" && (el.textContent || "").trim().toLowerCase() === "atoms") return;
        const kids = el.childElementCount;
        let keep = false;
        let textRun = false;
        if (tag === "img" || tag === "input" || tag === "textarea" || tag === "select") keep = true;
        else if (tag === "svg") keep = r.width >= 10 && r.height >= 10;
        else if (tag === "button") keep = true;
        else if (kids === 0) keep = (el.textContent || "").trim().length > 0 || cs.backgroundColor !== "rgba(0, 0, 0, 0)" || (parseFloat(cs.borderTopWidth) || 0) > 0.5;
        else if (TEXTY.has(tag)) {
          keep = inlineKids(el);
        } else if (relaxed && kids >= 2 && isTextRun) {
          keep = true;
          textRun = true;
        }
        if (!keep) return;
        cands2.push({ el, r, textRun });
      });
      return cands2;
    };
    let cands = scan(false);
    if (!cands.length) cands = scan(true);
    const within = (big, small) => big.left <= small.left + 1 && big.top <= small.top + 1 && big.right >= small.right - 1 && big.bottom >= small.bottom - 1;
    const kept = [];
    for (const c of cands) {
      if (c.el.tagName.toLowerCase() === "button") kept.push(c);
    }
    const others = cands.filter((c) => c.el.tagName.toLowerCase() !== "button");
    others.sort((a, b) => b.r.width * b.r.height - a.r.width * a.r.height);
    for (const c of others) {
      if (kept.some((k) => within(k.r, c.r))) continue;
      if (TEXTY.has(c.el.tagName.toLowerCase()) && kept.some((k) => within(c.r, k.r))) continue;
      if (kept.some((k) => within(k.r, c.r))) continue;
      kept.push(c);
    }
    const atoms = [];
    const paintedRoot = (el) => {
      try {
        const cs = win.getComputedStyle(el);
        return cs.backgroundColor && cs.backgroundColor !== "rgba(0, 0, 0, 0)" && cs.backgroundColor !== "transparent" || !!(cs.backgroundImage && cs.backgroundImage !== "none");
      } catch {
        return false;
      }
    };
    rootCand = rootCands.find(paintedRoot) || rootCands[0] || null;
    if (rootCand) {
      try {
        rootCand.setAttribute("data-ink-atom", "bg");
      } catch {
      }
      const cs = win.getComputedStyle(rootCand);
      const r = rootCand.getBoundingClientRect();
      const bgm2 = (cs.backgroundColor || "").match(/rgba?\(([^)]+)\)/);
      let bg2 = "transparent";
      let al2 = 0;
      if (bgm2) {
        const p = bgm2[1].split(",").map((x) => parseFloat(x.trim()));
        al2 = p.length > 3 ? p[3] : 1;
        bg2 = "rgb(" + Math.round(p[0]) + "," + Math.round(p[1]) + "," + Math.round(p[2]) + ")";
      }
      atoms.push({
        id: "bg",
        x: Math.round(r.left),
        y: Math.round(r.top),
        w: Math.round(r.width),
        h: Math.round(r.height),
        kind: "box",
        tag: (rootCand.tagName || "div").toLowerCase(),
        text: "",
        bg: bg2,
        bgAlpha: al2,
        gradient: !!(cs.backgroundImage && cs.backgroundImage !== "none"),
        color: cs.color,
        radius: 0,
        stroke: "transparent",
        strokeW: 0,
        fontSize: 0,
        fontWeight: "",
        fontFamily: "",
        opacity: parseFloat(cs.opacity) || 1
      });
    }
    kept.forEach((c, i) => {
      const id = "a" + i;
      try {
        c.el.setAttribute("data-ink-atom", id);
      } catch {
      }
      const tag = c.el.tagName.toLowerCase();
      const cs = win.getComputedStyle(c.el);
      const bgRaw = cs.backgroundColor;
      const bgm = bgRaw.match(/rgba?\(([^)]+)\)/);
      let bg = "transparent";
      let bgAlpha = 0;
      if (bgm) {
        const parts = bgm[1].split(",").map((s) => parseFloat(s.trim()));
        bgAlpha = parts.length > 3 ? parts[3] : 1;
        bg = "rgb(" + Math.round(parts[0]) + "," + Math.round(parts[1]) + "," + Math.round(parts[2]) + ")";
      }
      const bgImage = cs.backgroundImage;
      const gradient = !!bgImage && bgImage !== "none";
      const strokeW = parseFloat(cs.borderTopWidth) || 0;
      const radius = Math.min(...[cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius].map((v) => parseFloat(v) || 0));
      const text = (c.el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 140);
      let kind = "box";
      let src;
      if (tag === "img") {
        kind = "image";
        const raw = c.el.getAttribute("src") || c.el.getAttribute("data-src") || "";
        try {
          src = raw ? new URL(raw, baseHref).href : void 0;
        } catch {
          src = raw || void 0;
        }
      } else if (!text) {
        const svgEl = tag === "svg" ? c.el : c.el.querySelector("svg");
        if (svgEl) kind = "icon";
      } else if (TEXTY.has(tag) || tag === "svg" || c.textRun) {
        kind = "text";
      }
      const atom = {
        id,
        x: Math.round(c.r.left),
        y: Math.round(c.r.top),
        w: Math.round(c.r.width),
        h: Math.round(c.r.height),
        kind,
        tag,
        text,
        bg,
        bgAlpha,
        gradient,
        color: cs.color,
        radius,
        stroke: strokeW > 0.5 ? cs.borderTopColor : "transparent",
        strokeW,
        fontSize: parseFloat(cs.fontSize) || 12,
        fontWeight: cs.fontWeight,
        fontFamily: (cs.fontFamily.split(",")[0] || "sans-serif").replace(/["']/g, ""),
        opacity: parseFloat(cs.opacity) || 1,
        src
      };
      let tr = null;
      c.el.querySelectorAll("*").forEach((d) => {
        if (d.childElementCount === 0 && (d.textContent || "").trim()) {
          const dr = d.getBoundingClientRect();
          tr = tr ? new DOMRect(Math.min(tr.left, dr.left), Math.min(tr.top, dr.top), Math.max(tr.right, dr.right) - Math.min(tr.left, dr.left), Math.max(tr.bottom, dr.bottom) - Math.min(tr.top, dr.top)) : dr;
        }
      });
      const t = tr;
      if (t) {
        atom.trx = Math.round(t.left);
        atom.tryy = Math.round(t.top);
        atom.trw = Math.round(t.width);
        atom.trh = Math.round(t.height);
      }
      atoms.push(atom);
    });
    return atoms;
  }
  function editsToCssRules(edits, scopePrefix) {
    if (!edits) return "";
    const out = [];
    for (const [id, e] of Object.entries(edits)) {
      if (!e.css) continue;
      const decls = Object.entries(e.css).map(([k, v]) => `${k}: ${v} !important;`).join(" ");
      if (decls) out.push(`${scopePrefix} [data-ink-atom="${id}"] { ${decls} }`);
    }
    return out.join("\n");
  }
  function remapEdits(edits, atoms) {
    if (!edits || !atoms || !atoms.length) return { eff: edits || {}, skip: /* @__PURE__ */ new Set() };
    const norm = (t) => (t || "").replace(/\s+/g, " ").trim();
    const eff = {};
    const skip = /* @__PURE__ */ new Set();
    for (const [id, e] of Object.entries(edits)) {
      let targetId = id;
      if (e.fp && e.fp.text) {
        const key = (a) => a.tag + "|" + norm(a.text);
        const fk = e.fp.tag + "|" + norm(e.fp.text);
        const cur = atoms.find((a) => a.id === id);
        if (!cur || key(cur) !== fk) {
          const match = atoms.find((a) => key(a) === fk) || atoms.find((a) => norm(a.text) === norm(e.fp.text));
          if (match) targetId = match.id;
          else if (e.text !== void 0 && atoms.some((a) => norm(a.text) === norm(e.text))) {
            const landed = (e.fp ? atoms.find((a) => a.tag === e.fp.tag && norm(a.text) === norm(e.text)) : void 0) || atoms.find((a) => norm(a.text) === norm(e.text));
            if (landed && (e.css || e.icon || e.src)) eff[landed.id] = { css: e.css, icon: e.icon, src: e.src };
            skip.add(id);
            continue;
          }
        }
      }
      eff[targetId] = e;
    }
    return { eff, skip };
  }
  function applyDirectEdits(root, edits, iconPaths) {
    if (!edits) return;
    for (const [id, e] of Object.entries(edits)) {
      const el = root.querySelector(`[data-ink-atom="${id}"]`);
      if (!el) continue;
      const iconVal = e.icon && iconPaths ? iconPaths[e.icon] : void 0;
      if (e.icon && iconVal) {
        const svg = el.tagName.toLowerCase() === "svg" ? el : el.querySelector("svg");
        if (svg) {
          if (typeof iconVal === "object" && iconVal.body) {
            const b = iconVal;
            svg.innerHTML = b.body;
            if (b.vb) svg.setAttribute("viewBox", b.vb);
          } else {
            svg.setAttribute("viewBox", "0 0 96 96");
            svg.innerHTML = `<path d="${iconVal}" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
          }
        }
      }
      if (e.src && el.tagName.toLowerCase() === "img") {
        el.src = e.src;
      }
      if (e.text !== void 0) {
        const first = el.children.length ? el.children[0] : null;
        const target = first && first.tagName.toLowerCase() === "span" && (first.textContent || "").trim() ? first : el;
        const norm = (t) => (t || "").replace(/\s+/g, " ").trim();
        if (norm(target.textContent) !== norm(e.text)) {
          const walker = target.ownerDocument.createTreeWalker(target, NodeFilter.SHOW_TEXT);
          const tns = [];
          let tn;
          while (tn = walker.nextNode()) {
            if ((tn.nodeValue || "").trim()) tns.push(tn);
          }
          if (tns.length) {
            tns[0].nodeValue = e.text;
            tns.slice(1).forEach((t) => {
              t.nodeValue = "";
            });
          } else if (!target.children.length) target.textContent = e.text;
        }
      }
    }
  }

  // atom-agent.ts
  var NAT_W = 520;
  var NAT_H = 325;
  var STRIP_CSS = [
    '[data-hook="pane.window"] .rim > div:first-child{display:none!important}',
    '[data-hook="pane.window"] .rim{aspect-ratio:auto!important;border-radius:0!important;border-width:0!important;box-shadow:none!important}',
    '[data-hook="pane.window"] .rim::before,[data-hook="pane.window"] .rim::after{display:none!important}'
  ].join("");
  var BG_STRIP_CSS = [
    "html{color-scheme:light!important}",
    "html,body{background:transparent!important}",
    '[data-hook="pane.window"]{background:transparent!important}',
    '[data-hook="pane.window"] .rim{background:transparent!important}',
    '[data-hook="pane.window"] .rim > *{background:transparent!important}',
    '[data-hook="pane.window"] .rim [data-style]{background:transparent!important}',
    '[data-hook="pane.window"] .rim [data-ready]{background:transparent!important}'
  ].join("");
  var collectAtomInfos = (win, root, baseHref) => {
    const inlineish = (el) => {
      const cs = win.getComputedStyle(el);
      return cs.display.startsWith("inline");
    };
    const cands = [];
    root.querySelectorAll("*").forEach((el) => {
      const tag = el.tagName.toLowerCase();
      const kids = el.childElementCount;
      let keep = false;
      if (kids === 0) keep = true;
      else if (tag === "svg" || tag === "button" || tag === "a" || tag === "input" || tag === "select" || tag === "textarea" || tag === "label" || tag === "img") {
        keep = Array.prototype.every.call(el.children, (c) => inlineish(c) || c.tagName.toLowerCase() === "svg");
      }
      if (!keep) return;
      const cs = win.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") return;
      const r = el.getBoundingClientRect();
      if (r.width < 10 || r.height < 8) return;
      if (r.width > NAT_W * 0.96 && r.height > NAT_H * 0.8) return;
      cands.push({ el, r });
    });
    const infos = [];
    for (const c of cands) {
      const inside = cands.some((o) => o !== c && o.r.left <= c.r.left + 1 && o.r.top <= c.r.top + 1 && o.r.right >= c.r.right - 1 && o.r.bottom >= c.r.bottom - 1);
      if (inside) continue;
      if (infos.some((q) => Math.abs(q.x - c.r.left) < 2 && Math.abs(q.y - c.r.top) < 2 && Math.abs(q.w - c.r.width) < 2 && Math.abs(q.h - c.r.height) < 2)) continue;
      const tag = c.el.tagName.toLowerCase();
      const cs = win.getComputedStyle(c.el);
      const bgRaw = cs.backgroundColor;
      const bgm = bgRaw.match(/rgba?\(([^)]+)\)/);
      let bg = "transparent";
      let bgAlpha = 0;
      if (bgm) {
        const parts = bgm[1].split(",").map((s) => parseFloat(s.trim()));
        bgAlpha = parts.length > 3 ? parts[3] : 1;
        bg = "rgb(" + Math.round(parts[0]) + "," + Math.round(parts[1]) + "," + Math.round(parts[2]) + ")";
      }
      const strokeW = parseFloat(cs.borderTopWidth) || 0;
      const radius = Math.min(...[cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius].map((v) => parseFloat(v) || 0));
      const text = (c.el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 120);
      let kind = "box";
      let src;
      if (tag === "img") {
        kind = "img";
        const raw = c.el.getAttribute("src") || c.el.getAttribute("data-src") || "";
        try {
          src = raw ? new URL(raw, baseHref).href : void 0;
        } catch {
          src = raw || void 0;
        }
      } else if (!text) {
        const svgEl = tag === "svg" ? c.el : c.el.querySelector("svg");
        if (svgEl) {
          kind = "svg";
          try {
            src = "data:image/svg+xml;utf8," + encodeURIComponent(svgEl.outerHTML);
          } catch {
          }
        }
      }
      if (kind === "box" && bgAlpha < 0.06 && strokeW <= 0.5 && !text) continue;
      let tr = null;
      c.el.querySelectorAll("*").forEach((d) => {
        if (d.childElementCount === 0 && (d.textContent || "").trim()) {
          const dr = d.getBoundingClientRect();
          tr = tr ? new DOMRect(Math.min(tr.left, dr.left), Math.min(tr.top, dr.top), Math.max(tr.right, dr.right) - Math.min(tr.left, dr.left), Math.max(tr.bottom, dr.bottom) - Math.min(tr.top, dr.top)) : dr;
        }
      });
      infos.push({
        x: Math.round(c.r.left),
        y: Math.round(c.r.top),
        w: Math.round(c.r.width),
        h: Math.round(c.r.height),
        kind,
        bg,
        bgAlpha,
        color: cs.color,
        radius,
        stroke: strokeW > 0.5 ? cs.borderTopColor : "transparent",
        strokeW,
        text,
        fontSize: parseFloat(cs.fontSize) || 12,
        fontWeight: cs.fontWeight,
        fontFamily: (cs.fontFamily.split(",")[0] || "sans-serif").replace(/["']/g, ""),
        src,
        trx: tr ? Math.round(tr.left) : void 0,
        tryy: tr ? Math.round(tr.top) : void 0,
        trw: tr ? Math.round(tr.width) : void 0,
        trh: tr ? Math.round(tr.height) : void 0
      });
    }
    return infos;
  };
  if (window.parent !== window) {
    const post = (payload) => {
      try {
        window.parent.postMessage(payload, "*");
      } catch {
      }
    };
    const injectStrips = () => {
      try {
        const doc = document;
        if (!doc.getElementById("lk-strip")) {
          const st = doc.createElement("style");
          st.id = "lk-strip";
          st.textContent = STRIP_CSS;
          (doc.head || doc.documentElement).appendChild(st);
        }
        if (!doc.getElementById("lk-strip-bg")) {
          const st2 = doc.createElement("style");
          st2.id = "lk-strip-bg";
          st2.textContent = BG_STRIP_CSS;
          (doc.head || doc.documentElement).appendChild(st2);
        }
      } catch {
      }
    };
    const natHeight = () => Math.max(document.documentElement.scrollHeight, document.body ? document.body.scrollHeight : 0);
    const rootEl = () => {
      const pane = document.querySelector('[data-hook="pane.window"]');
      const rim = pane && pane.querySelector(".rim");
      return rim && rim.lastElementChild || pane || document.body;
    };
    const pendingEdits = [];
    const applyEdits = (edits, iconPaths) => {
      if (!document.body) {
        pendingEdits.push({ edits, iconPaths });
        return;
      }
      try {
        const doc = document;
        const atoms = collectBlockAtoms(window, rootEl() || document.body, doc.baseURI || location.href, NAT_W, natHeight());
        const { eff, skip } = remapEdits(edits, atoms);
        let st = doc.getElementById("ink-edits");
        if (!st) {
          st = doc.createElement("style");
          st.id = "ink-edits";
          (doc.head || doc.documentElement).appendChild(st);
        }
        st.textContent = editsToCssRules(eff, "");
        const live = {};
        for (const [k, v] of Object.entries(eff)) {
          if (!skip.has(k)) live[k] = v;
        }
        applyDirectEdits(doc.body, live, iconPaths);
        const w = window;
        const allSet = Object.keys(eff).every((id) => skip.has(id) || doc.querySelector(`[data-ink-atom="${id}"]`));
        if (!allSet && (w.__inkRetry || 0) < 3) {
          w.__inkRetry = (w.__inkRetry || 0) + 1;
          window.setTimeout(() => {
            try {
              applyEdits(edits, iconPaths);
            } catch {
            }
          }, 1200);
        } else w.__inkRetry = 0;
        post({ inkAtom: { type: "editsAck" } });
      } catch {
      }
    };
    injectStrips();
    window.addEventListener("message", (e) => {
      const d = e.data;
      if (!d || typeof d !== "object") return;
      if (d.inkAtomPing) {
        injectStrips();
        post({ inkAtom: { type: "natH", token: d.inkAtomPing.token, natH: natHeight() } });
        return;
      }
      if (d.inkAtomCollect) {
        injectStrips();
        const root = rootEl();
        if (!root) return;
        try {
          if (d.inkAtomCollect.wantInfo) {
            post({ inkAtom: { type: "infos", token: d.inkAtomCollect.token, infos: collectAtomInfos(window, root, document.baseURI || location.href) } });
          } else {
            post({ inkAtom: { type: "atoms", token: d.inkAtomCollect.token, natH: natHeight(), atoms: collectBlockAtoms(window, root, document.baseURI || location.href, NAT_W, natHeight()) } });
          }
        } catch {
        }
        return;
      }
      if (d.inkEdits) applyEdits(d.inkEdits.edits || {}, d.inkEdits.iconPaths);
    });
    const drain = window.setInterval(() => {
      if (pendingEdits.length && document.body) {
        const p = pendingEdits.shift();
        if (p) applyEdits(p.edits, p.iconPaths);
      }
      if (!pendingEdits.length) window.clearInterval(drain);
    }, 250);
    window.setTimeout(() => window.clearInterval(drain), 15e3);
  }
})();
/**
 * blockAtoms: the shared engine that makes every block brand fully editable.
 *
 * A block stays LIVE (an iframe page for Landkit/beui/blocks.so, or an inline
 * React mount for bencho/reactbits). This engine reads the live DOM, tags the
 * meaningful elements as atoms, and applies edits (CSS overrides + text swaps)
 * back into the same DOM. Edits are stored on the scene node as atomEdits and
 * re-applied on every load, so edited blocks survive reload and cloud sync.
 *
 * @license SPDX-License-Identifier: Apache-2.0
 */
/**
 * ink-atom-agent: the in-page agent for Ink Studio's live block previews.
 *
 * Embedded in every kit preview page (Landkit, beUI, blocks.so). When the
 * studio runs on a different origin than the preview page (the single-file
 * gist build loads previews straight off gh-pages), the studio cannot reach
 * into this document, so this agent does the atom work in-page and talks to
 * the studio over postMessage: it strips the fake browser chrome itself,
 * reports the page's natural height, collects the selectable atoms, and
 * applies saved edits. Same-origin runs keep working unchanged: the studio
 * touches the DOM directly there, and this agent only ever acts on messages.
 *
 * @license SPDX-License-Identifier: Apache-2.0
 */
