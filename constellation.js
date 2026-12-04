/* The crew's sky (© 2026 Cyryx Labs LLC, all rights reserved): every Orbi in a field of its own, tied to its
   neighbours, with Kepler at the centre. Work travels the links as dotted trails, the one it reaches gets busy, and
   now and then someone says something. Drawn with Orbit's agent engine (agent-engine.js), live, only while in view. */
(function () {
  "use strict";
  var OE = window.OrbitEngine, cv = document.getElementById("crew-sky");
  if (!OE || !cv || !cv.getContext) return;
  var c = cv.getContext("2d"), TAU = Math.PI * 2;
  var reduced = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  var COLORS = ["sky", "indigo", "violet", "rose", "amber", "green", "teal", "graphite"];
  var HUES = { sky: "#7fa8ff", indigo: "#7d8bff", violet: "#ae8cf7", rose: "#f58aa6", amber: "#f3c25c", green: "#5fcf8b", teal: "#4cd0c0", graphite: "#b9b8b2" };
  var WORLDS = ["ring", "bands", "moon", "ice", "giant", "twin", "ocean", "lava", "desert", "storm", "crystal", "swirl", "spots", "clouds", "volcano", "canyon", "pearl", "nebula"];
  var EYES = ["round", "dots", "wide", "happy", "sleepy"];
  var ACC = ["halo", "dish", "moon", "sparkle", "corona", "beacon", "aurora", "comet", "rocket", "flag"];
  var THINGS = ["star", "satellite", "comet", "asteroid", "station", "planet", "star", "planet"];
  var SAYS = [
    "Build 2291 is green. Shipping.", "Drafting the release notes.", "On it, Kepler.", "Waiting on Maya's go.",
    "Close is done. 4 rows to check.", "Just orbiting between turns.", "Found it. It was the cache.", "Handing this to Vega.",
    "Asleep? Only between messages.", "Three tickets answered.", "Pulling the numbers now.", "Reviewing Argo's pull request.",
    "Back from the market scan.", "Who moved my spreadsheet?", "Need a person for this one.", "Routine done. See you at 9."
  ];
  var DPR = 1, W = 0, H = 0, nodes = [], edges = [], adj = [], msgs = [], bubbles = [], vis = false, nextMsg = 0, nextSay = 1.2, last = 0;
  var pointer = { x: 0, y: 0, on: false };

  function rng(seed) { return function () { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; var t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function pick(r, a) { return a[Math.floor(r() * a.length) % a.length]; }
  function al(hex, a) { var n = parseInt(hex.slice(1), 16); return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + Math.max(0, Math.min(1, a)).toFixed(3) + ")"; }
  function circ(x, y, r) { c.beginPath(); c.arc(x, y, Math.max(0.01, r), 0, TAU); }

  function layout() {
    var b = cv.getBoundingClientRect(); W = b.width; H = b.height; if (!W || !H) return;
    DPR = Math.min(window.devicePixelRatio || 1, 2); cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    var small = W < 640, gap = small ? 72 : 104, r = rng(7), cx = W / 2, cy = H / 2, rows = Math.ceil(H / (gap * 0.86)) + 2, cols = Math.ceil(W / gap) + 2;
    nodes = [{ x: cx, y: cy, r: small ? 40 : 62, kepler: true, color: "teal", seed: 7, a: 1, dim: 0, busy: 0, wait: 0 }];
    for (var j = -1; j < rows; j++) for (var i = -1; i < cols; i++) {
      var x = i * gap + (j % 2 ? gap / 2 : 0) + (r() - 0.5) * gap * 0.5, y = j * gap * 0.86 + (r() - 0.5) * gap * 0.42;
      var dx = (x - cx) / (W / 2), dy = (y - cy) / (H / 2), e = Math.sqrt(dx * dx + dy * dy);
      if (Math.hypot(x - cx, y - cy) < gap * 1.15) continue;
      var a = Math.max(0, Math.min(1, 1.55 - e * 0.75)); if (a < 0.12) continue;
      var thing = r() < 0.1, n = { x: x, y: y, a: a, dim: r() < 0.1 ? 0.45 : 0, seed: Math.floor(r() * 1000), busy: 0, wait: 0, ph: r() * TAU };
      if (thing) { n.thing = pick(r, THINGS); n.r = (small ? 8 : 11) + r() * 6; n.color = pick(r, COLORS); n.world = pick(r, WORLDS); }
      else { n.r = (small ? 13 : 18) + r() * (small ? 6 : 9) - (n.dim ? 4 : 0); n.color = pick(r, COLORS); n.world = pick(r, WORLDS); n.eyes = pick(r, EYES); if (r() < 0.3) n.acc = pick(r, ACC); }
      nodes.push(n);
    }
    /* Each one to its nearest neighbours, Kepler to the ring around it. */
    edges = []; adj = nodes.map(function () { return []; });
    var seen = {};
    function link(p, q) { var k = p < q ? p + "," + q : q + "," + p; if (seen[k]) return; seen[k] = 1; edges.push([p, q]); adj[p].push(q); adj[q].push(p); }
    nodes.forEach(function (n, p) {
      var near = nodes.map(function (m, q) { return [Math.hypot(m.x - n.x, m.y - n.y), q]; }).filter(function (d) { return d[1] !== p; }).sort(function (u, v) { return u[0] - v[0]; });
      var k = n.kepler ? 7 : n.thing ? 1 : 2;
      for (var s = 0; s < k && s < near.length; s++) if (near[s][0] < gap * (n.kepler ? 2.6 : 1.5)) link(p, near[s][1]);
    });
    msgs = []; bubbles = [];
    if (reduced) draw(4);
  }

  /* A message's way: the shortest path from Kepler, or from a random Orbi, to another one a few links away. */
  function route(from) {
    var prev = {}, q = [from], seenN = {}; seenN[from] = 1; var order = [];
    while (q.length) { var u = q.shift(); order.push(u); adj[u].forEach(function (v) { if (!seenN[v]) { seenN[v] = 1; prev[v] = u; q.push(v); } }); }
    var far = order.filter(function (v) { var n = nodes[v]; return !n.thing && n.a > 0.55 && !n.kepler; });
    if (!far.length) return null;
    var to = far[Math.floor(Math.random() * Math.min(far.length, 60))], path = [to];
    while (path[0] !== from) path.unshift(prev[path[0]]);
    return path.length > 1 && path.length < 9 ? path : null;
  }
  function send(t) {
    var from = Math.random() < 0.55 ? 0 : Math.floor(1 + Math.random() * (nodes.length - 1));
    if (nodes[from].thing || nodes[from].a < 0.5) from = 0;
    if (msgs.length > (W < 640 ? 6 : 12)) return;
    var p = route(from); if (!p) return;
    var pts = p.map(function (i) { return nodes[i]; }), len = 0, seg = [];
    for (var i = 1; i < pts.length; i++) { var d = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); seg.push(d); len += d; }
    msgs.push({ pts: pts, seg: seg, len: len, t0: t, speed: 170 + Math.random() * 90, from: HUES[nodes[from].color] || "#7fa8ff", to: HUES[pts[pts.length - 1].color] || "#ae8cf7", done: false });
    if (pts.length) nodes[from].busy = Math.max(nodes[from].busy, t + 1.2);
  }
  function at(m, d) {
    d = Math.max(0, Math.min(m.len, d));
    for (var i = 0; i < m.seg.length; i++) { if (d <= m.seg[i]) { var k = d / (m.seg[i] || 1), a = m.pts[i], b = m.pts[i + 1]; return [a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k]; } d -= m.seg[i]; }
    var z = m.pts[m.pts.length - 1]; return [z.x, z.y];
  }
  function mixHex(a, b, k) { var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16); var r = Math.round(((x >> 16) & 255) * (1 - k) + ((y >> 16) & 255) * k), g = Math.round(((x >> 8) & 255) * (1 - k) + ((y >> 8) & 255) * k), bl = Math.round((x & 255) * (1 - k) + (y & 255) * k); return "#" + ((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1); }

  function say(t) {
    if (bubbles.length >= (W < 640 ? 2 : 4)) return;
    for (var tries = 0; tries < 20; tries++) {
      var i = Math.floor(1 + Math.random() * (nodes.length - 1)), n = nodes[i];
      if (n.thing || n.a < 0.7 || n.dim || n.x < 120 || n.x > W - 120 || n.y < 70 || n.y > H - 60) continue;
      if (bubbles.some(function (b) { return Math.abs(b.n.y - n.y) < 60 && Math.abs(b.n.x - n.x) < 260; })) continue;
      var words = SAYS[Math.floor(Math.random() * SAYS.length)];
      if (bubbles.some(function (b) { return b.words === words; })) continue;
      bubbles.push({ n: n, words: words, t0: t, life: 4.2 }); n.busy = Math.max(n.busy, t + 3);
      if (/person|go\./.test(words)) n.wait = t + 3.6;
      return;
    }
  }

  function look(n, ox, oy) {
    if (!pointer.on) return null; var dx = pointer.x - (n.x + ox), dy = pointer.y - (n.y + oy), d = Math.hypot(dx, dy);
    if (d > 190) return null; var k = Math.min(1, d / 120) * 0.55; return [(dx / (d || 1)) * k, (dy / (d || 1)) * k];
  }

  function drawThing(n, x, y, t) {
    var r = n.r, k = n.thing;
    if (k === "planet") { OE.drawAgent(c, x - r, y - r, r * 2, { color: n.color, world: n.world, withEyes: false, pose: {} }); return; }
    if (k === "star") {
      var tw = 0.6 + 0.4 * Math.sin(t * 2.1 + n.ph), g = c.createRadialGradient(x, y, 0, x, y, r * 2.2);
      g.addColorStop(0, "rgba(255,248,230," + (0.55 * tw).toFixed(3) + ")"); g.addColorStop(1, "rgba(255,248,230,0)"); c.fillStyle = g; circ(x, y, r * 2.2); c.fill();
      c.fillStyle = "rgba(255,250,240," + (0.65 + 0.35 * tw).toFixed(3) + ")"; c.beginPath();
      var s = r * (0.8 + 0.25 * tw); c.moveTo(x, y - s); c.quadraticCurveTo(x, y, x + s, y); c.quadraticCurveTo(x, y, x, y + s); c.quadraticCurveTo(x, y, x - s, y); c.quadraticCurveTo(x, y, x, y - s); c.fill(); return;
    }
    c.save(); c.translate(x, y);
    if (k === "satellite") {
      c.rotate(Math.sin(t * 0.4 + n.ph) * 0.5);
      c.fillStyle = "#2f6bff"; c.strokeStyle = "rgba(170,200,255,.8)"; c.lineWidth = 0.8;
      c.fillRect(-r * 1.55, -r * 0.32, r * 0.95, r * 0.64); c.strokeRect(-r * 1.55, -r * 0.32, r * 0.95, r * 0.64);
      c.fillRect(r * 0.6, -r * 0.32, r * 0.95, r * 0.64); c.strokeRect(r * 0.6, -r * 0.32, r * 0.95, r * 0.64);
      var g2 = c.createLinearGradient(0, -r * 0.5, 0, r * 0.5); g2.addColorStop(0, "#f4f2ed"); g2.addColorStop(1, "#8d8a83"); c.fillStyle = g2;
      c.beginPath(); c.roundRect ? c.roundRect(-r * 0.55, -r * 0.5, r * 1.1, r, r * 0.25) : c.rect(-r * 0.55, -r * 0.5, r * 1.1, r); c.fill();
      c.fillStyle = (t * 1.3 + n.ph) % 2 < 0.3 ? "#e5322d" : "#5a1512"; circ(0, -r * 0.72, r * 0.14); c.fill();
    } else if (k === "comet") {
      var ang = Math.atan2(n.y - H / 2, n.x - W / 2); c.rotate(ang);
      var tl = c.createLinearGradient(0, 0, r * 4.2, 0); tl.addColorStop(0, "rgba(160,200,255,.7)"); tl.addColorStop(1, "rgba(160,200,255,0)");
      c.fillStyle = tl; c.beginPath(); c.moveTo(0, -r * 0.55); c.lineTo(r * 4.2, 0); c.lineTo(0, r * 0.55); c.closePath(); c.fill();
      var hg = c.createRadialGradient(-r * 0.15, -r * 0.15, 0, 0, 0, r * 0.7); hg.addColorStop(0, "#ffffff"); hg.addColorStop(1, "#8fb4ff"); c.fillStyle = hg; circ(0, 0, r * 0.6); c.fill();
    } else if (k === "asteroid") {
      c.rotate(t * 0.25 + n.ph); var ag = c.createLinearGradient(-r, -r, r, r); ag.addColorStop(0, "#9a958c"); ag.addColorStop(1, "#3c3a36"); c.fillStyle = ag; c.beginPath();
      for (var q = 0; q < 9; q++) { var a2 = (q / 9) * TAU, rr = r * (0.72 + 0.28 * Math.sin(q * 2.7 + n.seed)); q ? c.lineTo(Math.cos(a2) * rr, Math.sin(a2) * rr) : c.moveTo(Math.cos(a2) * rr, Math.sin(a2) * rr); }
      c.closePath(); c.fill(); c.fillStyle = "rgba(0,0,0,.28)"; circ(r * 0.2, -r * 0.1, r * 0.2); c.fill(); circ(-r * 0.3, r * 0.25, r * 0.13); c.fill();
    } else {
      /* A station: a wheel turning around its hub. */
      c.rotate(t * 0.3 + n.ph); c.strokeStyle = "rgba(230,228,220,.85)"; c.lineWidth = Math.max(1.2, r * 0.22);
      circ(0, 0, r * 0.95); c.stroke(); c.lineWidth = 1;
      for (var s2 = 0; s2 < 4; s2++) { var a3 = (s2 / 4) * TAU; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a3) * r * 0.95, Math.sin(a3) * r * 0.95); c.stroke(); }
      c.fillStyle = "#4cd0c0"; circ(0, 0, r * 0.3); c.fill();
    }
    c.restore();
  }

  function drawOrbi(n, x, y, t) {
    var busy = n.busy > t, wait = n.wait > t, pose;
    if (busy && !wait) pose = { writing: true, turn: [Math.sin(t * 1.3 + n.seed) * 0.15, 0.1] };
    else { pose = OE.idlePose(reduced ? 0 : t, n.seed % 97, { every: 14 }); var lk = look(n, 0, 0); if (lk) { pose.turn = lk; pose.expression = undefined; } }
    var s = n.r * 2, bob = reduced ? 0 : Math.sin(t * 1.25 + n.ph) * s * 0.03;
    var sat = wait ? { angle: 0.35, color: OE.SATELLITE_COLORS.waiting, ping: (t * 0.8) % 1 } : { angle: n.seed + t * (busy ? 2.4 : 0.7), color: OE.SATELLITE_COLORS.idle, trail: busy ? 1.2 : 0 };
    if (busy || wait) { var g = c.createRadialGradient(x, y, n.r * 0.6, x, y, n.r * 2.1); g.addColorStop(0, al(wait ? "#e5322d" : HUES[n.color], 0.32)); g.addColorStop(1, al(wait ? "#e5322d" : HUES[n.color], 0)); c.fillStyle = g; circ(x, y, n.r * 2.1); c.fill(); }
    OE.drawAgent(c, x - n.r, y - n.r - bob, s, { color: n.color, world: n.world, eyes: n.eyes, pose: pose, satellite: n.acc ? undefined : sat, spin: reduced ? 0 : Math.sin(t * 0.35 + n.ph) * 0.04,
      after: n.acc && OE.drawAccessory ? function (cx, ss, fr) { OE.drawAccessory(cx, ss, n.acc, fr, t, busy); } : undefined });
    if (busy && !wait && n.r > 14) { /* typing dots */
      for (var d = 0; d < 3; d++) { var on = Math.floor(t * 4) % 3 === d; c.fillStyle = on ? "rgba(244,242,237,.95)" : "rgba(244,242,237,.4)"; circ(x - n.r * 1.25 - 12 + d * 5, y - n.r * 0.95, 1.5); c.fill(); }
    }
  }

  function drawKepler(n, x, y, t) {
    var R = n.r, g = c.createRadialGradient(x, y, R * 0.5, x, y, R * 3.4);
    g.addColorStop(0, "rgba(76,208,192,.42)"); g.addColorStop(0.5, "rgba(47,107,255,.14)"); g.addColorStop(1, "rgba(47,107,255,0)"); c.fillStyle = g; circ(x, y, R * 3.4); c.fill();
    c.save(); c.translate(x, y); c.rotate(reduced ? 0 : t * 0.12); c.setLineDash([2, 7]); c.strokeStyle = "rgba(160,230,220,.35)"; c.lineWidth = 1; circ(0, 0, R * 1.75); c.stroke();
    c.rotate(reduced ? 0 : -t * 0.3); c.setLineDash([]); c.strokeStyle = "rgba(255,255,255,.08)"; circ(0, 0, R * 2.35); c.stroke();
    for (var i = 0; i < 3; i++) { var a = (i / 3) * TAU + (reduced ? 0 : t * 0.5); c.fillStyle = i ? "rgba(255,255,255,.7)" : "#e5322d"; circ(Math.cos(a) * R * 1.75, Math.sin(a) * R * 1.75, i ? 1.6 : 2.4); c.fill(); }
    c.restore();
    var pose = OE.idlePose(reduced ? 0 : t, 7, { active: true, every: 12 }), lk = look(n, 0, 0); if (lk) { pose.turn = lk; pose.expression = undefined; }
    var bob = reduced ? 0 : Math.sin(t * 1.1) * R * 0.05;
    OE.drawAgent(c, x - R, y - R - bob, R * 2, { color: "teal", eyes: "happy", pose: pose, spin: reduced ? 0 : Math.sin(t * 0.35) * 0.03,
      after: OE.drawAccessory ? function (cx, ss, fr) { OE.drawAccessory(cx, ss, "armilla", fr, t, true); } : undefined });
    var label = "Kepler", fs = W < 640 ? 12 : 13.5; c.font = "600 " + fs + "px Geist, system-ui, sans-serif"; var w = c.measureText(label).width + 22, ly = y + R * 1.55;
    c.fillStyle = "rgba(10,11,15,.86)"; c.strokeStyle = "rgba(76,208,192,.5)"; c.lineWidth = 1; c.beginPath(); c.roundRect ? c.roundRect(x - w / 2, ly, w, fs + 12, (fs + 12) / 2) : c.rect(x - w / 2, ly, w, fs + 12); c.fill(); c.stroke();
    c.fillStyle = "#eafffb"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(label, x, ly + (fs + 12) / 2 + 0.5); c.textAlign = "left";
  }

  function drawBubble(b, t, ox, oy) {
    var k = (t - b.t0) / b.life, a = k < 0.12 ? k / 0.12 : k > 0.85 ? (1 - k) / 0.15 : 1; if (a <= 0) return;
    var n = b.n, fs = W < 640 ? 13 : 15; c.font = "500 " + fs + "px Geist, system-ui, sans-serif";
    var w = c.measureText(b.words).width + 26, h = fs + 18, x = Math.max(10, Math.min(W - w - 10, n.x + ox - w / 2)), y = n.y + oy - n.r - h - 14 - (1 - a) * 6;
    c.globalAlpha = a;
    var g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "rgba(36,38,50,.96)"); g.addColorStop(1, "rgba(14,15,20,.96)"); c.fillStyle = g;
    c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, 12) : c.rect(x, y, w, h); c.fill();
    c.strokeStyle = /person|go\./.test(b.words) ? "rgba(229,50,45,.7)" : "rgba(255,255,255,.16)"; c.lineWidth = 1; c.stroke();
    var tx = Math.max(x + 14, Math.min(x + w - 14, n.x + ox)); c.fillStyle = "rgba(20,21,28,.96)"; c.beginPath(); c.moveTo(tx - 6, y + h - 0.5); c.lineTo(tx, y + h + 6); c.lineTo(tx + 6, y + h - 0.5); c.fill();
    c.fillStyle = "#f4f2ed"; c.textBaseline = "middle"; c.fillText(b.words, x + 13, y + h / 2 + 0.5);
    c.globalAlpha = 1;
  }

  function draw(t) {
    c.setTransform(DPR, 0, 0, DPR, 0, 0); c.clearRect(0, 0, W, H);
    var ox = 0, oy = 0;
    if (pointer.on && !reduced) { ox = -((pointer.x / W) - 0.5) * 14; oy = -((pointer.y / H) - 0.5) * 10; }
    var i, n, x, y;
    /* links */
    c.lineCap = "round"; c.setLineDash([0.5, 6]); c.lineWidth = 1.9;
    for (i = 0; i < edges.length; i++) {
      var p = nodes[edges[i][0]], q = nodes[edges[i][1]], a = Math.min(p.a, q.a) * (p.dim || q.dim ? 0.6 : 1);
      c.strokeStyle = "rgba(205,215,255," + (0.34 * a).toFixed(3) + ")"; c.beginPath(); c.moveTo(p.x + ox, p.y + oy); c.lineTo(q.x + ox, q.y + oy); c.stroke();
    }
    c.setLineDash([]);
    /* work on its way: a dotted trail from the sender's colour to the receiver's */
    for (i = msgs.length - 1; i >= 0; i--) {
      var m = msgs[i], head = (t - m.t0) * m.speed, tail = head - Math.min(230, m.len * 0.8);
      if (tail > m.len) { msgs.splice(i, 1); continue; }
      if (!m.done && head >= m.len) { m.done = true; var z = m.pts[m.pts.length - 1]; z.busy = Math.max(z.busy, t + 2.6); if (Math.random() < 0.18) z.wait = t + 4; }
      for (var d = Math.max(0, tail); d < Math.min(head, m.len); d += 7) {
        var pt = at(m, d), f = (d - tail) / (head - tail || 1), col = mixHex(m.from, m.to, d / m.len);
        c.fillStyle = al(col, 0.25 + 0.75 * f); circ(pt[0] + ox, pt[1] + oy, 1.3 + 1.7 * f); c.fill();
      }
      if (head < m.len) { var hp = at(m, head), hg = c.createRadialGradient(hp[0] + ox, hp[1] + oy, 0, hp[0] + ox, hp[1] + oy, 9); hg.addColorStop(0, al(mixHex(m.from, m.to, head / m.len), 0.9)); hg.addColorStop(1, al(m.to, 0)); c.fillStyle = hg; circ(hp[0] + ox, hp[1] + oy, 9); c.fill(); }
    }
    /* the crew, the far ones first */
    for (i = 1; i < nodes.length; i++) {
      n = nodes[i]; if (!n.dim) continue; c.globalAlpha = n.a * 0.5; x = n.x + ox * 0.6; y = n.y + oy * 0.6;
      if (n.thing) drawThing(n, x, y, t); else drawOrbi(n, x, y, t);
    }
    for (i = 1; i < nodes.length; i++) {
      n = nodes[i]; if (n.dim) continue; c.globalAlpha = n.a; x = n.x + ox; y = n.y + oy;
      if (n.thing) drawThing(n, x, y, t); else drawOrbi(n, x, y, t);
    }
    c.globalAlpha = 1; drawKepler(nodes[0], nodes[0].x + ox, nodes[0].y + oy, t);
    for (i = bubbles.length - 1; i >= 0; i--) { if (t - bubbles[i].t0 > bubbles[i].life) { bubbles.splice(i, 1); continue; } drawBubble(bubbles[i], t, ox, oy); }
  }

  function loop(ms) {
    var t = ms / 1000;
    if (vis && W) {
      if (t > nextMsg) { send(t); nextMsg = t + 0.15 + Math.random() * 0.3; }
      if (t > nextSay) { say(t); nextSay = t + 0.5 + Math.random() * 0.8; }
      draw(t);
    }
    last = t; requestAnimationFrame(loop);
  }

  cv.addEventListener("pointermove", function (e) { var b = cv.getBoundingClientRect(); pointer.x = e.clientX - b.left; pointer.y = e.clientY - b.top; pointer.on = true; }, { passive: true });
  cv.addEventListener("pointerleave", function () { pointer.on = false; });
  if (window.ResizeObserver) new ResizeObserver(function () { var b = cv.getBoundingClientRect(); if (Math.abs(b.width - W) > 1 || Math.abs(b.height - H) > 1) layout(); }).observe(cv);
  layout();
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }, { rootMargin: "60px" }).observe(cv); else vis = true;
  if (reduced) { draw(4); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { draw(4); }); }
  else requestAnimationFrame(loop);
})();
