/* The approved Dots Orbis as the app draws them: each tactile body comes from a/NAME-body.webp and its dark eyes
   are drawn live over it. One clock floats, blinks and animates expressions. Nothing moves while the visitor asked
   for stillness; the complete a/NAME.webp remains the fallback if a body asset cannot load. */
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
    cosmo: { every: 10, hold: 2.2, wander: 0.6, faces: ["closed", "glad", "closed", "star"] },
    atlas: { every: 8, hold: 1.8, wander: 0.7, faces: ["glad", "wide", "closed", "star"] },
    sol: { every: 5, hold: 1.4, wander: 1, faces: ["glad", "wink", "heart", "wide"] }
  };
  /* The family's ways, each its own, drawn from its name: some bouncy, some dreamy, some calm. */
  var POOL = ["glad", "wink", "star", "heart", "wide", "closed", "spiral", "squeeze", "sad", "angry", "half"];
  function wayOf(name) {
    if (WAYS[name]) return WAYS[name];
    var h = 2166136261;
    for (var i = 0; i < name.length; i++) h = Math.imul(h ^ name.charCodeAt(i), 16777619) >>> 0;
    var faces = ["glad"];
    for (var k = 0; k < 4; k++) faces.push(POOL[(h >>> (k * 4)) % POOL.length]);
    return WAYS[name] = { every: 4 + (h >>> 20) % 7, hold: 1.2 + ((h >>> 23) % 8) / 10, hop: (h >>> 26) % 3 === 0, wander: 0.6 + ((h >>> 28) % 7) / 10, faces: faces };
  }
  /* What a face shows in each eye: a wink keeps one eye open. */
  function shapesOf(face) { return face === "wink" ? ["open", "glad"] : [face, face]; }

  /* Eye centres in the approved 192px Dots exports: left x, right x and y. */
  var collection = {"argo":[59,55,"#43baff"],"vega":[50,55,"#c583ff"],"lyra":[51,56,"#39ffeb"],"orion":[50,48,"#8798ff"],"nova":[49,50,"#ff7898"],"cosmo":[50,54,"#bde0ff"],"orb-01":[50,51,"hsl(194.508,78%,62%)"],"orb-02":[50,51,"hsl(332.016,78%,62%)"],"orb-03":[50,51,"hsl(109.524,78%,62%)"],"orb-04":[50,56,"hsl(247.03200000000004,78%,62%)"],"orb-05":[50,51,"hsl(24.540000000000077,78%,62%)"],"orb-06":[50,51,"hsl(162.048,78%,62%)"],"orb-07":[50,51,"hsl(299.55600000000004,78%,62%)"],"orb-08":[50,51,"hsl(77.06400000000008,78%,62%)"],"orb-09":[50,56,"hsl(214.57200000000012,78%,62%)"],"orb-10":[50,51,"hsl(352.08000000000015,78%,62%)"],"orb-11":[50,51,"hsl(129.5880000000002,78%,62%)"],"orb-12":[50,51,"hsl(267.096,78%,62%)"],"orb-13":[50,51,"hsl(44.60400000000004,78%,62%)"],"orb-14":[50,47,"hsl(182.11200000000008,78%,62%)"],"orb-15":[50,51,"hsl(319.62000000000035,78%,62%)"],"orb-16":[50,51,"hsl(97.12800000000016,78%,62%)"],"orb-17":[50,51,"hsl(234.63599999999997,78%,62%)"],"orb-18":[50,51,"hsl(12.144000000000233,78%,62%)"],"orb-19":[50,56,"hsl(149.65200000000004,78%,62%)"],"orb-20":[50,51,"hsl(287.1600000000003,78%,62%)"],"orb-21":[50,51,"hsl(64.66800000000012,78%,62%)"],"orb-22":[50,51,"hsl(202.17600000000039,78%,62%)"],"orb-23":[50,51,"hsl(339.6840000000002,78%,62%)"],"orb-24":[50,56,"hsl(117.19200000000001,78%,62%)"],"orb-25":[50,51,"hsl(254.70000000000027,78%,62%)"]};
  Object.assign(collection, {
    kepler: [88, 114, 101, "rgba(8,15,27,.28)"],
    nova: [83, 108, 104, "rgba(8,15,27,.28)"],
    orion: [52, 78, 128, "rgba(8,15,27,.28)"],
    cosmo: [82, 107, 112, "rgba(8,15,27,.28)"],
    lyra: [76, 102, 100, "rgba(8,15,27,.28)"],
    argo: [75, 102, 92, "rgba(8,15,27,.28)"],
    vega: [88, 114, 80, "rgba(8,15,27,.28)"],
    atlas: [76, 111, 79, "rgba(8,15,27,.28)"],
    sol: [73, 101, 78, "rgba(8,15,27,.28)"]
  });
  function asset(name, body) {
    return name.indexOf('orb-') === 0 ? '/a/collection-v1/' + name + '.webp' : '/a/' + name + (body ? '-body' : '') + '.webp';
  }
  function geometry(name) {
    var point = collection[name], graphic = name.indexOf('orb-') === 0;
    var lx = point[0] / (graphic ? 100 : 192), rx = point[graphic ? 0 : 1] / (graphic ? 100 : 192);
    var y = point[graphic ? 1 : 2] / (graphic ? 100 : 192), d = graphic ? 0.087 : (rx - lx) / 2;
    var x = graphic ? lx : (lx + rx) / 2, w = graphic ? d * .74 : 8.6 / 192, h = graphic ? d * 1.52 : 15 / 192;
    return {
      ar: 1, face: 'cap', glow: point[graphic ? 2 : 3], reach: [0, 0, 1, 1],
      sphere: [graphic && name === 'argo' ? .55 : .50, graphic ? y : .50, graphic ? .42 : .415],
      eyes: [[x-d-w/2,y-h/2,w,h],[x+d-w/2,y-h/2,w,h]]
    };
  }
  Object.keys(collection).forEach(function (name) {
    window.OrbiPaint.art[name] = Object.assign(window.OrbiPaint.art[name] || {}, geometry(name));
  });
  function dimensions(m) {
    Object.keys(collection).forEach(function (name) {
      var a = geometry(name);
      m[name] = {w: 1, h: 1, face:a.face, glow:a.glow, reach:a.reach,
        sphere: {x:a.sphere[0],y:a.sphere[1],r:a.sphere[2]},
        eyes:a.eyes.map(function (v) { return {x:v[0],y:v[1],w:v[2],h:v[3]}; })};
    });
    return m;
  }

  function load() {
    if (!metaP) metaP = fetch("/a/meta.json").then(function (r) { return r.json(); }).then(function (m) { meta = dimensions(m); return meta; });
    return metaP;
  }

  /* An Orbi's element. Its width is set by whoever places it; everything inside follows in percent. `floor` is where it
     stands, as a fraction of its own width below the sprite's top (default: the bottom of its sphere). */
  function make(name, o) {
    o = o || {};
    var m = meta[name], ar = m.h / m.w;
    var el = document.createElement("div");
    el.className = "orbi orbi--" + name;
    el.style.setProperty("--ar", ar);
    var liveEyes = name.indexOf('orb-') !== 0;
    el.innerHTML = '<div class="orbi__body"><img src="' + asset(name, liveEyes) + '" alt="">' + (liveEyes ? '<canvas class="orbi__eyes"></canvas>' : '') + '</div>';
    var im = el.querySelector("img"), cv = el.querySelector(".orbi__eyes");
    if (liveEyes) im.addEventListener("error", function fallback() { im.removeEventListener("error", fallback); im.src = asset(name, false); if (cv) cv.hidden = true; });
    var way = wayOf(name);
    var a = {
      name: name, el: el, body: el.querySelector(".orbi__body"), cv: cv, face: "open", faceUntil: 0, shown: "",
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

  /* The eyes are drawn again only when something about them changed (the spiral turns, so it always redraws). */
  function setEyes(a, lid, lx, ly, clip, face) {
    face = face || "open";
    var w = a.el.offsetWidth;
    if (!w || !a.cv || !window.OrbiPaint) return;
    var dpr = Math.min(2, devicePixelRatio || 1), ar = meta[a.name].h / meta[a.name].w;
    var cw = Math.round(w * dpr), ch = Math.round(w * ar * dpr), cv = a.cv;
    var spin = face === "spiral", key = [cw, lid.toFixed(2), lx.toFixed(1), ly.toFixed(1), face].join(":");
    if (!spin && a.shown === key) return;
    a.shown = key;
    if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
    var ctx = cv.getContext("2d");
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cw, ch);
    OrbiPaint.paint(ctx, null, a.name, 0, 0, cw, { shape: shapesOf(face), lid: lid, lx: lx * dpr, ly: ly * dpr, t: performance.now() / 1000 });
    ctx.globalCompositeOperation = "source-in";
    ctx.fillStyle = "#111827";
    ctx.fillRect(0, 0, cw, ch);
    ctx.globalCompositeOperation = "source-over";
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
    /* a glance far to one side turns the eyes' light that way */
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
