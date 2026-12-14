/* The family (© 2026 Cyryx Labs LLC, all rights reserved): the nine Dots Orbis repeat in a slow line across the
   sky above the crew, with dark eyes drawn live over their tactile bodies. Drawn only while in view; one still
   picture while the visitor asked for stillness. */
(function () {
  "use strict";
  var OP = window.OrbiPaint, sec = document.getElementById("crew");
  if (!OP || !sec || !document.createElement("canvas").getContext) return;
  var SPACE = ["kepler", "argo", "vega", "lyra", "orion", "nova", "cosmo", "atlas", "sol"];
  var NAMES = SPACE.concat(SPACE, SPACE);
  var FACES = ["glad", "heart", "star", "wide", "closed", "spiral", "squeeze", "glad", "half"];
  var cv = document.createElement("canvas"), c = cv.getContext("2d"), eyeCv = document.createElement("canvas"), ec = eyeCv.getContext("2d");
  cv.className = "crew__family"; cv.setAttribute("aria-hidden", "true");
  sec.insertBefore(cv, sec.firstChild);
  var root = document.documentElement, reduce = matchMedia("(prefers-reduced-motion: reduce)");
  var still = function () { return reduce.matches || root.classList.contains("still"); };
  var imgs = NAMES.map(function (n) { var im = new Image(); im.decoding = "async"; im.src = "a/" + n + "-body.webp"; im.onload = function () { if (still()) draw(0); }; im.onerror = function fallback() { im.onerror = null; im.baked = true; im.src = "a/" + n + ".webp"; }; return im; });
  /* each one's place in the line, its bob and its next face */
  var row = NAMES.map(function (n, i) { return { i: i, ph: i * 1.7, nextFace: 2 + (i * 37 % 11), face: "open", until: 0, blink: 3 + (i * 13 % 7) }; });
  var W = 0, H = 0, DPR = 1, vis = false, raf = 0, t0 = 0;
  function size() {
    var b = cv.getBoundingClientRect(); W = b.width; H = b.height; DPR = Math.min(2, devicePixelRatio || 1);
    cv.width = eyeCv.width = Math.round(W * DPR); cv.height = eyeCv.height = Math.round(H * DPR);
  }
  function draw(t) {
    if (!W) size();
    c.setTransform(DPR, 0, 0, DPR, 0, 0); c.clearRect(0, 0, W, H);
    ec.setTransform(DPR, 0, 0, DPR, 0, 0); ec.clearRect(0, 0, W, H);
    var r = W < 640 ? 15 : 21, gap = r * 5, span = gap * NAMES.length, speed = 14;
    for (var k = 0; k < row.length; k++) {
      var o = row[k], name = NAMES[o.i], im = imgs[o.i];
      if (!im.complete || !im.naturalWidth) continue;
      var x = ((o.i * gap - t * speed) % span + span) % span - gap, y = H * 0.5 + Math.sin(t * 0.9 + o.ph) * r * 0.35 + (o.i % 2 ? r * 0.5 : -r * 0.5);
      if (x < -gap * 2 || x > W + gap) continue;
      if (t > o.nextFace) { o.face = FACES[(o.i + Math.floor(t)) % FACES.length]; o.until = t + 1.4; o.nextFace = t + 6 + (o.i * 7 % 9); }
      var face = t < o.until ? o.face : "open", lid = 1;
      if (face === "open" && t > o.blink) { var bk = (t - o.blink) / 0.18; lid = bk < 1 ? 1 - Math.sin(bk * Math.PI) * 0.92 : 1; if (bk >= 1) o.blink = t + 2.5 + (o.i * 11 % 5); }
      var a = OP.art[name], w = r / a.sphere[2], h = w * a.ar;
      c.drawImage(im, x - a.sphere[0] * w, y - a.sphere[1] * h, w, h);
      if (!im.baked) OP.paint(ec, null, name, x - a.sphere[0] * w, y - a.sphere[1] * h, w, { shape: [face, face], lid: lid, t: t });
    }
    ec.save(); ec.setTransform(1, 0, 0, 1, 0, 0); ec.globalCompositeOperation = "source-in"; ec.fillStyle = "#111827"; ec.fillRect(0, 0, eyeCv.width, eyeCv.height); ec.restore();
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(eyeCv, 0, 0); c.restore();
  }
  function frame(ms) { raf = requestAnimationFrame(frame); if (!t0) t0 = ms; if (vis) draw((ms - t0) / 1000); }
  function sync() { cancelAnimationFrame(raf); size(); if (still()) draw(0); else if (!document.hidden) raf = requestAnimationFrame(frame); }
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }, { rootMargin: "80px" }).observe(cv); else vis = true;
  addEventListener("resize", function () { size(); if (still()) draw(0); });
  document.addEventListener("visibilitychange", sync);
  reduce.addEventListener && reduce.addEventListener("change", sync);
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ["class"] });
  sync();
})();
