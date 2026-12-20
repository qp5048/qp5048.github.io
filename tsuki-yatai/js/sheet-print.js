// =========================================================
// The printed menu, copied onto the crumpled paper.
//
// While the paper opens it already carries the menu: the boxes, rules,
// photos and words of the sheet's top, drawn where the browser laid
// them out. When the paper lies flat the HTML sheet takes over on top
// of the same print, so nothing jumps.
//
// Only what the sheet uses is drawn: background colours, solid, dashed
// and dotted borders, the dotted price leaders, photos (cover-fitted,
// with the flash vignette), the seven-segment dates and plain text.
// =========================================================

const images = new Map(); // src -> { im, failed, ready }, loaded with CORS so the canvas stays usable

function corsImage(src) {
  if (!images.has(src)) {
    const entry = { im: null, failed: false };
    entry.ready = new Promise((resolve) => {
      const im = new Image();
      im.crossOrigin = "anonymous";
      im.decoding = "async";
      im.onload = () => { entry.im = im; resolve(); };
      im.onerror = () => { entry.failed = true; resolve(); };
      im.src = src;
    });
    images.set(src, entry);
  }
  return images.get(src);
}

const visibleColour = (c) => c && c !== "transparent" && !/rgba\(.*,\s*0\)$/.test(c);

// Draws the top `heightPx` CSS pixels of `sheet` into g, scaled to `widthPx` canvas pixels.
// Photos that are still loading are left out; `later` resolves once they have, to draw again.
export function printSheet(g, sheet, widthPx, heightPx) {
  // tilts first: prints lean by the CSS `rotate` property; everything is measured untilted
  const tilt = new Map();
  for (const el of sheet.querySelectorAll("*")) {
    const r = getComputedStyle(el).rotate;
    if (r && r !== "none") tilt.set(el, (parseFloat(r) * Math.PI) / 180);
  }
  sheet.classList.add("is-measured");
  const box = sheet.getBoundingClientRect();
  const k = widthPx / box.width;
  const limit = heightPx;
  const rect = (el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height };
  };
  const centres = new Map([...tilt.keys()].map((el) => { const r = rect(el); return [el, [r.x + r.w / 2, r.y + r.h / 2]]; }));
  const ops = []; // collected while measured, drawn after the class comes off
  const pending = [];

  const withTilt = (el, fn) => {
    const chain = [];
    for (let p = el; p && p !== sheet; p = p.parentElement) if (tilt.has(p)) chain.unshift(p);
    ops.push(() => {
      g.save();
      g.scale(k, k);
      for (const p of chain) {
        const [cx, cy] = centres.get(p);
        g.translate(cx, cy); g.rotate(tilt.get(p)); g.translate(-cx, -cy);
      }
      fn();
      g.restore();
    });
  };

  const walker = document.createTreeWalker(sheet, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.nodeType === Node.TEXT_NODE) {
      const el = node.parentElement;
      if (!/\S/.test(node.data) || el.closest("svg")) continue;
      const cs = getComputedStyle(el);
      const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const spacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
      const upper = cs.textTransform === "uppercase";
      const words = [];
      // words, split after hyphens too: the browser may break "night-market" across two lines
      for (const m of node.data.matchAll(/[^\s-]+-?|-/g)) {
        range.setStart(node, m.index);
        range.setEnd(node, m.index + m[0].length);
        const r = range.getClientRects()[0];
        if (!r || r.top - box.top > limit) continue;
        words.push([upper ? m[0].toUpperCase() : m[0], r.left - box.left, r.top - box.top, r.height]);
      }
      if (!words.length) continue;
      const colour = cs.color;
      withTilt(el, () => {
        g.font = font;
        if ("letterSpacing" in g) g.letterSpacing = spacing;
        g.fillStyle = colour;
        g.textBaseline = "alphabetic";
        const m = g.measureText("Hg");
        const asc = m.fontBoundingBoxAscent ?? m.actualBoundingBoxAscent;
        const desc = m.fontBoundingBoxDescent ?? m.actualBoundingBoxDescent;
        for (const [w, x, y, h] of words) g.fillText(w, x, y + (h - asc - desc) / 2 + asc);
      });
      continue;
    }

    const el = node;
    if (el.closest("[hidden]")) continue;
    const r = rect(el);
    if (!r.w || !r.h || r.y > limit) continue;
    const cs = getComputedStyle(el);
    if (cs.display === "none") continue;

    if (el !== sheet && visibleColour(cs.backgroundColor)) {
      const bg = cs.backgroundColor;
      withTilt(el, () => { g.fillStyle = bg; g.fillRect(r.x, r.y, r.w, r.h); });
    }
    for (const side of ["Top", "Right", "Bottom", "Left"]) {
      const bw = parseFloat(cs[`border${side}Width`]), style = cs[`border${side}Style`], colour = cs[`border${side}Color`];
      if (!bw || style === "none" || !visibleColour(colour)) continue;
      withTilt(el, () => {
        g.strokeStyle = colour;
        g.lineWidth = bw;
        g.setLineDash(style === "dashed" ? [bw * 3, bw * 3] : style === "dotted" ? [0.01, bw * 2] : []);
        g.lineCap = style === "dotted" ? "round" : "butt";
        const h = bw / 2;
        const line = { Top: [r.x, r.y + h, r.x + r.w, r.y + h], Bottom: [r.x, r.y + r.h - h, r.x + r.w, r.y + r.h - h], Left: [r.x + h, r.y, r.x + h, r.y + r.h], Right: [r.x + r.w - h, r.y, r.x + r.w - h, r.y + r.h] }[side];
        g.beginPath(); g.moveTo(line[0], line[1]); g.lineTo(line[2], line[3]); g.stroke();
      });
    }
    // the dotted leader between a dish and its price is a pseudo-element: draw it from its neighbours
    if (el.classList.contains("dish__line")) {
      const name = el.querySelector(".dish__name"), price = el.querySelector(".dish__price");
      if (name && price) {
        const a = rect(name), b = rect(price), colour = getComputedStyle(document.documentElement).getPropertyValue("--news-line").trim() || "#c4baa6";
        const gap = parseFloat(cs.columnGap) || 10, y = a.y + a.h * 0.78;
        withTilt(el, () => {
          g.strokeStyle = colour; g.lineWidth = 2; g.lineCap = "round"; g.setLineDash([0.01, 4]);
          g.beginPath(); g.moveTo(a.x + a.w + gap + 1, y); g.lineTo(b.x - gap - 1, y); g.stroke();
        });
      }
    }
    if (el.tagName === "IMG") {
      const photoFile = corsImage(el.currentSrc || el.src);
      if (!photoFile.im) { if (!photoFile.failed) pending.push(photoFile.ready); continue; }
      const im = photoFile.im, filter = cs.filter;
      const photo = el.closest(".print__photo");
      const clip = photo ? rect(photo) : r;
      const fit = cs.objectFit;
      withTilt(el, () => {
        g.save();
        g.beginPath(); g.rect(clip.x, clip.y, clip.w, clip.h); g.clip();
        if (filter && filter !== "none") g.filter = filter;
        const s = fit === "cover" ? Math.max(r.w / im.naturalWidth, r.h / im.naturalHeight) : Math.min(r.w / im.naturalWidth, r.h / im.naturalHeight);
        const w = im.naturalWidth * s, h = im.naturalHeight * s;
        g.drawImage(im, r.x + (r.w - w) / 2, r.y + (r.h - h) / 2, w, h);
        g.filter = "none";
        if (photo) {
          // the flash: bright in the middle, falling off into dark corners (.print__photo::before)
          g.translate(clip.x + clip.w / 2, clip.y + clip.h * 0.44);
          g.scale(clip.w * 0.75, clip.h * 0.7);
          const v = g.createRadialGradient(0, 0, 0, 0, 0, 1.15);
          v.addColorStop(0, "rgba(255,248,236,.14)");
          v.addColorStop(0.55, "rgba(255,248,236,0)");
          v.addColorStop(1, "rgba(12,8,5,.45)");
          g.fillStyle = v;
          g.fillRect(-1, -1, 2, 2);
        }
        g.restore();
      });
    }
    if (el.tagName === "svg" && el.closest(".print__date")) {
      const vb = el.viewBox.baseVal, fill = cs.fill, paths = [...el.querySelectorAll("path")].map((p) => new Path2D(p.getAttribute("d")));
      withTilt(el, () => {
        g.translate(r.x, r.y);
        g.scale(r.w / vb.width, r.h / vb.height);
        g.fillStyle = fill;
        g.globalAlpha = 0.92;
        paths.forEach((p) => g.fill(p));
      });
    }
  }
  sheet.classList.remove("is-measured");
  ops.forEach((op) => op());
  return { later: pending.length ? Promise.all(pending) : null };
}

// A canvas with a cross-origin picture on it cannot go to WebGL; the photos come
// with CORS, but if one did not, say so and the caller draws without photos.
export function isClean(g) {
  try { g.getImageData(0, 0, 1, 1); return true; } catch { return false; }
}
