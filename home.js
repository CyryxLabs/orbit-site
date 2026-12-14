/* Orbit's home page (© 2026 Cyryx Labs LLC): the bar, the theme, the motion switch, and the small
   live parts of each band. Nothing here hides content: without this script every word and link is still there. */
(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.add("js");
  var $ = function (id) { return document.getElementById(id); };
  var all = function (sel, r) { return Array.prototype.slice.call((r || document).querySelectorAll(sel)); };
  var rq = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  function still() { return rq.matches || root.classList.contains("still"); }
  var picked = 0;

  /* ---------- the motion switch ---------- */
  var mBtn = $("motion");
  function syncMotion() {
    var on = root.classList.contains("still");
    if (mBtn) { mBtn.setAttribute("aria-pressed", on ? "true" : "false"); mBtn.querySelector(".motion__t").textContent = on ? "Play motion" : "Pause motion"; }
    if (window.OrbiSprites) OrbiSprites.sync();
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
  /* ---------- films of the real app: each tilts flat as it arrives, loads when near, plays only while seen and while
     motion is on, and follows the theme (the same moment in the other light) ---------- */
  var films = all("[data-film]");
  var webm = (function () { var v = document.createElement("video"); return !!(v.canPlayType && v.canPlayType('video/webm; codecs="vp9"')); })();
  function lightNow() { var t = root.getAttribute("data-theme"); return t === "light" || ((!t || t === "auto") && matchMedia("(prefers-color-scheme: light)").matches); }
  function filmSrc(f) {
    if (f.hasAttribute("data-demo")) { var cut = innerWidth < 700 ? "tall" : "wide"; f.setAttribute("data-cut", cut); var b = "media/demo/demo-" + (lightNow() ? "light" : "dark") + "-" + cut; return { v: b + (webm ? ".webm" : ".mp4"), p: b + ".jpg" }; }
    var small = (f.clientWidth || innerWidth) * (window.devicePixelRatio || 1) < 1300; var base = "media/film10/" + f.getAttribute("data-film") + "-" + (lightNow() ? "light" : "dark") + (small ? "-s" : ""); return { v: base + (webm ? ".webm" : ".mp4"), p: base.replace(/-s$/, "") + ".jpg" }; }
  function filmLoad(f) {
    var v = f.querySelector("video"), s = filmSrc(f);
    if (v.getAttribute("poster") !== s.p) v.setAttribute("poster", s.p);
    if (!f._near || v.getAttribute("src") === s.v) return;
    var at = v.currentTime || 0; v.setAttribute("src", s.v); v.load();
    v.addEventListener("loadedmetadata", function once() { v.removeEventListener("loadedmetadata", once); try { v.currentTime = at; } catch (e) {} filmPlay(f); });
  }
  /* A film plays only while seen, and never against the person: their pause holds, and with motion off it waits for their play. */
  function filmPlay(f) {
    var v = f.querySelector("video"), go = f._seen && !document.hidden && v.getAttribute("src") && (f._play === true || (f._play !== false && !still()));
    if (go) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
    var b = f.querySelector("[data-pp]"); if (b) { var on = !!go || (f._play !== false && !still() && !f._seen); b.classList.toggle("is-paused", !on); b.setAttribute("aria-label", on ? "Pause the video" : "Play the video"); }
  }
  films.forEach(function (f) {
    var b = f.querySelector("[data-pp]"); if (!b) return;
    b.addEventListener("click", function () { var v = f.querySelector("video"); f._play = v.paused; f._near = true; filmLoad(f); filmPlay(f); });
  });
  /* The demo's five steps follow the film. */
  all("[data-demo]").forEach(function (f) {
    var v = f.querySelector("video"), at = (f.getAttribute("data-steps") || "").split(",").map(Number), li = all(".job__steps li", f.parentNode);
    v.addEventListener("timeupdate", function () { var k = 0; at.forEach(function (t, i) { if (v.currentTime >= t) k = i; }); li.forEach(function (l, i) { l.classList.toggle("is-on", i === k); l.classList.toggle("is-past", i < k); }); });
    var cut = f.getAttribute("data-cut"); addEventListener("resize", function () { if ((innerWidth < 700 ? "tall" : "wide") !== f.getAttribute("data-cut")) filmLoad(f); }, { passive: true });
  });
  films.forEach(function (f) { filmLoad(f); });
  if ("IntersectionObserver" in window) {
    var near = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { e.target._near = true; filmLoad(e.target); } }); }, { rootMargin: "700px 0px" });
    var seen = new IntersectionObserver(function (en) { en.forEach(function (e) { e.target._seen = e.isIntersecting; filmPlay(e.target); }); }, { threshold: 0.2 });
    films.forEach(function (f) { near.observe(f); seen.observe(f); });
  } else films.forEach(function (f) { f._near = f._seen = true; filmLoad(f); });
  new MutationObserver(function () { films.forEach(function (f) { filmLoad(f); filmPlay(f); }); }).observe(root, { attributes: true, attributeFilter: ["data-theme", "class"] });
  document.addEventListener("visibilitychange", function () { films.forEach(filmPlay); });
  if (rq.addEventListener) rq.addEventListener("change", function () { films.forEach(filmPlay); });
  var tilt = function () {
    films.forEach(function (f) {
      var r = f.getBoundingClientRect(), k = Math.max(0, Math.min(1, (innerHeight - r.top) / (innerHeight * 0.8)));
      f.style.setProperty("--tilt", (still() ? 0 : (1 - k) * 14) + "deg"); f.style.setProperty("--sc", (still() ? 1 : 0.92 + 0.08 * k).toFixed(3));
    });
  };
  addEventListener("scroll", tilt, { passive: true }); tilt();

  /* ---------- bring an existing agent: one lazy, muted proof instead of another product claim ---------- */
  (function () {
    var frame = document.querySelector("[data-bring-film]");
    if (!frame) return;
    var video = frame.querySelector("video"), play = frame.querySelector("[data-bring-play]"), label = frame.querySelector("[data-bring-label]");
    var loaded = false, seen = false, manual = false, pausing = false;
    video.muted = true;
    video.defaultMuted = true;

    function load() {
      if (loaded) return;
      var src = video.getAttribute("data-src");
      if (!src) return;
      loaded = true;
      video.src = src;
      video.load();
    }
    function pauseVideo() {
      if (video.paused) return;
      pausing = true;
      video.pause();
      pausing = false;
    }
    function sync() {
      if (!seen || document.hidden || (!manual && still())) { pauseVideo(); return; }
      load();
      var started = video.play();
      if (started && started.catch) started.catch(function () { frame.classList.remove("is-playing"); });
    }
    function start() {
      load();
      manual = true;
      if (video.ended || video.currentTime >= video.duration - .1) video.currentTime = 0;
      if (label) label.textContent = "Watch the import";
      frame.classList.remove("is-ended");
      var started = video.play();
      if (started && started.catch) started.catch(function () { frame.classList.remove("is-playing"); });
    }

    if (play) play.addEventListener("click", start);
    video.addEventListener("play", function () { frame.classList.add("is-playing"); frame.classList.remove("is-ended"); });
    video.addEventListener("pause", function () { if (!pausing && !video.ended) manual = false; });
    video.addEventListener("ended", function () {
      manual = false;
      frame.classList.remove("is-playing");
      frame.classList.add("is-ended");
      if (label) label.textContent = "Replay import";
      if (play) play.setAttribute("aria-label", "Replay the agent import demo");
    });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries, observer) {
        if (entries[0].isIntersecting) { load(); observer.disconnect(); }
      }, { rootMargin: "600px 0px" }).observe(frame);
      new IntersectionObserver(function (entries) {
        seen = entries[0].isIntersecting;
        sync();
      }, { threshold: .3 }).observe(frame);
    } else { seen = true; load(); sync(); }
    new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ["class"] });
    document.addEventListener("visibilitychange", sync);
    if (rq.addEventListener) rq.addEventListener("change", sync);
  })();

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
      if (window.__crew) window.__crew.focus(i);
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
