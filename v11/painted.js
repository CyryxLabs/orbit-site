/* Orbit website: the painted Orbis (© 2026 Cyryx Labs LLC). Each of the seven is the approved painting with its own
   digital eyes drawn on top, so the eyes can change with the agent's state; the fifty others are their paintings as made.
   painted(id, {state, width, label}) returns the HTML. */
(function (root) {
  "use strict";
  var M = {"kepler": {"w": 520, "h": 340, "face": "cap", "eyes": [[0.3865, 0.4838, 0.0346, 0.15], [0.5587, 0.4838, 0.0365, 0.15]]}, "argo": {"w": 330, "h": 214, "face": "slant", "eyes": [[0.5348, 0.493, 0.1182, 0.1075], [0.7333, 0.4953, 0.0848, 0.1028]]}, "vega": {"w": 330, "h": 214, "face": "dash2", "eyes": [[0.3879, 0.5327, 0.0788, 0.0374], [0.5712, 0.4626, 0.1242, 0.0374]]}, "lyra": {"w": 360, "h": 200, "face": "cap", "eyes": [[0.3819, 0.48, 0.0306, 0.12], [0.5458, 0.48, 0.0306, 0.12]]}, "orion": {"w": 395, "h": 218, "face": "cap", "eyes": [[0.4785, 0.3761, 0.0354, 0.1835], [0.6152, 0.3739, 0.0354, 0.1789]]}, "nova": {"w": 356, "h": 218, "face": "arc", "eyes": [[0.4101, 0.4472, 0.1404, 0.0963], [0.6433, 0.4472, 0.1292, 0.0963]]}, "cosmo": {"w": 334, "h": 224, "face": "dash", "eyes": [[0.3698, 0.4844, 0.1168, 0.0402], [0.5883, 0.4844, 0.1228, 0.0402]]}};
  var SIZE = { /* the fifty: tile sizes */ };
  var NAMES = { kepler: "Kepler", argo: "Argo", vega: "Vega", lyra: "Lyra", orion: "Orion", nova: "Nova", cosmo: "Cosmo" };
  var base = root.__orbitAssets === undefined ? "" : root.__orbitAssets;
  function f(n) { return Math.round(n * 10) / 10; }
  function bar(x, y, w, h, rot) { return '<rect x="' + f(x - w / 2) + '" y="' + f(y - h / 2) + '" width="' + f(w) + '" height="' + f(h) + '" rx="' + f(Math.min(w, h) / 2) + '"' + (rot ? ' transform="rotate(' + rot + " " + f(x) + " " + f(y) + ')"' : "") + "/>"; }
  function arc(x, y, w, h, down) { var s = down ? 0 : 1; return '<path d="M' + f(x - w / 2) + " " + f(y + (down ? -h / 3 : h / 3)) + "Q" + f(x) + " " + f(y + (down ? h : -h)) + " " + f(x + w / 2) + " " + f(y + (down ? -h / 3 : h / 3)) + '" fill="none" stroke="currentColor" stroke-width="' + f(h * .55) + '" stroke-linecap="round"/>'; }
  /* the eyes for a state, around the two painted eye centres */
  function eyes(m, state) {
    var W = m.w, H = m.h, e = m.eyes, L = [e[0][0] * W, e[0][1] * H], R = [e[1][0] * W, e[1][1] * H];
    var D = Math.abs(R[0] - L[0]), cy = (L[1] + R[1]) / 2, cw = D * .2, ch = D * .55, dw = D * .5, dh = D * .13;
    function both(fn) { return fn(L[0], cy, -1) + fn(R[0], cy, 1); }
    if (state === "native" || state === "ready" || !state) {
      switch (m.face) {
        case "cap": return both(function (x, y) { return bar(x, y, cw, ch); });
        case "slant": return bar(L[0], L[1], e[0][2] * W, dh, 28) + bar(R[0], R[1], e[1][2] * W, dh, -28);
        case "dash2": return bar(L[0], L[1], e[0][2] * W, e[0][3] * H) + bar(R[0], R[1], e[1][2] * W, e[1][3] * H);
        case "dash": return both(function (x, y) { return bar(x, y, dw, dh); });
        case "arc": return both(function (x, y) { return arc(x, y, dw * 1.05, dh * 2.4); });
      }
    }
    switch (state) {
      case "thinking": return both(function (x, y) { return bar(x + D * .09, y - D * .08, cw, ch * .8); });
      case "reading": return '<g class="po__scan">' + both(function (x, y) { return bar(x, y + D * .06, dw * .7, dh); }) + "</g>";
      case "writing": return both(function (x, y) { return bar(x, y + D * .04, cw * 1.05, ch * .5); });
      case "working": return both(function (x, y, s) { return bar(x, y, dw, dh, s * 8); });
      case "needs_user": return both(function (x, y) { return bar(x, y - D * .03, cw * 1.12, ch * 1.2); });
      case "paused": return both(function (x, y) { return bar(x, y, dw * .7, dh); });
      case "complete": return both(function (x, y) { return arc(x, y, dw * 1.05, dh * 2.4); });
      case "error": return bar(L[0], cy, dw, dh, 22) + bar(R[0], cy, dw, dh, -22);
      case "cancelled": return both(function (x, y) { return bar(x, y + D * .05, dw * .8, dh * .8); });
      case "sleeping": return both(function (x, y) { return arc(x, y + D * .05, dw, dh * 1.6, true); });
      default: return both(function (x, y) { return bar(x, y, cw * .9, ch * .7); });
    }
  }
  var seq = 0;
  function painted(id, o) {
    o = o || {};
    var m = M[id], label = o.label === undefined ? (NAMES[id] || "") : o.label, w = o.width ? ' style="width:' + o.width + 'px"' : "";
    var aria = label ? ' role="img" aria-label="' + label + '"' : ' aria-hidden="true"';
    if (!m) return '<span class="po po--plain" data-po="' + id + '"' + aria + w + '><img src="' + base + "v11/orbis/" + id + '.webp" alt="" loading="lazy" decoding="async"></span>';
    var fid = "pog" + (++seq);
    return '<span class="po" data-po="' + id + '" data-state="' + (o.state || "native") + '"' + aria + w + '><img src="' + base + "v11/orbis/" + id + '.webp" alt="" decoding="async"' + (o.lazy === false ? "" : ' loading="lazy"') + ">" +
      '<svg class="po__eyes" viewBox="0 0 ' + m.w + " " + m.h + '" aria-hidden="true"><defs><filter id="' + fid + '" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="' + f(m.w / 120) + '" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>' +
      '<g class="po__face" fill="#F7FBFF" color="#F7FBFF" filter="url(#' + fid + ')">' + eyes(m, o.state || "native") + "</g></svg></span>";
  }
  function setState(el, state) {
    var m = M[el.getAttribute("data-po")], g = el.querySelector(".po__face"); if (!m || !g) return;
    g.innerHTML = eyes(m, state); el.setAttribute("data-state", state);
  }
  root.PaintedOrbi = { painted: painted, setState: setState, CORE: Object.keys(M), meta: M, setBase: function (b) { base = b; } };
})(typeof self !== "undefined" ? self : this);
