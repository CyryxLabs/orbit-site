/* Orbit website, v11: the 60-second walkthrough. © 2026 Cyryx Labs LLC.
   One playhead. Everything on the stage is evaluate(t): a pure function of the time, so seeking is exact and
   reversible, the page and the exported video draw the same frames, and nothing in it acts on the world
   (the data is made up and labelled so). Reduced motion: the picture steps between key moments instead of moving. */
(function (root) {
  "use strict";
  var DUR = 60000;
  var CHAPTERS = [
    { id: "brief", title: "Create a mission", from: 0, to: 14000 },
    { id: "hire", title: "Hire an agent", from: 14000, to: 28000 },
    { id: "execute", title: "Follow the work", from: 28000, to: 46000 },
    { id: "review", title: "Review the result", from: 46000, to: 60000 }
  ];
  var CUES = [
    [0, 5000, "Start with a mission: a title and a short brief."],
    [5000, 11000, "Say who it is for and what a good result looks like."],
    [11000, 14000, "The mission is created. Kepler, your navigator, takes it from here."],
    [14000, 19000, "Kepler suggests adding an agent for the job."],
    [19000, 24000, "You pick one. Every agent has its own role and its own look."],
    [24000, 28000, "Orbi 01 joins the mission."],
    [28000, 34000, "Orbi 01 researches. Each step shows under its reply."],
    [34000, 41000, "Vega takes the research and starts writing."],
    [41000, 46000, "The draft lands as a file the whole team can open."],
    [46000, 54000, "Posting in public needs your OK. You see the exact words first."],
    [54000, 58000, "You approve. Nothing left the workspace without you."],
    [58000, 60000, "Your next project starts here."]
  ];
  /* the moments reduced motion steps between */
  var KEYS = [0, 4200, 9800, 12000, 17500, 20000, 25000, 31000, 36000, 42500, 45000, 50000, 56500, 58600];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(x) { x = clamp(x, 0, 1); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function fade(t, at, d) { return Math.round(clamp((t - at) / (d || 320), 0, 1) * 20) / 20; }
  function show(t, at) { var o = fade(t, at); return o <= 0 ? ' style="opacity:0"' : o >= 1 ? "" : ' style="opacity:' + o + ";transform:translateY(" + Math.round((1 - o) * 14) + 'px)"'; }
  function typed(t, at, text, cps) { var n = Math.floor((t - at) / (1000 / (cps || 22))); return n <= 0 ? "" : text.slice(0, n); }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function chapterAt(t) { for (var i = CHAPTERS.length - 1; i >= 0; i--) if (t >= CHAPTERS[i].from) return i; return 0; }
  function cueAt(t) { for (var i = 0; i < CUES.length; i++) if (t >= CUES[i][0] && t < CUES[i][1]) return CUES[i][2]; return t >= DUR ? CUES[CUES.length - 1][2] : ""; }

  /* ---------- pictures ---------- */
  var cache = {};
  function orbi(id, state, size) {
    var k = id + state + size;
    if (!cache[k]) { var p = root.Orbi && root.Orbi.get(id); cache[k] = p ? root.Orbi.svg(p, { size: size, state: state, label: "" }) : ""; }
    return cache[k];
  }
  var I = {
    home: '<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z"/>',
    mission: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
    crew: '<circle cx="9" cy="9" r="3.5"/><circle cx="17" cy="11" r="2.5"/><path d="M3 20c.8-3.4 3.2-5 6-5s5.2 1.6 6 5M15 15.5c2.6-.3 4.6 1.2 5.5 4"/>',
    files: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>',
    auto: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3"/><circle cx="12" cy="12" r="5"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'
  };
  function ic(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + I[n] + "</svg>"; }
  var CURSOR = '<svg viewBox="0 0 24 24"><path d="M5 3l14 8-6.2 1.6L10 19z" fill="#F4F2ED" stroke="#0A0B0F" stroke-width="1.4" stroke-linejoin="round"/></svg>';

  /* ---------- the four scenes ---------- */
  function side(on) {
    var row = function (k, n, label) { return '<div class="st-nav' + (on === k ? " on" : "") + '">' + ic(n) + label + "</div>"; };
    return '<aside class="st-side"><div class="lg"><img src="' + root.__orbitAssets + 'a/mark.webp" alt=""><img src="' + root.__orbitAssets + 'a/wordmark.webp" alt="" style="height:26px"></div>' +
      row("home", "home", "Overview") + row("missions", "mission", "Missions") + row("crew", "crew", "Crew") + row("files", "files", "Files") + row("auto", "auto", "Autopilot") + "</aside>";
  }
  function top(title, crew) {
    return '<div class="st-top"><h4>' + title + '</h4><div class="crew">' + crew.map(function (c) { return orbi(c[0], c[1], 58); }).join("") + "</div></div>";
  }
  function msg(who, name, time, body, extra, at, t) {
    var face = who === "you" ? '<div class="av">You</div>' : orbi(who[0], who[1], 76);
    return '<div class="st-msg"' + show(t, at) + ">" + face + '<div><div class="hd"><b>' + name + "</b><span>" + time + '</span></div><div class="bd">' + body + "</div>" + (extra || "") + "</div></div>";
  }
  function press(t, at) { return t >= at && t < at + 260 ? " pressed" : ""; }
  function toast(t, at, text) { return t >= at ? '<div class="st-toast"' + show(t, at) + "><i></i>" + text + "</div>" : ""; }

  function sceneBrief(t) {
    var a = typed(t, 2800, "Prepare the launch brief", 16), b = typed(t, 6500, "Audience: small business teams. Deliver a concise launch plan.", 20);
    var f1 = t >= 1800 && t < 6300, f2 = t >= 6300 && t < 10300, caret = Math.floor(t / 500) % 2 === 0 ? '<span class="caret"></span>' : "";
    var done = t >= 11500;
    return side("missions") + '<main class="st-main">' + top(done ? "Prepare the launch brief" : "New mission", [["kepler", done ? "thinking" : "ready"]]) +
      '<div class="st-scene">' +
      '<div style="position:absolute;left:0;top:0;width:580px">' +
      '<p class="st-lab">Mission title</p><div class="st-field' + (f1 ? " focus" : "") + '" data-t="title">' + (a ? esc(a) : '<span class="ph">What should get done?</span>') + (f1 ? caret : "") + "</div>" +
      '<p class="st-lab" style="margin-top:42px">Brief</p><div class="st-field' + (f2 ? " focus" : "") + '" data-t="brief" style="min-height:164px;line-height:1.45">' + (b ? esc(b) : '<span class="ph">Who is it for? What does done look like?</span>') + (f2 ? caret : "") + "</div>" +
      '<div style="margin-top:40px;display:flex;gap:18px"><span class="st-btn' + press(t, 10500) + '" data-t="create">' + ic("plus") + "Create mission</span></div>" +
      "</div>" +
      '<div style="position:absolute;left:620px;top:0;right:0;border-radius:24px;background:#0F1014;box-shadow:inset 0 0 0 2px rgba(201,204,209,.1);padding:34px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:16px">' +
      orbi("kepler", done ? "thinking" : "ready", 150) + '<b style="font:500 30px/1.2 Geist,sans-serif">Kepler</b><span style="font-size:23px;color:#A7A49C;line-height:1.45">Your navigator plans the work and suggests who should do it.</span></div>' +
      toast(t, 11500, "Mission created") + "</div></main>";
  }
  function sceneHire(t) {
    var picked = t >= 19000, joined = t >= 24000;
    var cards = [["orb-01", "Orbi 01", "Research"], ["vega", "Vega", "Writing"], ["nova", "Nova", "Design"]];
    return side("crew") + '<main class="st-main">' + top("Prepare the launch brief", joined ? [["kepler", "ready"], ["orb-01", "ready"]] : [["kepler", "thinking"]]) +
      '<div class="st-scene">' +
      msg(["kepler", "thinking"], "Kepler", "now", esc(typed(t, 16000, "Let us add an agent for this mission. Research first, then a writer.", 30)) || "&nbsp;", "", 15600, t) +
      '<div class="st-pick"' + show(t, 16800) + ">" + cards.map(function (c, i) {
        var sel = i === 0 && picked;
        return '<div class="st-card' + (sel ? " sel" : "") + '" data-t="card' + i + '">' + orbi(c[0], sel ? "ready" : "unknown", 130) + "<b>" + c[1] + "</b><span>" + c[2] + "</span></div>";
      }).join("") + "</div>" +
      '<div style="margin-top:34px;display:flex;gap:18px;align-items:center"' + show(t, 19200) + '><span class="st-btn' + press(t, 22000) + '" data-t="hire">' + ic("plus") + 'Add to mission</span><span style="font:400 21px/1.3 Geist Mono,monospace;color:#8A877F">Role: research · Budget: set by you</span></div>' +
      toast(t, 24000, "Orbi 01 joined the mission") + "</div></main>";
  }
  function sceneWork(t) {
    var o1 = t < 30000 ? "ready" : t < 34000 ? "working" : "complete", v = t < 37000 ? "ready" : t < 44000 ? "writing" : "complete";
    var doc = t >= 41000, lines = [
      "<b>Who it is for.</b> Small business teams of 2 to 25 people.",
      "<b>The promise.</b> A crew of agents that works in your channels.",
      "<b>Launch week.</b> Invite list, demo, three posts, one email.",
      "<b>Risks.</b> Onboarding time; keep the first task small."
    ];
    var nLines = doc ? clamp(Math.floor((t - 41400) / 650) + 1, 0, 4) : 0;
    var feed = msg("you", "You", "09:41", "Prepare the launch brief for small business teams.", "", 28000, t) +
      msg(["orb-01", o1], "Orbi 01", "09:41", t >= 34000 ? "Research complete: 6 sources read, 4 findings kept." : "On it. Reading what small teams ask for in a launch.",
        '<div class="st-step' + (t >= 34000 ? " done" : "") + '"><i></i>' + (t >= 34000 ? "Read 6 sources · 2m 10s" : "Reading sources · " + Math.max(1, Math.min(6, Math.floor((t - 30000) / 650) + 1)) + " of 6") + "</div>", 29200, t) +
      (t >= 36600 ? msg(["vega", v], "Vega", "09:44", t >= 44000 ? "Draft ready for review." : "Writing the brief from Orbi 01's notes.",
        '<div class="st-step' + (t >= 44000 ? " done" : "") + '"><i></i>' + (t >= 44000 ? "Launch brief · 4 sections" : "Writing · section " + clamp(Math.floor((t - 37000) / 1700) + 1, 1, 4) + " of 4") + "</div>", 36600, t) : "");
    return side("missions") + '<main class="st-main">' + top("Prepare the launch brief", [["kepler", "ready"], ["orb-01", o1], ["vega", v]]) +
      '<div class="st-scene"><div style="position:absolute;left:0;top:0;width:560px">' + feed + "</div>" +
      (doc ? '<div style="position:absolute;left:590px;right:0;top:0"><div class="st-doc"' + show(t, 41000) + '><h5>Launch brief</h5><p class="meta">Document · by Vega · draft</p><div class="lines">' +
        lines.slice(0, nLines).map(function (l) { return "<p>" + l + "</p>"; }).join("") + "</div></div></div>" : "") +
      "</div></main>";
  }
  function sceneReview(t) {
    var ok = t >= 56000, kState = t < 47500 ? "ready" : ok ? (t >= 56500 ? "complete" : "needs_user") : "needs_user";
    var card = ok
      ? '<div class="st-ok"' + show(t, 56000) + ">" + ic("check").replace("<svg", '<svg style="width:30px;height:30px;fill:none;stroke:currentColor;stroke-width:2.4"') + "Approved · posted with your OK</div>"
      : '<div class="st-appr"' + show(t, 46600) + '><div class="k">' + ic("lock").replace("<svg", '<svg style="width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2"') + 'Needs your approval</div>' +
        '<h5>Kepler wants to post on X</h5><p class="where">From the team\'s connected X account · in the agent\'s browser</p>' +
        '<div class="post" data-t="post">Small teams: your launch plan is ready in one afternoon. Here is the brief we use. #launch</div>' +
        '<div class="row"><span class="st-btn' + press(t, 55000) + '" data-t="approve">' + ic("check") + 'Approve</span><span class="st-btn ghost">Not now</span></div></div>';
    return side("missions") + '<main class="st-main">' + top("Prepare the launch brief", [["kepler", kState], ["orb-01", "ready"], ["vega", "ready"]]) +
      '<div class="st-scene">' + msg(["kepler", kState], "Kepler", "09:52", "The brief is ready. I'd like to share it on X. Here are the exact words.", "", 46200, t) +
      '<div style="max-width:860px">' + card + "</div>" +
      (ok ? '<div style="margin-top:26px"' + show(t, 56300) + ">" + msg(["kepler", kState], "Kepler", "09:53", "Posted. The brief is in Files, next to the mission.", "", 56300, t) + "</div>" : "") +
      "</div></main>";
  }
  function endCard(t) {
    return '<div class="st-end"' + show(t, 58000) + '><div class="crew">' + orbi("kepler", "complete", 150) + orbi("orb-01", "ready", 150) + orbi("vega", "ready", 150) + "</div><h6>Your next project starts here.</h6><p>Orbit · The AI team workspace</p></div>";
  }

  /* where a named spot is on the 1440x810 stage (recorded at 4/3 scale: 1920x1080) (layout only, no transform) */
  function where(stage, name) {
    var el = stage.querySelector('[data-t="' + name + '"]'); if (!el) return null;
    var x = 0, y = 0, n = el;
    while (n && n !== stage) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    return { x: x + Math.min(el.offsetWidth * .5, 160), y: y + el.offsetHeight * .5 };
  }
  var PATH = [
    [0, { x: 1170, y: 675 }], [1800, "title"], [6100, "brief"], [10300, "create"], [12500, "create"],
    [14000, { x: 1125, y: 660 }], [18800, "card0"], [21800, "hire"], [26000, "hire"],
    [28000, { x: 1290, y: 735 }], [45000, { x: 1290, y: 735 }],
    [46000, { x: 1215, y: 720 }], [50500, "post"], [54800, "approve"], [57000, "approve"]
  ];
  function cursor(stage, t) {
    if (t >= 28000 && t < 46000 || t >= 58000) return null;
    var i = 0; while (i < PATH.length - 1 && PATH[i + 1][0] <= t) i++;
    var a = PATH[i], b = PATH[i + 1];
    var pa = typeof a[1] === "string" ? where(stage, a[1]) : a[1];
    if (!b || b[0] - t > 1100 || (b[0] >= 14000 && a[0] < 14000) || (b[0] >= 28000 && a[0] < 28000) || (b[0] >= 46000 && a[0] < 46000)) return pa;
    var pb = typeof b[1] === "string" ? where(stage, b[1]) : b[1];
    if (!pa || !pb) return pa || pb;
    var k = ease(1 - (b[0] - t) / 1100);
    return { x: pa.x + (pb.x - pa.x) * k, y: pa.y + (pb.y - pa.y) * k - Math.sin(k * Math.PI) * 40 };
  }
  var CLICKS = [10500, 22000, 55000];

  function evaluate(stage, t) {
    t = clamp(t, 0, DUR);
    var html = t < 14000 ? sceneBrief(t) : t < 28000 ? sceneHire(t) : t < 46000 ? sceneWork(t) : sceneReview(t);
    html = '<div class="st"><div class="st-app">' + html + "</div>" + (t >= 58000 ? endCard(t) : "") + '<p class="st-mark">SIMULATED DATA</p></div>';
    if (stage._html !== html) { stage.innerHTML = html + '<div class="st-cursor" hidden>' + CURSOR + '<span class="ring" hidden></span></div>'; stage._html = html; }
    var c = stage.querySelector(".st-cursor"), p = cursor(stage, t);
    if (p) {
      c.hidden = false; c.style.transform = "translate(" + Math.round(p.x - 6) + "px," + Math.round(p.y - 4) + "px)";
      var clicking = CLICKS.some(function (k) { return t >= k && t < k + 300; });
      c.querySelector(".ring").hidden = !clicking;
    } else c.hidden = true;
  }

  /* ---------- the player ---------- */
  function mount(el) {
    var stage = el.querySelector(".stage"), view = el.querySelector(".player__view"), range = el.querySelector(".scrub input"), fill = el.querySelector(".scrub__fill"), knob = el.querySelector(".scrub__knob");
    var timeEl = el.querySelector(".player__time"), cc = el.querySelector(".player__cc"), playBtn = el.querySelector("[data-play]"), chapters = [].slice.call(document.querySelectorAll("[data-chapter]"));
    var rm = matchMedia("(prefers-reduced-motion: reduce)");
    var t = 0, playing = false, last = 0, raf = 0, manual = false, visible = false, ended = false;
    function size() { stage.style.transform = "scale(" + view.clientWidth / 1440 + ")"; }
    if (root.ResizeObserver) new ResizeObserver(size).observe(view); else addEventListener("resize", size);
    size();
    function stepped(x) { if (!rm.matches) return x; var k = 0; for (var i = 0; i < KEYS.length; i++) if (KEYS[i] <= x) k = KEYS[i]; return k; }
    function fmt(ms) { var s = Math.floor(ms / 1000); return "0:" + (s < 10 ? "0" : "") + s; }
    function draw() {
      evaluate(stage, stepped(t));
      var f = t / DUR * 100; fill.style.width = f + "%"; knob.style.left = f + "%";
      range.value = Math.round(t); range.setAttribute("aria-valuetext", fmt(t) + " of 1:00, " + CHAPTERS[chapterAt(t)].title);
      timeEl.textContent = fmt(t) + " / 1:00";
      cc.textContent = cueAt(t);
      var ci = chapterAt(t);
      chapters.forEach(function (b, i) {
        b.setAttribute("aria-current", i === ci ? "true" : "false");
        var pr = b.querySelector(".chapter__prog"), c = CHAPTERS[i];
        if (pr) pr.style.width = clamp((t - c.from) / (c.to - c.from), 0, 1) * 100 + "%";
      });
      el.setAttribute("data-state", ended ? "ended" : playing ? "playing" : t > 0 ? "paused" : "idle");
    }
    function tick(now) {
      if (!playing) return;
      t += now - last; last = now;
      if (t >= DUR) { t = DUR; playing = false; ended = true; setPlay(); }
      draw();
      if (playing) raf = requestAnimationFrame(tick);
    }
    function setPlay() { playBtn.setAttribute("aria-label", playing ? "Pause" : "Play"); playBtn.innerHTML = playing ? '<svg viewBox="0 0 24 24"><path class="fill" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>' : '<svg viewBox="0 0 24 24"><path class="fill" d="M8 5.5v13l10.5-6.5z"/></svg>'; }
    function play() { if (ended || t >= DUR) { t = 0; ended = false; } if (playing) return; playing = true; last = performance.now(); setPlay(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); draw(); }
    function pause() { playing = false; cancelAnimationFrame(raf); setPlay(); draw(); }
    function seek(x, keep) { t = clamp(x, 0, DUR); ended = t >= DUR; if (!keep) last = performance.now(); draw(); }
    playBtn.addEventListener("click", function () { manual = playing; if (playing) pause(); else play(); });
    el.querySelector(".player__big").addEventListener("click", function () { manual = false; play(); });
    el.querySelectorAll("[data-replay]").forEach(function (b) { b.addEventListener("click", function () { t = 0; ended = false; manual = false; play(); }); });
    range.addEventListener("input", function () { seek(+range.value); });
    chapters.forEach(function (b, i) { b.addEventListener("click", function () { seek(CHAPTERS[i].from); manual = false; play(); el.querySelector(".player__view").scrollIntoView({ block: "nearest", behavior: rm.matches ? "auto" : "smooth" }); }); });
    var ccBtn = el.querySelector("[data-cc]");
    ccBtn.addEventListener("click", function () { var on = ccBtn.getAttribute("aria-pressed") !== "true"; ccBtn.setAttribute("aria-pressed", on); el.setAttribute("data-cc", on ? "on" : "off"); });
    var fsBtn = el.querySelector("[data-fs]");
    if (!el.requestFullscreen) fsBtn.hidden = true;
    fsBtn.addEventListener("click", function () { if (document.fullscreenElement) document.exitFullscreen(); else el.requestFullscreen().catch(function () {}); });
    document.addEventListener("fullscreenchange", function () { fsBtn.setAttribute("aria-label", document.fullscreenElement ? "Exit full screen" : "Full screen"); setTimeout(size, 50); });
    el.addEventListener("keydown", function (e) {
      if (e.target.closest && e.target.closest("button") && (e.key === " " || e.key === "Enter")) return;
      if (e.key === " " || e.key === "k") { e.preventDefault(); manual = playing; playing ? pause() : play(); }
      else if (e.key === "ArrowRight" && e.target !== range) seek(t + 5000);
      else if (e.key === "ArrowLeft" && e.target !== range) seek(t - 5000);
    });
    /* reduced motion: step buttons, no autoplay ever */
    document.querySelectorAll("[data-step]").forEach(function (b) {
      b.addEventListener("click", function () {
        var dir = +b.getAttribute("data-step"), cur = stepped(t), i = KEYS.indexOf(cur);
        pause(); seek(KEYS[clamp(i + dir, 0, KEYS.length - 1)]);
      });
    });
    /* offscreen or hidden tab: pause; come back: go on only if the visitor didn't pause it themselves */
    var auto = false;
    function away() { if (playing) { auto = true; pause(); } }
    function back() { if (auto && !manual && visible && !document.hidden) { auto = false; play(); } }
    if (root.IntersectionObserver) new IntersectionObserver(function (es) { visible = es[0].isIntersecting && es[0].intersectionRatio > .35; visible ? back() : away(); }, { threshold: [0, .35, .6] }).observe(view);
    document.addEventListener("visibilitychange", function () { document.hidden ? away() : back(); });
    setPlay(); draw();
    return { play: play, pause: pause, seek: seek, get time() { return t; } };
  }

  root.OrbitDemo = { DUR: DUR, CHAPTERS: CHAPTERS, CUES: CUES, KEYS: KEYS, evaluate: evaluate, mount: mount };
})(typeof self !== "undefined" ? self : this);
