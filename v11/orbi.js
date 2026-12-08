/* Orbi: Orbit's planetary crew, drawn as SVG from the visual catalog (orbit.visual-system.json, v3).
   © 2026 Cyryx Labs LLC. One function draws any of the 57 profiles in any of the 12 states, at any size.
   The same profile and seed always give the same picture: nothing here is random at run time. */
(function (root) {
  "use strict";

  /* ---------- color ---------- */
  function rgb(hex) { var n = parseInt(hex.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function hex(c) { return "#" + c.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? "0" : "") + v.toString(16); }).join(""); }
  function mix(a, b, t) { a = rgb(a); b = rgb(b); return hex([0, 1, 2].map(function (i) { return a[i] + (b[i] - a[i]) * t; })); }
  function lum(h) { var c = rgb(h).map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }

  /* ---------- a seeded generator: the profile's seed decides every mark on the surface ---------- */
  function prng(seed) { var s = seed >>> 0; return function () { s = s + 0x6D2B79F5 >>> 0; var t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var f1 = function (v) { return Math.round(v * 10) / 10; };

  /* a closed, smooth blob around (cx, cy) */
  function blob(r, cx, cy, rad, pts) {
    var p = [], i, a, k;
    for (i = 0; i < pts; i++) { a = i / pts * Math.PI * 2; k = rad * (0.6 + r() * 0.7); p.push([cx + Math.cos(a) * k * 1.25, cy + Math.sin(a) * k * 0.8]); }
    var d = "M" + f1((p[0][0] + p[pts - 1][0]) / 2) + " " + f1((p[0][1] + p[pts - 1][1]) / 2);
    for (i = 0; i < pts; i++) { var c = p[i], n = p[(i + 1) % pts]; d += "Q" + f1(c[0]) + " " + f1(c[1]) + " " + f1((c[0] + n[0]) / 2) + " " + f1((c[1] + n[1]) / 2); }
    return d + "Z";
  }

  /* ---------- the surface: one of ten patterns, inside the body ---------- */
  function surface(p, W, H, id) {
    var r = prng(p.seed), c = p.identityColor, k = Math.min(1, p.body.patternContrast * 3.2 + .12);
    var light = mix(c, "#ffffff", .38), dark = mix(c, "#000000", .42), out = "", i, n;
    switch (p.body.surfacePattern) {
      case "continents":
        for (i = 0; i < 7; i++) out += '<path d="' + blob(r, (r() - .5) * W * 1.6, (r() - .5) * H * 1.5, 9 + r() * 15, 9) + '" fill="' + (i % 3 ? dark : light) + '" opacity="' + f1(k * (.35 + r() * .35) * 10) / 10 + '"/>';
        break;
      case "cloud_bands": case "gas_bands":
        n = p.body.surfacePattern === "gas_bands" ? 9 : 6;
        for (i = 0; i < n; i++) {
          var y = -H + (i + r() * .6) * (2 * H / n), h = 3 + r() * (p.body.surfacePattern === "gas_bands" ? 6 : 9), w = r() * 6 - 3;
          out += '<path d="M' + (-W * 1.2) + " " + f1(y) + "C" + f1(-W * .4) + " " + f1(y + w - h) + " " + f1(W * .4) + " " + f1(y - w + h) + " " + (W * 1.2) + " " + f1(y) + "L" + (W * 1.2) + " " + f1(y + h) + "C" + f1(W * .4) + " " + f1(y - w + 2 * h) + " " + f1(-W * .4) + " " + f1(y + w) + " " + (-W * 1.2) + " " + f1(y + h) + 'Z" fill="' + (i % 2 ? light : dark) + '" opacity="' + f1(k * (.4 + r() * .4) * 10) / 10 + '"/>';
        }
        break;
      case "lunar": case "microcraters":
        n = p.body.surfacePattern === "lunar" ? 11 : 24;
        for (i = 0; i < n; i++) {
          var cx = (r() - .5) * W * 1.9, cy = (r() - .5) * H * 1.9, rr = p.body.surfacePattern === "lunar" ? 2.5 + r() * 7 : 1 + r() * 2.6;
          out += '<circle cx="' + f1(cx) + '" cy="' + f1(cy) + '" r="' + f1(rr) + '" fill="' + dark + '" opacity="' + f1(k * 9) / 10 + '"/><path d="M' + f1(cx - rr * .8) + " " + f1(cy + rr * .35) + "A" + f1(rr) + " " + f1(rr) + " 0 0 0 " + f1(cx + rr * .8) + " " + f1(cy + rr * .35) + '" fill="none" stroke="' + light + '" stroke-width=".7" opacity="' + f1(k * 8) / 10 + '"/>';
        }
        break;
      case "nebula_marble":
        for (i = 0; i < 6; i++) out += '<ellipse cx="' + f1((r() - .5) * W * 1.5) + '" cy="' + f1((r() - .5) * H * 1.5) + '" rx="' + f1(14 + r() * 22) + '" ry="' + f1(6 + r() * 10) + '" transform="rotate(' + f1(r() * 60 - 30) + ')" fill="' + (i % 2 ? light : mix(c, "#1a0b2e", .5)) + '" opacity="' + f1(k * 7) / 10 + '" filter="url(#' + id + 'soft)"/>';
        break;
      case "ice_cloud":
        for (i = 0; i < 7; i++) { var iy = (r() - .5) * H * 1.6; out += '<path d="M' + f1(-W + r() * 20) + " " + f1(iy) + "Q0 " + f1(iy - 6 - r() * 6) + " " + f1(W - r() * 20) + " " + f1(iy + r() * 4) + '" fill="none" stroke="#ffffff" stroke-width="' + f1(2 + r() * 4) + '" stroke-linecap="round" opacity="' + f1(k * 5) / 10 + '" filter="url(#' + id + 'soft)"/>'; }
        break;
      case "mineral": case "crystalline":
        for (i = 0; i < (p.body.surfacePattern === "crystalline" ? 9 : 6); i++) {
          var mx = (r() - .5) * W * 1.7, my = (r() - .5) * H * 1.7, s = 6 + r() * 12, pts = [];
          for (var j = 0; j < 5; j++) { var a = j / 5 * Math.PI * 2 + r(); pts.push(f1(mx + Math.cos(a) * s) + " " + f1(my + Math.sin(a) * s * .7)); }
          out += '<path d="M' + pts.join("L") + 'Z" fill="' + (i % 2 ? light : dark) + '" opacity="' + f1(k * (p.body.surfacePattern === "crystalline" ? 6 : 5)) / 10 + '"/>';
        }
        break;
      case "ceramic_tracery":
        for (i = 0; i < 8; i++) { var ty = (r() - .5) * H * 1.8; out += '<path d="M' + (-W) + " " + f1(ty) + "C" + f1(-W * .3) + " " + f1(ty - 10 + r() * 20) + " " + f1(W * .3) + " " + f1(ty - 10 + r() * 20) + " " + W + " " + f1(ty + r() * 8 - 4) + '" fill="none" stroke="' + light + '" stroke-width=".8" opacity="' + f1(k * 8) / 10 + '"/>'; }
        break;
    }
    return out;
  }

  /* ---------- the eyes: white digital light inside the visor, one shape per state ---------- */
  var STATES = ["unknown", "ready", "thinking", "reading", "writing", "working", "needs_user", "paused", "complete", "error", "cancelled", "sleeping"];
  function cap(x, y, w, h, rot) { return '<rect x="' + f1(x - w / 2) + '" y="' + f1(y - h / 2) + '" width="' + f1(w) + '" height="' + f1(h) + '" rx="' + f1(Math.min(w, h) / 2) + '"' + (rot ? ' transform="rotate(' + rot + " " + f1(x) + " " + f1(y) + ')"' : "") + "/>"; }
  function arc(x, y, w, up) { return '<path d="M' + f1(x - w / 2) + " " + f1(y + (up ? 2.4 : -2.4)) + "Q" + f1(x) + " " + f1(y + (up ? -5.6 : 5.6)) + " " + f1(x + w / 2) + " " + f1(y + (up ? 2.4 : -2.4)) + '" fill="none" stroke="currentColor" stroke-width="4.2" stroke-linecap="round"/>'; }
  function eyes(state, gx, cy) {
    var L = -gx, R = gx;
    switch (state) {
      case "ready": return cap(L, cy, 7, 18) + cap(R, cy, 7, 18);
      case "unknown": case "cancelled": return '<g opacity=".7">' + cap(L, cy, 6.4, 14) + cap(R, cy, 6.4, 14) + "</g>";
      case "thinking": return '<g class="orbi__gaze">' + cap(L + 4, cy - 1.5, 6.6, 15) + cap(R + 4, cy - 1.5, 6.6, 15) + "</g>";
      case "reading": return '<g class="orbi__scan">' + cap(L, cy + 1, 14, 5.4) + cap(R, cy + 1, 14, 5.4) + "</g>";
      case "writing": return cap(L, cy, 7.2, 12) + cap(R, cy, 7.2, 12);
      case "working": return cap(L, cy, 16, 5.6, 11) + cap(R, cy, 16, 5.6, -11);
      case "needs_user": return cap(L, cy - .5, 7.6, 23) + cap(R, cy - .5, 7.6, 23);
      case "paused": return cap(L, cy, 12, 5) + cap(R, cy, 12, 5);
      case "complete": return arc(L, cy, 16, true) + arc(R, cy, 16, true);
      case "error": return cap(L, cy, 14, 5.4, 14) + cap(R, cy + 1.4, 10, 5.4, 0);
      case "sleeping": return arc(L, cy - 1, 14, false).replace('stroke-width="3.4"', 'stroke-width="2"') + arc(R, cy - 1, 14, false).replace('stroke-width="3.4"', 'stroke-width="2"');
    }
    return eyes("unknown", gx, cy);
  }

  /* ---------- the ring(s): the back half behind the body, the front half over it ---------- */
  function rings(p) {
    var o = p.orbit, R = 50 * o.radiusBodyRatio, t = o.tiltDegrees, list;
    switch (o.type) {
      case "single_tilted": list = [{ rx: R, ry: R * .23, rot: -t * .55 }]; break;
      case "steep_tilt": list = [{ rx: R * .98, ry: R * .34, rot: -t * .9 }]; break;
      case "equatorial": list = [{ rx: R * 1.02, ry: R * .17, rot: -3 }]; break;
      case "saturn_flat": list = [{ rx: R * 1.16, ry: R * .15, rot: -5, w: 3.2, band: 1 }]; break;
      case "crossed": list = [{ rx: R, ry: R * .27, rot: 22 }, { rx: R, ry: R * .27, rot: -22 }]; break;
      case "dual_diagonal": list = [{ rx: R * .95, ry: R * .2, rot: -t * .6 }, { rx: R * 1.1, ry: R * .24, rot: -t * .6 + 4, op: .7 }]; break;
      case "concentric": list = [{ rx: R * .95, ry: R * .2, rot: -8 }, { rx: R * 1.14, ry: R * .24, rot: -8, op: .65 }]; break;
      case "offset": list = [{ rx: R, ry: R * .22, rot: -t * .45, dy: 9 }]; break;
      case "open_arc": list = [{ rx: R, ry: R * .24, rot: -t * .5, open: 1 }]; break;
      case "satellite": list = [{ rx: R, ry: R * .23, rot: -t * .5, moon: 1 }]; break;
      default: list = [{ rx: R, ry: R * .23, rot: -15 }];
    }
    return list;
  }
  function half(g, front, id) {
    var w = (g.w || 2.2), d = front ? "M" + f1(g.rx) + " 0A" + f1(g.rx) + " " + f1(g.ry) + " 0 0 1 " + f1(-g.rx) + " 0" : "M" + f1(-g.rx) + " 0A" + f1(g.rx) + " " + f1(g.ry) + " 0 0 1 " + f1(g.rx) + " 0";
    var dash = g.open ? ' stroke-dasharray="' + f1(g.rx * (front ? 2.3 : 1.2)) + " 999" + '"' : "";
    var op = (g.op || 1) * (front ? 1 : .55);
    var s = '<g transform="translate(0 ' + (g.dy || 0) + ") rotate(" + f1(g.rot) + ')" opacity="' + f1(op * 100) / 100 + '">';
    s += '<path d="' + d + '" fill="none" stroke="url(#' + id + 'ring)" stroke-width="' + f1(w + 4) + '" stroke-linecap="round" opacity=".14"' + dash + "/>";
    s += '<path d="' + d + '" fill="none" stroke="url(#' + id + 'ring)" stroke-width="' + f1(w) + '" stroke-linecap="round"' + dash + "/>";
    if (g.band) s += '<path d="' + d.replace(/A[\d.]+ [\d.]+/, function () { return "A" + f1(g.rx * .9) + " " + f1(g.ry * .9); }).replace(/^M(-?)([\d.]+)/, function (m, s1) { return "M" + s1 + f1(g.rx * .9); }).replace(/ (-?)([\d.]+) 0$/, function (m, s1) { return " " + s1 + f1(g.rx * .9) + " 0"; }) + '" fill="none" stroke="url(#' + id + 'ring)" stroke-width="1" opacity=".6"/>';
    if (g.moon && front) s += '<circle cx="' + f1(g.rx * .72) + '" cy="' + f1(g.ry * .7) + '" r="3.4" fill="url(#' + id + 'moon)"/>';
    return s + "</g>";
  }

  /* ---------- the whole Orbi ---------- */
  var seq = 0;
  function svg(p, opt) {
    opt = opt || {};
    var size = opt.size || 128, state = STATES.indexOf(opt.state) >= 0 ? opt.state : (p.eyes.defaultExpression || "ready");
    var tiny = size <= 32, id = "o" + (++seq).toString(36) + p.id.replace(/[^a-z0-9]/g, "") + "-";
    var sx = p.body.scaleXYZ[0], sy = p.body.scaleXYZ[1], W = 50 * sx, H = 50 * sy, c = p.identityColor;
    var light = mix(c, "#ffffff", .5), deep = mix(c, "#000000", .72), lit = lum(c);
    var vw = W * 2 * p.visor.widthBodyRatio * 1.04, vh = H * 2 * p.visor.heightBodyRatio * 1.16, vy = -H * .06, gx = vw * .19;
    var defs = '<defs>' +
      '<radialGradient id="' + id + 'body" cx="34%" cy="28%" r="80%"><stop offset="0" stop-color="' + light + '"/><stop offset=".42" stop-color="' + c + '"/><stop offset="1" stop-color="' + deep + '"/></radialGradient>' +
      '<radialGradient id="' + id + 'shade" cx="30%" cy="24%" r="92%"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="' + (lit > .5 ? .38 : .5) + '"/></radialGradient>' +
      '<radialGradient id="' + id + 'spec" cx="32%" cy="22%" r="30%"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + id + 'visor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b232c"/><stop offset=".35" stop-color="' + p.visor.color + '"/><stop offset="1" stop-color="#020304"/></linearGradient>' +
      '<linearGradient id="' + id + 'ring" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + p.orbit.color + '" stop-opacity=".35"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="' + p.orbit.color + '" stop-opacity=".5"/></linearGradient>' +
      '<radialGradient id="' + id + 'moon" cx="35%" cy="30%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="' + p.orbit.color + '"/></radialGradient>' +
      '<clipPath id="' + id + 'clip"><ellipse rx="' + f1(W) + '" ry="' + f1(H) + '"/></clipPath>' +
      '<filter id="' + id + 'soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>' +
      '<filter id="' + id + 'glow" x="-50%" y="-80%" width="200%" height="260%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      "</defs>";
    var rs = tiny ? [] : rings(p), back = "", front = "";
    rs.forEach(function (g) { back += half(g, false, id); front += half(g, true, id); });
    var body = '<g clip-path="url(#' + id + 'clip)"><ellipse rx="' + f1(W) + '" ry="' + f1(H) + '" fill="url(#' + id + 'body)"/>' +
      (tiny ? "" : surface(p, W, H, id)) +
      '<ellipse rx="' + f1(W) + '" ry="' + f1(H) + '" fill="url(#' + id + 'shade)"/><ellipse rx="' + f1(W) + '" ry="' + f1(H) + '" fill="url(#' + id + 'spec)"/></g>' +
      '<ellipse rx="' + f1(W - .4) + '" ry="' + f1(H - .4) + '" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width=".8"/>';
    /* the visor: smoked glass wrapping the front, a band with curved ends */
    var x0 = -vw / 2, y0 = vy - vh / 2, bulge = vh * .14;
    var visor = '<path d="M' + f1(x0 + vh / 2) + " " + f1(y0) + "Q0 " + f1(y0 - bulge) + " " + f1(-x0 - vh / 2) + " " + f1(y0) + "A" + f1(vh / 2) + " " + f1(vh / 2) + " 0 0 1 " + f1(-x0 - vh / 2) + " " + f1(y0 + vh) + "Q0 " + f1(y0 + vh + bulge) + " " + f1(x0 + vh / 2) + " " + f1(y0 + vh) + "A" + f1(vh / 2) + " " + f1(vh / 2) + ' 0 0 1 ' + f1(x0 + vh / 2) + " " + f1(y0) + 'Z" fill="url(#' + id + 'visor)" stroke="#ffffff" stroke-opacity=".1" stroke-width=".7"/>' +
      (tiny ? "" : '<path d="M' + f1(x0 + vh * .7) + " " + f1(y0 + vh * .2) + "Q0 " + f1(y0 - bulge * .2) + " " + f1(-x0 - vh * .7) + " " + f1(y0 + vh * .2) + '" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="1.2" stroke-linecap="round"/>');
    var face = '<g class="orbi__eyes" fill="' + p.eyes.color + '" color="' + p.eyes.color + '"' + (tiny ? "" : ' filter="url(#' + id + 'glow)"') + ">" + eyes(state, gx, vy) + "</g>";
    var pad = 4, box = tiny || opt.tight ? f1(-W - pad) + " " + f1(-H - pad) + " " + f1(2 * W + 2 * pad) + " " + f1(2 * H + 2 * pad) : "-100 -100 200 200";
    var label = opt.label === undefined ? p.displayName : opt.label;
    return '<svg class="orbi orbi--' + state + '" data-orbi="' + p.id + '" viewBox="' + box + '" width="' + size + '" height="' + size + '"' +
      (label ? ' role="img" aria-label="' + label + '"' : ' aria-hidden="true"') + ' focusable="false">' + defs +
      back + '<g class="orbi__body">' + body + visor + face + "</g>" + front + "</svg>";
  }

  /* ---------- the catalog ---------- */
  var catalog = {};
  function load(list) { list.forEach(function (p) { catalog[p.id] = p; }); return catalog; }
  function get(id) { return catalog[id]; }
  /* swap the eyes of a drawn Orbi without redrawing the planet */
  function setState(el, state) {
    var p = catalog[el.getAttribute("data-orbi")], g = el.querySelector(".orbi__eyes"); if (!p || !g) return;
    var sx = p.body.scaleXYZ[0], sy = p.body.scaleXYZ[1], vw = 50 * sx * 2 * p.visor.widthBodyRatio * 1.04;
    g.innerHTML = eyes(STATES.indexOf(state) >= 0 ? state : "unknown", vw * .19, -50 * sy * .06);
    el.setAttribute("class", "orbi orbi--" + state);
  }
  var api = { svg: svg, load: load, get: get, setState: setState, STATES: STATES, mix: mix };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Orbi = api;
})(typeof self !== "undefined" ? self : this);
