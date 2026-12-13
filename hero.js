/* The hero: a painted horizon with Kepler large and four Orbis on its mirror floor, placed in the picture's own pixels;
   the crew of the "Meet the Orbis" band; and the Orbis that sit on the footer's line. The sky lives too: stars twinkle,
   a shooting star crosses now and then, the sun on the rim breathes and the floor ripples. */
(function () {
  "use strict";
  var O = window.OrbiSprites;
  var hero = document.querySelector(".hero");
  var stage = hero.querySelector(".stage"), layer = hero.querySelector(".orbis"), copy = hero.querySelector(".hero__copy");
  var PW = 1600, PH = 893, FLOOR = 733;
  var CAST = [
    { n: "kepler", cx: 1168, cy: 452, r: 200, z: 1, amp: 0.014, floor: FLOOR + 2 },
    // the crew stands on the surface in front of the horizon, as figures on a floor do, so the horizon never runs through them
    { n: "argo", cx: 960, cy: 772, r: 52, z: 2 },
    { n: "nova", cx: 1236, cy: 770, r: 56, z: 2 },
    { n: "vega", cx: 1092, cy: 800, r: 64, z: 3 },
    { n: "lyra", cx: 1380, cy: 798, r: 56, z: 4 }
  ];
  var SKY = { fx: 834, fy: 717, fl: FLOOR };
  stage.style.setProperty("--fx", (SKY.fx / PW * 100) + "%");
  stage.style.setProperty("--fy0", (SKY.fy / PH * 100) + "%");
  stage.style.setProperty("--fl", (SKY.fl / PH * 100) + "%");
  var s = 1;

  function layout() {
    var W = hero.clientWidth, H = hero.clientHeight, ox, oy;
    if (W >= 900) {
      // Remove the mobile stage height on rotation before measuring desktop bounds.
      if (hero.style.height) { hero.style.height = ""; H = hero.clientHeight; }
      s = Math.max(W / PW, H / PH);
      s = Math.min(s, (W * 0.6) / (1430 - 760));
      ox = Math.min(0, Math.max(W - PW * s, W * 0.975 - 1475 * s));
      oy = H - PH * s + Math.max(0, PH * s - H) * 0.15;
      if (PH * s < H) oy = H - PH * s;
      oy = Math.min(oy, H - (FLOOR + 150) * s); // keep the whole surface and the crew on it in view
    } else {
      s = W / 740;
      ox = -760 * s;
      var top = copy.offsetTop + copy.offsetHeight;
      oy = top - 250 * s;
      hero.style.height = Math.round(oy + (FLOOR + 160) * s) + "px";
    }
    hero.style.setProperty("--s", s);
    hero.style.setProperty("--ox", ox + "px");
    hero.style.setProperty("--oy", oy + "px");
    lightHorizon(ox, oy);
  }

  /* The horizon carries the light: a line lit from the sun on the rim to the foot of the beam, and the beam climbs from
     that foot to the "Get Orbit" button, so the light visibly comes from somewhere. */
  var get = hero.querySelector(".get");
  function lightHorizon(ox, oy) {
    var hz = oy + FLOOR * s, sx = ox + SKY.fx * s;
    hero.style.setProperty("--hz", hz + "px");
    hero.style.setProperty("--sx", sx + "px");
    // the same light inside the stage, behind the crew: in the stage's own pixels
    stage.style.setProperty("--hz", FLOOR * s + "px");
    stage.style.setProperty("--sx", SKY.fx * s + "px");
    stage.style.setProperty("--hb", hero.clientHeight - oy + "px");
    if (!get) return;
    var x = 0, y = 0, el = get;
    for (; el && el !== hero; el = el.offsetParent) { x += el.offsetLeft; y += el.offsetTop; } // offsets: the intro's transform must not move it
    var bx = x + get.offsetWidth / 2, beam = hz - (y + get.offsetHeight) + 6;
    hero.style.setProperty("--bx", bx + "px");
    stage.style.setProperty("--bx", bx - ox + "px");
    get.style.setProperty("--beam", Math.max(0, beam) + "px");
    var lit = beam > 0 && sx > bx + 120;
    hero.classList.toggle("hz--lit", lit);
    hero.classList.toggle("hz--beam", lit && beam > 24);
  }

  /* ---- the sky ---- */
  var sky = hero.querySelector(".sky"), sctx = sky.getContext("2d"), stars = [], shoot = null, nextShoot = 5;
  function seedStars() {
    var im = hero.querySelector(".plate"), c = document.createElement("canvas");
    c.width = 400; c.height = Math.round(400 * PH / PW);
    var x = c.getContext("2d"), d;
    x.drawImage(im, 0, 0, c.width, c.height);
    try { d = x.getImageData(0, 0, c.width, c.height).data; } catch (e) { return; }
    stars = [];
    for (var k = 0; stars.length < 150 && k < 5000; k++) {
      var u = Math.random(), v = Math.random() * (SKY.fl / PH - 0.05);
      var i = ((Math.floor(v * c.height) * c.width) + Math.floor(u * c.width)) * 4;
      if (d[i] + d[i + 1] + d[i + 2] > 110) continue; // only dark sky, never on the planet
      stars.push({ u: u, v: v, r: 0.35 + Math.pow(Math.random(), 3) * 1.2, ph: Math.random() * 6.28, sp: 0.6 + Math.random() * 1.8, warm: Math.random() < 0.18 });
    }
  }
  function drawSky(t, dt, resting) {
    var dpr = Math.min(2, devicePixelRatio || 1), w = PW * s, h = PH * s;
    if (sky.width !== Math.round(w * dpr)) { sky.width = Math.round(w * dpr); sky.height = Math.round(h * dpr); }
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sctx.clearRect(0, 0, w, h);
    var k = Math.max(0.8, s);
    for (var i = 0; i < stars.length; i++) {
      var st = stars[i], a = 0.2 + 0.8 * Math.pow(0.5 + 0.5 * Math.sin(t * st.sp + st.ph), 2);
      sctx.globalAlpha = a; sctx.fillStyle = st.warm ? "#ffe9cf" : "#dfeaff";
      sctx.beginPath(); sctx.arc(st.u * w, st.v * h, st.r * k, 0, 6.283); sctx.fill();
      if (st.r > 1.15 && a > 0.8) {
        sctx.globalAlpha = (a - 0.8) * 2.5;
        sctx.fillRect(st.u * w - 4 * k, st.v * h - 0.25, 8 * k, 0.5); sctx.fillRect(st.u * w - 0.25, st.v * h - 4 * k, 0.5, 8 * k);
      }
    }
    if (!resting) {
      if (!shoot && t > nextShoot) shoot = { t: t, x: (0.05 + Math.random() * 0.35) * w, y: (0.06 + Math.random() * 0.22) * h };
      if (shoot) {
        var p = (t - shoot.t) / 0.9;
        if (p >= 1) { shoot = null; nextShoot = t + 7 + Math.random() * 9; }
        else {
          var L = 150 * s, dx = Math.cos(0.42), dy = Math.sin(0.42);
          var hx = shoot.x + p * 420 * s * dx, hy = shoot.y + p * 420 * s * dy;
          var g = sctx.createLinearGradient(hx - L * dx, hy - L * dy, hx, hy);
          g.addColorStop(0, "rgba(200,225,255,0)"); g.addColorStop(1, "rgba(235,245,255,.95)");
          sctx.globalAlpha = Math.sin(p * Math.PI); sctx.strokeStyle = g; sctx.lineWidth = 1.3 * k; sctx.lineCap = "round";
          sctx.beginPath(); sctx.moveTo(hx - L * dx, hy - L * dy); sctx.lineTo(hx, hy); sctx.stroke();
        }
      }
    }
    sctx.globalAlpha = 1;
  }

  /* ---- the crew band and the footer ---- */
  var CREW = ["kepler", "argo", "vega", "lyra", "orion", "nova", "cosmo"];
  var crewActors = [];

  O.load().then(function (m) {
    layout();
    CAST.forEach(function (c, i) {
      var sp = m[c.n], wd = c.r / sp.sphere.r, hd = wd * (sp.h / sp.w);
      var x = c.cx - sp.sphere.x * wd, y = c.cy - sp.sphere.y * hd;
      var floor = ((c.floor != null ? c.floor : c.cy + c.r) - y) / wd;
      var a = O.make(c.n, { amp: c.amp || 0.022, delay: 0.25 + i * 0.22, floor: floor });
      a.el.style.cssText += ";position:absolute;left:calc(" + x + "px * var(--s));top:calc(" + y + "px * var(--s));width:calc(" + wd + "px * var(--s));z-index:" + c.z;
      layer.appendChild(a.el);
    });
    O.watch(hero);
    var pl = hero.querySelector(".plate");
    if (pl.complete && pl.naturalWidth) seedStars(); else pl.addEventListener("load", seedStars, { once: true });
    O.onFrame(drawSky);

    var cs = document.getElementById("crew-stage");
    if (cs) {
      CREW.forEach(function (n, i) {
        var a = O.make(n, { amp: 0.02, delay: 0.1 + i * 0.12 });
        a.el.classList.add("crew__o"); a.el.dataset.i = i;
        a.el.addEventListener("click", function () { var b = document.querySelector('#crew-pick [data-i="' + i + '"]'); if (b) b.click(); });
        cs.appendChild(a.el); crewActors.push(a);
      });
      O.watch(cs);
      window.__crew = { focus: function (i) { crewActors.forEach(function (a, k) { a.focus = k === i; a.el.classList.toggle("is-on", k === i); }); if (O.still()) O.sync(); } };
      window.__crew.focus(0);
    }
    var fp = document.getElementById("foot-peek");
    if (fp) {
      ["argo", "vega", "lyra", "kepler", "orion", "nova", "cosmo"].forEach(function (n, i) { var a = O.make(n, { amp: 0.016, delay: 0.15 + i * 0.12, reflection: false, hop: true }); fp.appendChild(a.el); });
      O.watch(fp);
    }
    /* the small Orbis inside the feature cards */
    [].forEach.call(document.querySelectorAll("[data-orbi]"), function (slot, i) {
      var a = O.make(slot.getAttribute("data-orbi"), { amp: 0.03, delay: 0.1 + i * 0.1, reflection: false });
      slot.appendChild(a.el); O.watch(slot);
    });
    requestAnimationFrame(function () { document.documentElement.classList.add("ready"); });
    O.sync();
  });
  addEventListener("resize", layout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  addEventListener("load", layout);
  if (window.ResizeObserver && get) new ResizeObserver(function () { layout(); }).observe(get);
  layout();

  /* headings split into words for their entrance; cards in a grid come in one after another */
  [].forEach.call(document.querySelectorAll(".head h2"), function (h2) {
    var n = 0;
    (function split(node) {
      [].slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var f = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { f.appendChild(document.createTextNode(part)); return; }
            var s = document.createElement("span"); s.className = "w"; s.style.setProperty("--wi", n++); s.textContent = part; f.appendChild(s);
          });
          node.replaceChild(f, c);
        } else if (c.nodeType === 1) split(c);
      });
    })(h2);
  });
  [].forEach.call(document.querySelectorAll(".bento,.steps,.quad,.plans,.ways"), function (g) {
    [].forEach.call(g.children, function (c, i) { if (!c.style.getPropertyValue("--dl")) c.style.setProperty("--dl", (i % 4) * 0.09 + "s"); });
  });
  /* the hero's copy drifts away as the page scrolls */
  var heroEl = document.querySelector(".hero"), hsQ = 0;
  if (heroEl && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    addEventListener("scroll", function () {
      if (hsQ) return;
      hsQ = requestAnimationFrame(function () { hsQ = 0; var k = Math.min(1, Math.max(0, scrollY / (heroEl.offsetHeight * 0.9))); heroEl.style.setProperty("--hs", k.toFixed(3)); });
    }, { passive: true });
  }

  /* each glass pane lights up under the pointer */
  if (matchMedia("(pointer: fine)").matches) {
    document.addEventListener("pointermove", function (e) {
      var c = e.target.closest && e.target.closest(".card");
      if (!c) return;
      var r = c.getBoundingClientRect();
      c.style.setProperty("--mx", (e.clientX - r.left) + "px");
      c.style.setProperty("--my", (e.clientY - r.top) + "px");
    }, { passive: true });
  }
})();
