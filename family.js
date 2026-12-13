/* The family (© 2026 Cyryx Labs LLC, all rights reserved): the 25 Cosmic Orbis drift in a slow line across the
   sky above the crew, each with its own digital eyes and now and then one of its own faces (orbi-paint.js, the app's
   own drawing). Drawn only while in view; one still picture while the visitor asked for stillness. */
(function () {
  "use strict";
  var OP = window.OrbiPaint, sec = document.getElementById("crew");
  if (!OP || !sec || !document.createElement("canvas").getContext) return;
  var NAMES = Object.keys(OP.art).filter(function (k) { return /^orb-(0[1-9]|1[0-9]|2[0-5])$/.test(k); });
  var FACES = ["glad", "heart", "star", "wide", "closed", "spiral", "squeeze", "glad", "half"];
  var cv = document.createElement("canvas"), c = cv.getContext("2d");
  cv.className = "crew__family"; cv.setAttribute("aria-hidden", "true");
  sec.insertBefore(cv, sec.firstChild);
  var root = document.documentElement, reduce = matchMedia("(prefers-reduced-motion: reduce)");
  var still = function () { return reduce.matches || root.classList.contains("still"); };
  var imgs = NAMES.map(function (n) { var im = new Image(); im.decoding = "async"; im.src = "a/collection-v1/" + n + ".webp"; im.onload = function () { if (still()) draw(0); }; return im; });
  /* each one's place in the line, its bob and its next face */
  var row = NAMES.map(function (n, i) { return { i: i, ph: i * 1.7, nextFace: 2 + (i * 37 % 11), face: "open", until: 0, blink: 3 + (i * 13 % 7) }; });
  var W = 0, H = 0, DPR = 1, vis = false, raf = 0, t0 = 0;
  function size() {
    var b = cv.getBoundingClientRect(); W = b.width; H = b.height; DPR = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  }
  function draw(t) {
    if (!W) size();
    c.setTransform(DPR, 0, 0, DPR, 0, 0); c.clearRect(0, 0, W, H);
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
      OP.paint(c, im, name, x - a.sphere[0] * w, y - a.sphere[1] * h, w, { shape: [face, face], lid: lid, t: t });
    }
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
