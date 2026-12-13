/* TropCode web-lab checker: evaluates declarative checks against rendered HTML/CSS.
   Used by the app (inside a shadow root) and by tools/verify.py (in a test page). */
(function (global) {
  "use strict";
  function norm(root, prop, value) {
    // Let the browser compute a CSS value so "tomato" and "rgb(255, 99, 71)" compare equal.
    const probe = document.createElement("span");
    probe.style.position = "absolute"; probe.style.visibility = "hidden";
    try { probe.style[prop] = value; } catch (e) { return String(value); }
    (root.host ? root : document.body).appendChild(probe);
    const out = getComputedStyle(probe)[prop];
    probe.remove();
    return out;
  }
  function defaultOf(root, el, prop) {
    const twin = document.createElement(el.tagName);
    (root.host ? root : document.body).appendChild(twin);
    const v = getComputedStyle(twin)[prop];
    twin.remove();
    return v;
  }
  function one(root, c) {
    const els = Array.from(root.querySelectorAll(c.sel));
    const el = els[0];
    if (c.min != null) return els.length >= c.min;
    if (!el) return false;
    if (c.text) return el.textContent.trim().length > 0;
    if (c.attr) return el.getAttribute(c.attr) === c.eq;
    if (c.labelled) {
      if (el.closest("label")) return true;
      return !!(el.id && root.querySelector('label[for="' + CSS.escape(el.id) + '"]'));
    }
    if (c.varName) return getComputedStyle(el).getPropertyValue(c.varName).trim().length > 0;
    if (c.centered) {
      const p = el.parentElement.getBoundingClientRect(), r = el.getBoundingClientRect();
      if (c.centered === "x") return Math.abs((r.left - p.left) - (p.right - r.right)) <= 1.5;
      return Math.abs((r.top - p.top) - (p.bottom - r.bottom)) <= 1.5;
    }
    if (c.sameRow) return els.length > 1 && els.every(e => Math.abs(e.getBoundingClientRect().top - el.getBoundingClientRect().top) < 1);
    if (c.sameWidth) return els.length > 1 && els.every(e => Math.abs(e.getBoundingClientRect().width - el.getBoundingClientRect().width) < 1);
    if (c.box) return Math.abs(el.getBoundingClientRect()[c.box] - c.eq) <= 1;
    if (c.css) {
      const v = getComputedStyle(el)[c.css];
      if (c.gte != null) return parseFloat(v) >= c.gte;
      if (c.changed) return v !== defaultOf(root, el, c.css);
      if (c.sameAs) { const o = root.querySelector(c.sameAs.sel); return !!o && getComputedStyle(o)[c.sameAs.css] === v; }
      return v === norm(root, c.css, c.eq);
    }
    return true;
  }
  function run(root, checks) {
    return checks.map(c => { let ok = false; try { ok = !!one(root, c); } catch (e) { ok = false; } return { label: c.label, ok }; });
  }
  global.TropCheck = { run };
})(typeof window !== "undefined" ? window : this);
