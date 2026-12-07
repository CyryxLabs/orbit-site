/* The Orbis as painted layers: a body, two eyes cut from it, and a mirrored reflection. One clock moves every Orbi on
   the page: each floats, blinks (now and then twice), glances around or follows the pointer, and now and then makes
   one of its own faces. Every face is the same digital eye: each eye has a sheet of faces made from its own pixels
   (a/NAME-eyeN-faces.webp, cells in FACES order) and a face is a swap of pictures, never two eyes blended. Each Orbi
   has its own ways (WAYS: its faces, how often, whether it hops, how far it looks round). The pointer resting on one
   makes it glad; a click, love. Nothing moves while the visitor asked for stillness. */
window.OrbiSprites = (function () {
  "use strict";
  var root = document.documentElement;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)");
  var still = function () { return reduce.matches || root.classList.contains("still"); };
  var meta = null, metaP = null, actors = [], hooks = [], raf = 0, t0 = 0, last = 0;
  var pointer = { x: null, y: null, t: 0 };
  /* Each Orbi's ways: seconds between its faces, how long one lasts, whether it hops for joy,
     how far it looks round, and the faces it makes. */
  var WAYS = {
    kepler: { every: 6, hold: 1.4, wander: 1.25, faces: ["glad", "star", "wink", "glad", "wide"] },
    argo: { every: 4.5, hold: 1.2, hop: true, faces: ["glad", "wink", "wide", "spiral", "glad"] },
    vega: { every: 7, hold: 2, wander: 0.8, faces: ["star", "glad", "closed", "heart"] },
    lyra: { every: 5.5, hold: 1.8, faces: ["heart", "glad", "closed", "wink", "glad"] },
    orion: { every: 9, hold: 1.6, wander: 0.7, faces: ["closed", "glad", "wide"] },
    nova: { every: 4, hold: 1.3, hop: true, wander: 1.15, faces: ["wink", "heart", "glad", "star", "squeeze"] },
    cosmo: { every: 10, hold: 2.2, wander: 0.6, faces: ["closed", "glad", "closed", "star"] }
  };
  /* The cells of each eye's sheet of faces, in order. */
  var FACES = ["open", "glad", "closed", "heart", "star", "spiral", "wide", "angry", "sad", "squeeze", "half", "left", "right"];
  /* What a face shows in each eye: a wink keeps one eye open. */
  function cellsOf(face) { return face === "wink" ? [0, 1] : [Math.max(0, FACES.indexOf(face)), Math.max(0, FACES.indexOf(face))]; }

  function load() {
    if (!metaP) metaP = fetch("a/meta.json").then(function (r) { return r.json(); }).then(function (m) { meta = m; return m; });
    return metaP;
  }

  /* An Orbi's element. Its width is set by whoever places it; everything inside follows in percent. `floor` is where it
     stands, as a fraction of its own width below the sprite's top (default: the bottom of its sphere). */
  function make(name, o) {
    o = o || {};
    var m = meta[name], ar = m.h / m.w;
    var floor = o.floor != null ? o.floor : m.sphere.y * ar + m.sphere.r * 1.02;
    var el = document.createElement("div");
    el.className = "orbi orbi--" + name;
    el.style.setProperty("--ar", ar);
    var eyes = m.eyes.map(function (e, i) {
      return '<div class="orbi__eye" style="left:' + e.x * 100 + "%;top:" + e.y / ar * ar * 100 + "%;width:" + e.w * 100 + "%;height:" + e.h * 100 + '%"><img src="a/' + name + "-eye" + i + '.webp" alt=""><span class="orbi__face" style="background-image:url(a/' + name + "-eye" + i + '-faces.webp)"></span></div>';
    }).join("");
    el.innerHTML = (o.reflection === false ? "" : '<div class="orbi__refl" style="top:' + (2 * floor - ar) / ar * 100 + '%"><img src="a/' + name + '.webp" alt=""></div>') +
      '<div class="orbi__body"><img src="a/' + name + '.webp" alt="">' + eyes + "</div>";
    var way = WAYS[name] || { every: 8, hold: 1.5 };
    var a = {
      name: name, el: el, body: el.querySelector(".orbi__body"), refl: el.querySelector(".orbi__refl"),
      eyes: [].slice.call(el.querySelectorAll(".orbi__eye")), face: "open", faceUntil: 0, shown: "",
      amp: o.amp != null ? o.amp : 0.018, delay: o.delay || 0, phase: Math.random() * 6.28,
      nextBlink: 1.2 + Math.random() * 3, blinkT: -1, dbl: false,
      lx: 0, ly: 0, gx: 0, gy: 0, nextGlance: 2 + Math.random() * 3,
      nextMood: 2 + Math.random() * way.every, way: way, hop: !!o.hop || !!way.hop, hopT: -1, nextHop: 2 + Math.random() * 6, hover: false, focus: false, sc: 1, live: true, born: false
    };
    el.addEventListener("pointerenter", function () { a.hover = true; });
    el.addEventListener("pointerleave", function () { a.hover = false; });
    el.addEventListener("click", function () { a.face = "heart"; a.faceUntil = performance.now() / 1000 + 1.6; });
    actors.push(a);
    return a;
  }

  function setEyes(a, lid, lx, ly, clip, face) {
    face = face || "open";
    var cells = cellsOf(face);
    for (var i = 0; i < a.eyes.length; i++) {
      var s = a.eyes[i].style;
      s.setProperty("--lid", lid.toFixed(3)); s.setProperty("--lx", lx.toFixed(2) + "px");
      s.setProperty("--ly", ly.toFixed(2) + "px"); s.setProperty("--clip", clip.toFixed(1) + "%");
    }
    if (a.shown === face) return;
    a.shown = face;
    for (var j = 0; j < a.eyes.length; j++) {
      var c = cells[j] || 0, eye = a.eyes[j];
      eye.classList.toggle("faced", c > 0);
      eye.classList.toggle("spin", face === "spiral");
      eye.lastChild.style.backgroundPosition = (c * 100 / (FACES.length - 1)).toFixed(4) + "% 0";
    }
  }

  /* Only what is on screen moves. */
  var seen = "IntersectionObserver" in window ? new IntersectionObserver(function (en) {
    en.forEach(function (e) { actors.forEach(function (a) { if (e.target.contains(a.el)) a.live = e.isIntersecting; }); });
  }, { rootMargin: "120px" }) : null;
  function watch(container) { if (seen) seen.observe(container); }

  function step(a, t, dt, now) {
    var w = a.el.offsetWidth;
    if (a.lw !== w) { a.lw = w; a.el.style.setProperty("--orbi-line", Math.max(1.2, w * 0.011).toFixed(2) + "px"); }
    if (!a.born && t > a.delay) { a.born = true; a.el.classList.add("in"); a.wake = t + 0.7; }
    var fy = Math.sin(t * 1.15 + a.phase) * a.amp * w;
    /* now and then a small hop, with a squash on landing (or one when the pointer comes) */
    if (a.hop) {
      if (a.hopT < 0 && (t > a.nextHop || (a.hover && !a.hopped))) { a.hopT = t; a.hopped = a.hover; }
      if (!a.hover) a.hopped = false;
      if (a.hopT >= 0) {
        var hk = (t - a.hopT) / 0.62;
        if (hk >= 1) { a.hopT = -1; a.nextHop = t + 3 + Math.random() * 7; a.body.style.setProperty("--sq", "1"); }
        else {
          fy -= Math.sin(Math.min(1, hk / 0.8) * Math.PI) * w * 0.16;
          var sq = hk < 0.12 ? 1 - hk * 0.6 : hk > 0.8 ? 1 - Math.sin((hk - 0.8) / 0.2 * Math.PI) * 0.08 : 1 + Math.sin((hk - 0.12) / 0.68 * Math.PI) * 0.04;
          a.body.style.setProperty("--sq", sq.toFixed(3));
        }
      }
    }
    var want = a.focus ? 1.1 : a.hover ? 1.06 : 1;
    a.sc += (want - a.sc) * Math.min(1, dt * 8);
    a.body.style.setProperty("--fy", fy.toFixed(2) + "px");
    a.body.style.setProperty("--sc", a.sc.toFixed(4));
    if (a.refl) { a.refl.style.setProperty("--fy", fy.toFixed(2) + "px"); a.refl.style.setProperty("--sc", a.sc.toFixed(4)); }
    var lid = 1, wake = a.wake || 9e9;
    if (t < wake) lid = 0.08;
    else if (t < wake + 0.18) lid = 0.08 + 0.92 * ((t - wake) / 0.18);
    else {
      if (a.blinkT < 0 && t > a.nextBlink + wake) a.blinkT = t;
      if (a.blinkT >= 0) {
        var k = (t - a.blinkT) / 0.17;
        lid = k < 0.45 ? 1 - (k / 0.45) * 0.92 : k < 1 ? 0.08 + ((k - 0.45) / 0.55) * 0.92 : 1;
        if (k >= 1) {
          a.blinkT = -1;
          if (!a.dbl && Math.random() < 0.25) { a.dbl = true; a.nextBlink = t - wake + 0.12; }
          else { a.dbl = false; a.nextBlink = t - wake + 2.2 + Math.random() * 4.2; }
        }
      }
    }
    var r = a.el.getBoundingClientRect();
    var ecx = r.left + r.width * 0.5, ecy = r.top + r.height * 0.42;
    var wander = a.way.wander || 1, maxX = w * 0.022 * wander, maxY = w * 0.012 * wander;
    if (pointer.x != null && now - pointer.t < 4000) {
      a.gx = Math.max(-1, Math.min(1, (pointer.x - ecx) / 500));
      a.gy = Math.max(-1, Math.min(1, (pointer.y - ecy) / 400));
    } else if (t > a.nextGlance) {
      a.gx = Math.random() < 0.35 ? 0 : Math.random() * 2 - 1;
      a.gy = Math.random() * 0.8 - 0.3;
      a.nextGlance = t + 1.6 + Math.random() * 3.5;
    }
    a.lx += (a.gx * maxX - a.lx) * Math.min(1, dt * 7);
    a.ly += (a.gy * maxY - a.ly) * Math.min(1, dt * 7);
    var nowS = now / 1000;
    if (t > a.nextMood) {
      var faces = a.way.faces || ["glad"];
      a.face = faces[Math.floor(Math.random() * faces.length)];
      a.faceUntil = nowS + a.way.hold * (0.8 + Math.random() * 0.5);
      a.nextMood = t + a.way.every * (0.7 + Math.random() * 0.8);
      /* the bouncy ones hop for joy */
      if (a.hop && a.hopT < 0 && a.face !== "closed") a.nextHop = t;
    }
    if (nowS > a.faceUntil) a.face = "open";
    /* the pointer resting on it (or the hero's own focus) makes it glad, unless a click just made it love */
    var face = a.face;
    if ((a.hover || a.focus) && face === "open") face = "glad";
    /* a glance far to one side swaps the eye for its glance picture, as a painted eye does */
    if (face === "open" && lid > 0.9 && Math.abs(a.gx) > 0.55) face = a.gx < 0 ? "left" : "right";
    if (face !== "open" && face !== "left" && face !== "right") lid = 1;
    setEyes(a, lid, a.lx, a.ly, 0, face);
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!t0) t0 = now;
    var t = (now - t0) / 1000, dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    for (var i = 0; i < hooks.length; i++) hooks[i](t, dt);
    for (var j = 0; j < actors.length; j++) if (actors[j].live) step(actors[j], t, dt, now);
  }

  function rest() {
    for (var i = 0; i < hooks.length; i++) hooks[i](1.3, 0, true);
    actors.forEach(function (a) {
      a.el.classList.add("in");
      a.body.style.setProperty("--fy", "0px"); a.body.style.setProperty("--sc", a.focus ? "1.1" : "1");
      if (a.refl) { a.refl.style.setProperty("--fy", "0px"); a.refl.style.setProperty("--sc", a.focus ? "1.1" : "1"); }
      a.shown = "";
      setEyes(a, 1, 0, 0, 0, a.focus ? "glad" : "open");
    });
  }

  function sync() {
    cancelAnimationFrame(raf);
    if (still()) rest();
    else if (!document.hidden) { last = 0; raf = requestAnimationFrame(frame); }
  }

  addEventListener("pointermove", function (e) { pointer.x = e.clientX; pointer.y = e.clientY; pointer.t = performance.now(); }, { passive: true });
  document.addEventListener("visibilitychange", function () { if (document.hidden) cancelAnimationFrame(raf); else sync(); });
  reduce.addEventListener && reduce.addEventListener("change", sync);

  return { load: load, make: make, watch: watch, sync: sync, still: still, onFrame: function (f) { hooks.push(f); }, actors: actors };
})();
