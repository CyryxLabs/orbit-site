/* Orbit's home page (© 2026 Cyryx Labs LLC): the scenes' layouts, the bar, the theme, the motion switch, and the small
   live parts of each band. Nothing here hides content: without this script every word and link is still there. */
(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.add("js");
  var $ = function (id) { return document.getElementById(id); };
  var all = function (sel, r) { return Array.prototype.slice.call((r || document).querySelectorAll(sel)); };
  var rq = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  function still() { return rq.matches || root.classList.contains("still"); }

  /* ---------- geometry helpers for the scenes ---------- */
  /* A circle through A and B bowing away by k (radius = k × |AB|), centre on the far side: a planet's horizon. */
  function limb(ax, ay, bx, by, k) {
    var mx = (ax + bx) / 2, my = (ay + by) / 2, dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, R = L * k, D = Math.sqrt(R * R - L * L / 4);
    return { x: mx + nx * D, y: my + ny * D, r: R };
  }
  /* The red orbit: a curve from a, through b, to c. */
  function arc3(ax, ay, bx, by, cx, cy) { return { a: [ax, ay], b: [bx, by], c: [cx, cy] }; }

  /* The hero: Kepler to the right of the words, four smaller Orbis on the glossy floor before it. On a narrow screen
     the scene sits above the words, and Kepler's ring always fits inside the window. */
  function heroLayout(w, h) {
    var wide = w >= 900, K, s, fl, kx, ky;
    if (wide) {
      K = Math.min(h * 0.215, w * 0.13); fl = h * 0.87; kx = Math.min(w * 0.73, w - K * 1.75); ky = fl - K * 1.62; s = K * 0.37;
      return {
        floor: fl, horizon: limb(w * 0.18, fl, w * 1.04, h * 0.08, 1.75),
        red: arc3(w * 0.3, fl - h * 0.03, kx - K * 0.2, ky - K * 0.45, w * 1.03, h * 0.12),
        orbis: [
          { x: kx, y: ky, r: K, z: 0, tilt: -0.12, wake: 0.45 },
          { x: kx - K * 1.36, y: fl - s * 1.08, r: s, z: 1, tilt: -0.16, wake: 1.25, lookAt: 0 },
          { x: kx - K * 0.42, y: fl - s * 0.82, r: s * 1.07, z: 3, tilt: 0.12, wake: 1.5, lookAt: 0 },
          { x: kx + K * 0.5, y: fl - s * 1.14, r: s, z: 2, tilt: -0.1, wake: 1.75, lookAt: 0 },
          { x: kx + K * 1.2, y: fl - s * 0.84, r: s * 0.95, z: 4, tilt: 0.15, wake: 2.0, lookAt: 0 }
        ]
      };
    }
    var top = Math.min(w * 1.18, 560); /* the scene's height above the words */
    K = Math.min(w * 0.24, top * 0.24); fl = top * 0.86; kx = w * 0.56; ky = fl - K * 1.75; s = Math.min(K * 0.4, w * 0.085);
    return {
      floor: fl, horizon: limb(-w * 0.1, fl, w * 1.1, top * 0.06, 1.6),
      red: arc3(-w * 0.02, fl - top * 0.08, kx - K * 0.2, ky - K * 0.05, w * 1.02, top * 0.16),
      orbis: [
        { x: kx, y: ky, r: K, z: 0, tilt: -0.12, wake: 0.4 },
        { x: w * 0.15, y: fl - s * 1.05, r: s, z: 1, tilt: -0.16, wake: 1.1, lookAt: 0 },
        { x: w * 0.38, y: fl - s * 0.85, r: s * 1.06, z: 3, tilt: 0.12, wake: 1.3, lookAt: 0 },
        { x: w * 0.63, y: fl - s * 1.1, r: s, z: 2, tilt: -0.1, wake: 1.5, lookAt: 0 },
        { x: w * 0.85, y: fl - s * 0.85, r: s * 0.95, z: 4, tilt: 0.15, wake: 1.7, lookAt: 0 }
      ]
    };
  }

  /* The crew lineup: seven in a gentle arc on the floor, the picked one forward. */
  var picked = 0;
  function crewLayout(w, h) {
    if (w < 700) {
      /* a phone: four above, three on the floor, each big enough to read its face */
      var rr = Math.min(w * 0.095, h * 0.11), flp = h * 0.84, o2 = [], top4 = [0, 1, 2, 3], gx = w / 4.4;
      for (var a = 0; a < 7; a++) {
        var up = a < 4, col = up ? a : a - 4, x2 = up ? gx * (col + 0.7) : gx * (col + 1.2);
        o2.push({ x: x2, y: up ? h * 0.36 + (col % 2) * rr * 0.3 : flp - rr * 1.1, r: rr * (a === 0 ? 1.12 : 1), z: up ? a : 4 + col, tilt: a % 2 ? 0.14 : -0.14, wake: 0.2 + a * 0.12 });
      }
      return { floor: flp, orbis: o2 };
    }
    var n = 7, gap = w / (n + 0.4), r = Math.min(gap * 0.4, h * 0.26), fl = h * 0.8, out = [];
    for (var i = 0; i < n; i++) {
      var x = gap * (i + 0.7), lift = Math.sin((i / (n - 1)) * Math.PI) * h * 0.06;
      out.push({ x: x, y: fl - r * 1.15 - lift, r: r * (i === 0 ? 1.12 : 1), z: i === 3 ? 7 : i, tilt: (i % 2 ? 0.14 : -0.14), wake: 0.2 + i * 0.12 });
    }
    return { floor: fl, orbis: out };
  }

  /* The closing scene: the horizon from above, the five of the hero along it. */
  function finalLayout(w, h) {
    var fl = h * 0.9, wide = w >= 700, s = wide ? Math.min(h * 0.075, w * 0.04) : w * 0.075, K = s * 1.9;
    var cx = w / 2;
    return {
      floor: fl, horizon: limb(-w * 0.05, fl, w * 1.05, fl, 3.2),
      red: arc3(-w * 0.02, fl - h * 0.02, w * 0.5, fl - h * 0.25, w * 1.02, fl - h * 0.02),
      orbis: [
        { x: cx, y: fl - K * 1.12, r: K, z: 0, tilt: -0.1, wake: 0.3 },
        { x: cx - K * 3.2, y: fl - s * 1.05, r: s, z: 1, tilt: -0.15, wake: 0.6, lookAt: 0 },
        { x: cx - K * 1.75, y: fl - s * 0.9, r: s, z: 2, tilt: 0.12, wake: 0.75, lookAt: 0 },
        { x: cx + K * 1.75, y: fl - s * 0.9, r: s, z: 3, tilt: -0.1, wake: 0.9, lookAt: 0 },
        { x: cx + K * 3.2, y: fl - s * 1.05, r: s, z: 4, tilt: 0.15, wake: 1.05, lookAt: 0 }
      ]
    };
  }
  window.OrbitLayouts = { hero: heroLayout, crew: crewLayout, final: finalLayout };

  var scenes = [];
  if (window.Orbis && !/[?&]still\b/.test(location.search)) {
    var hero = $("hero-live"), crew = $("crew-live"), fin = $("final-live");
    if (hero) { var hs = Orbis.mount(hero, { cast: ["kepler", "argo", "vega", "nova", "cosmo"], layout: heroLayout, maxDpr: 1.5 }); if (hs) scenes.push(hs); }
    if (crew) {
      var cs = Orbis.mount(crew, { cast: ["kepler", "argo", "vega", "lyra", "orion", "nova", "cosmo"], layout: crewLayout, maxDpr: 1.5 });
      if (cs) { scenes.push(cs); cs.focus = 0; window.__crew = cs; }
    }
    if (fin) { var fs = Orbis.mount(fin, { cast: ["kepler", "argo", "vega", "nova", "cosmo"], layout: finalLayout, maxDpr: 1.25 }); if (fs) scenes.push(fs); }
    window.__scenes = scenes;
    /* Their eyes follow the pointer a little, never their bodies. */
    var heroEl = document.querySelector(".hero");
    if (heroEl && scenes[0] && matchMedia("(pointer: fine)").matches) {
      heroEl.addEventListener("pointermove", function (e) { var r = hero.getBoundingClientRect(); scenes[0].pointer = [e.clientX - r.left, e.clientY - r.top]; });
      heroEl.addEventListener("pointerleave", function () { scenes[0].pointer = null; });
    }
  }

  /* ---------- the motion switch ---------- */
  var mBtn = $("motion");
  function syncMotion() {
    var on = root.classList.contains("still");
    if (mBtn) { mBtn.setAttribute("aria-pressed", on ? "true" : "false"); mBtn.querySelector(".motion__t").textContent = on ? "Play motion" : "Pause motion"; }
    scenes.forEach(function (s) { if (on) { s.stop(); s.draw(performance.now()); } else s.start(); });
  }
  if (mBtn) {
    if (rq.matches) mBtn.hidden = true;
    mBtn.addEventListener("click", function () {
      root.classList.toggle("still");
      try { localStorage.setItem("orbit-still", root.classList.contains("still") ? "1" : "0"); } catch (e) {}
      syncMotion();
    });
    syncMotion();
  }

  /* ---------- theme ---------- */
  var tBtn = $("theme");
  function isLight() { var t = root.getAttribute("data-theme"); return t === "light" || (t === "auto" && matchMedia("(prefers-color-scheme: light)").matches); }
  function syncTheme() { if (tBtn) tBtn.setAttribute("aria-label", isLight() ? "Switch to the dark theme" : "Switch to the light theme"); }
  if (tBtn) {
    tBtn.addEventListener("click", function () {
      var next = isLight() ? "dark" : "light"; root.setAttribute("data-theme", next);
      try { localStorage.setItem("orbit-theme", next); } catch (e) {}
      syncTheme();
    });
    syncTheme();
  }

  /* ---------- the bar ---------- */
  var nav = $("nav"), burger = $("nav-burger"), links = $("nav-links");
  addEventListener("scroll", function () { nav.classList.toggle("is-scrolled", scrollY > 30); }, { passive: true });
  if (burger) {
    burger.addEventListener("click", function () { var o = !links.classList.contains("is-open"); links.classList.toggle("is-open", o); burger.setAttribute("aria-expanded", o ? "true" : "false"); });
    all("a", links).forEach(function (a) { a.addEventListener("click", function () { links.classList.remove("is-open"); burger.setAttribute("aria-expanded", "false"); }); });
    addEventListener("keydown", function (e) { if (e.key === "Escape" && links.classList.contains("is-open")) { links.classList.remove("is-open"); burger.setAttribute("aria-expanded", "false"); burger.focus(); } });
  }

  /* ---------- reveal on scroll, and what starts when a block comes into view ---------- */
  var rv = all("[data-rv]");
  if ("IntersectionObserver" in window && !rq.matches) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    rv.forEach(function (el, i) {
      var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.setProperty("--dl", Math.min(sib, 6) * 0.07 + "s"); io.observe(el);
    });
    /* A jump down the page never leaves a blank screen: whatever is on screen or above shows at once. */
    addEventListener("hashchange", function () { setTimeout(function () { rv.forEach(function (el) { if (el.getBoundingClientRect().top < innerHeight) el.classList.add("is-in"); }); }, 60); });
  } else rv.forEach(function (el) { el.classList.add("is-in"); });
  var steps = document.querySelector(".steps");
  if (steps && "IntersectionObserver" in window) new IntersectionObserver(function (en, o) { if (en[0].isIntersecting) { steps.classList.add("is-in"); o.disconnect(); } }, { threshold: 0.3 }).observe(steps); else if (steps) steps.classList.add("is-in");

  /* ---------- the workspace: chips light in turn, the window shows Overview then Crew, tilts flat as it arrives ---------- */
  var chips = all(".chips li"), ci = 0;
  var shots = all(".shot"), tabs = all(".win__tabs button"), si = 0, picked2 = false;
  function showShot(i) { si = i; shots.forEach(function (s, k) { s.classList.toggle("is-on", k === i); }); tabs.forEach(function (t, k) { t.setAttribute("aria-selected", k === i ? "true" : "false"); }); }
  tabs.forEach(function (t, k) { t.addEventListener("click", function () { picked2 = true; showShot(k); }); });
  setInterval(function () {
    if (still() || document.hidden) return;
    if (chips.length) { chips.forEach(function (c, k) { c.classList.toggle("is-on", k === ci); }); ci = (ci + 1) % chips.length; }
  }, 1600);
  setInterval(function () { if (!still() && !document.hidden && !picked2 && shots.length) showShot((si + 1) % shots.length); }, 6000);
  var win = $("win");
  if (win) {
    var tick = function () {
      var r = win.getBoundingClientRect(), k = Math.max(0, Math.min(1, (innerHeight - r.top) / (innerHeight * 0.8)));
      win.style.setProperty("--tilt", (still() ? 0 : (1 - k) * 12) + "deg"); win.style.setProperty("--sc", (still() ? 1 : 0.94 + 0.06 * k).toFixed(3));
    };
    addEventListener("scroll", tick, { passive: true }); tick();
  }

  /* ---------- Kepler types its answer whenever its card is seen ---------- */
  var kt = document.querySelector(".bub--k .type");
  if (kt && "IntersectionObserver" in window) {
    var playK = function () { if (still()) { kt.style.setProperty("--p", "100%"); return; } var t0 = performance.now(); kt.style.setProperty("--p", "0%"); (function st(now) { var p = Math.min(1, (now - t0) / 3200); kt.style.setProperty("--p", (p * 100).toFixed(1) + "%"); if (p < 1) requestAnimationFrame(st); })(t0); };
    new IntersectionObserver(function (en) { if (en[0].isIntersecting) playK(); }, { threshold: 0.6 }).observe(kt);
  }

  /* ---------- the crew: pick one to say hello ---------- */
  var SAY = [
    ["Kepler · your navigator.", "Knows the workspace and tells you where things stand."],
    ["Argo · engineering.", "Fixes what breaks and opens the pull request."],
    ["Vega · finance.", "Closes the month and flags what does not add up."],
    ["Lyra · marketing.", "Researches, writes and publishes on schedule."],
    ["Orion · product.", "Plans the sprint and keeps the board honest."],
    ["Nova · support.", "Answers customers in their own language."],
    ["Cosmo · operations.", "Files documents and chases what is late."]
  ];
  var pick = $("crew-pick"), say = $("crew-say");
  if (pick) {
    var btns = all("button", pick);
    var choose = function (i, focus) {
      picked = i;
      btns.forEach(function (b, k) { b.setAttribute("aria-checked", k === i ? "true" : "false"); b.tabIndex = k === i ? 0 : -1; });
      if (focus) btns[i].focus();
      say.innerHTML = "<b>" + SAY[i][0] + "</b> " + SAY[i][1];
      if (window.__crew) { window.__crew.focus = i; if (!window.__crew.running) window.__crew.draw(performance.now()); }
    };
    btns.forEach(function (b, k) {
      b.addEventListener("click", function () { choose(k); });
      b.addEventListener("keydown", function (e) {
        var d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
        if (d) { e.preventDefault(); choose((k + d + btns.length) % btns.length, true); }
      });
    });
    choose(0);
  }

  /* ---------- plans: monthly or yearly; the figures roll ---------- */
  var bill = document.querySelector(".bill");
  if (bill) {
    var opts = all("button", bill), knob = bill.querySelector(".bill__knob");
    var place = function () { var on = bill.querySelector('[aria-pressed="true"]'); if (on && knob) { knob.style.setProperty("--w", on.offsetWidth + "px"); knob.style.setProperty("--x", on.offsetLeft - 5 + "px"); } };
    var setBill = function (yearly) {
      opts.forEach(function (b) { b.setAttribute("aria-pressed", (b.getAttribute("data-bill") === "y") === yearly ? "true" : "false"); });
      bill.setAttribute("data-on", yearly ? "y" : "m"); place();
      all("[data-m]").forEach(function (el) {
        var to = +el.getAttribute(yearly ? "data-y" : "data-m"), from = +el.textContent || to, t0 = performance.now();
        if (still() || from === to) { el.textContent = to; return; }
        (function step(now) { var k = Math.min(1, (now - t0) / 420), q = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(from + (to - from) * q); if (k < 1) requestAnimationFrame(step); })(t0);
      });
      all("[data-when]").forEach(function (el) { el.hidden = el.getAttribute("data-when") !== (yearly ? "y" : "m"); });
    };
    opts.forEach(function (b) { b.addEventListener("click", function () { setBill(b.getAttribute("data-bill") === "y"); }); });
    addEventListener("resize", place); if (document.fonts && document.fonts.ready) document.fonts.ready.then(place); place();
  }

  /* ---------- compare: each card opens the difference ---------- */
  (function () {
    var D = [
      ["a chatbot in a side panel", [["Who it works for", "The whole team, in shared channels", "One person, one chat at a time"], ["What it is", "A member with a role, an owner and a budget", "An assistant with no seat on the team"], ["Doing the work", "Runs code, browses and ships on a computer of its own", "Mostly answers and drafts"], ["Risky steps", "Waits for a person's approval in the chat", "Up to you to catch"]]],
      ["a coding agent in a terminal", [["Where it lives", "In the channels where the team already talks", "On one developer's machine"], ["Who sees the work", "Everyone, with every step on record", "Whoever started it"], ["Beyond code", "Support, finance, research and ops agents too", "Code"], ["Models", "Claude, ChatGPT, Gemini and more, chosen per agent", "Often one vendor's"]]],
      ["workflow automation tools", [["Setting it up", "Describe the job in words; the agent plans it", "Draw every step and branch by hand"], ["When things change", "The agent adapts and tells you what it did", "The flow breaks until someone fixes it"], ["Judgment", "Reads, decides and asks when unsure", "Follows the rules it was given"], ["Recurring work", "Routines on a schedule, a webhook or an event", "Triggers and schedules"]]],
      ["a general AI assistant app", [["Memory", "Learns the company's context, shared by the team", "Remembers one person's chats"], ["Your apps", "Connected once; each agent gets only the scopes it needs", "Each person connects their own"], ["Cost", "A budget per agent, spend per workspace", "A seat per person"], ["Accountability", "Every agent answers to a named person", "No one in particular"]]],
      ["hiring a contractor", [["Getting started", "Today, in minutes", "Weeks of searching and onboarding"], ["Hours", "Around the clock, on routines", "Office hours"], ["Cost", "A model budget you set and can see", "Hourly or monthly fees"], ["What still needs you", "Approvals and judgment calls", "Briefs, reviews and follow-ups"]]],
      ["building your own agent stack", [["Time to a first agent", "Minutes", "Weeks of engineering"], ["Keys and security", "Encrypted per workspace, never sent to a browser", "Yours to build and audit"], ["Approvals, audit, budgets", "Built in", "Yours to build"], ["Upkeep", "We keep it running", "Your team keeps it running"]]],
      ["an AI browser agent", [["Where it runs", "Its own browser on its own computer, while you work", "Often your browser, while you watch"], ["Signed-in services", "Logins from the team's Vault, used without showing the password", "Your own session, with your access"], ["Posting and buying", "Asks first and shows the exact words", "Depends on the tool"], ["Beyond the web", "Code, files, desktop apps and the team's chat", "The web"]]],
      ["one AI tool per job", [["How many", "One crew for every area", "One tool, one login and one bill per job"], ["Working together", "Agents hand off work and review each other", "Tools that don't talk to each other"], ["Where results land", "In the team's channels and files", "In each tool's own dashboard"], ["Control", "One place for approvals, audit and budgets", "Separate settings everywhere"]]]
    ];
    var dlg = $("cmpd"); if (!dlg || !dlg.showModal) return;
    var h = $("cmpd-h"), grid = dlg.querySelector(".cmpd__grid");
    function esc(x) { return String(x).replace(/[&<>"]/g, function (ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]; }); }
    all(".cmp__card").forEach(function (b) {
      b.addEventListener("click", function () {
        var d = D[+b.getAttribute("data-cmp")]; if (!d) return;
        h.textContent = "Orbit vs " + d[0];
        var html = '<div class="h" role="columnheader"></div><div class="h" role="columnheader">Orbit</div><div class="h" role="columnheader">' + esc(d[0].charAt(0).toUpperCase() + d[0].slice(1)) + "</div>";
        d[1].forEach(function (r) { html += '<div class="k" role="rowheader">' + esc(r[0]) + '</div><div class="o" role="cell">' + esc(r[1]) + '</div><div class="t" role="cell">' + esc(r[2]) + "</div>"; });
        grid.innerHTML = html; dlg.showModal();
      });
    });
    dlg.addEventListener("click", function (e) { if (e.target === dlg || e.target.closest("[data-close]")) dlg.close(); });
  })();

  /* ---------- request an invite: the waiting list on Orbit Cloud (double opt-in; the email's link comes back as ?confirm=) ---------- */
  (function () {
    var APP = "https://app.orbitteam.io", TURNSTILE = "";
    var dlg = $("invite"), form = $("invite-form"), say = $("invite-say"), email = $("invite-email"), sendBtn = $("invite-send");
    if (!dlg) return;
    var captcha = null;
    function tell(text, tone) { say.textContent = text; if (tone) say.setAttribute("data-tone", tone); else say.removeAttribute("data-tone"); }
    function post(path, body) {
      var headers = { "content-type": "application/json" };
      if (captcha) headers["x-captcha-response"] = captcha;
      return fetch(APP + path, { method: "POST", mode: "cors", headers: headers, body: JSON.stringify(body) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, status: r.status, body: j }; }); });
    }
    function loadCheck() {
      if (!TURNSTILE || window.turnstile) return;
      window.orbitCheck = function () { window.turnstile.render("#invite-check", { sitekey: TURNSTILE, theme: "dark", callback: function (t) { captcha = t; } }); };
      var sc = document.createElement("script"); sc.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?onload=orbitCheck"; sc.async = true; document.head.appendChild(sc);
    }
    function openInvite(e) {
      if (e) e.preventDefault();
      var other = $("cmpd"); if (other && other.open) other.close();
      tell("", null); loadCheck();
      if (dlg.showModal) { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute("open", "");
      setTimeout(function () { email.focus(); }, 30);
    }
    all("[data-invite]").forEach(function (a) { a.addEventListener("click", openInvite); });
    $("invite-close").addEventListener("click", function () { dlg.close ? dlg.close() : dlg.removeAttribute("open"); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    if (location.hash === "#invite") openInvite();
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { tell("Type an email address, like name@company.com.", "bad"); email.focus(); return; }
      if (TURNSTILE && !captcha) { tell("One moment: we're checking you're not a bot.", null); return; }
      sendBtn.disabled = true; sendBtn.setAttribute("aria-busy", "true"); tell("Sending…", null);
      var lang = (navigator.language || "en").toLowerCase().indexOf("pt") === 0 ? "pt-BR" : "en";
      post("/api/waitlist", { email: v, locale: lang }).then(function (r) {
        if (r.ok) { tell("Almost there. We sent a link to " + v + ": open it to confirm your place on the list.", "ok"); form.reset(); }
        else if (r.status === 429) tell("Too many tries from here. Try again in a while.", "bad");
        else if (r.body && r.body.error && r.body.error.code === "invalid_email") tell("That address doesn't look right. Check it and try again.", "bad");
        else tell("We couldn't add you right now. Try again in a moment.", "bad");
      }, function () { tell("We couldn't reach Orbit. Check your connection and try again.", "bad"); })
        .then(function () { sendBtn.disabled = false; sendBtn.removeAttribute("aria-busy"); captcha = null; if (window.turnstile) window.turnstile.reset(); });
    });
    var confirmToken = new URLSearchParams(location.search).get("confirm");
    if (confirmToken) {
      history.replaceState(null, "", location.pathname + location.hash);
      openInvite();
      $("invite-title").textContent = "Confirming your place";
      tell("One moment…", null);
      post("/api/waitlist/confirm", { token: confirmToken }).then(function (r) {
        $("invite-title").textContent = r.ok ? "You're on the list" : "This link didn't work";
        tell(r.ok ? "Your place is confirmed. We'll email your invitation when your wave opens." : "It's unknown or it expired. Join the list again for a new one.", r.ok ? "ok" : "bad");
      }, function () { tell("We couldn't reach Orbit. Open the link again in a moment.", "bad"); });
    }
  })();
})();
