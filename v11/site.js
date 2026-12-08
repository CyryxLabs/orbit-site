/* Orbit website, v11 (© 2026 Cyryx Labs LLC): the bar, the theme, the motion switch, the crew, the phone, the demo
   and the invite. Nothing here hides content: without this script every word and link is still there. */
(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.add("js");
  var $ = function (id) { return document.getElementById(id); };
  var all = function (sel, r) { return Array.prototype.slice.call((r || document).querySelectorAll(sel)); };
  var rq = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  function still() { return rq.matches || root.classList.contains("still"); }
  if (rq.matches) root.classList.add("rm");

  /* ---------- the motion switch ---------- */
  var mBtn = $("motion");
  function syncMotion() { if (mBtn) { var on = root.classList.contains("still"); mBtn.setAttribute("aria-pressed", on ? "true" : "false"); mBtn.querySelector("span").textContent = on ? "Play motion" : "Pause motion"; } }
  if (mBtn) {
    mBtn.addEventListener("click", function () { root.classList.toggle("still"); try { localStorage.setItem("orbit-still", root.classList.contains("still") ? "1" : "0"); } catch (e) {} syncMotion(); });
    syncMotion();
  }

  /* ---------- theme ---------- */
  var tBtn = $("theme");
  function isLight() { var t = root.getAttribute("data-theme"); return t === "light" || (t === "auto" && matchMedia("(prefers-color-scheme: light)").matches); }
  function syncTheme() { if (tBtn) tBtn.setAttribute("aria-label", isLight() ? "Switch to the dark theme" : "Switch to the light theme"); }
  if (tBtn) { tBtn.addEventListener("click", function () { var next = isLight() ? "dark" : "light"; root.setAttribute("data-theme", next); try { localStorage.setItem("orbit-theme", next); } catch (e) {} syncTheme(); }); syncTheme(); }

  /* ---------- the bar ---------- */
  var nav = $("nav"), burger = $("nav-burger"), links = $("nav-links");
  function scrolled() { nav.classList.toggle("is-scrolled", scrollY > 24); }
  addEventListener("scroll", scrolled, { passive: true }); scrolled();
  if (burger) {
    burger.addEventListener("click", function () { var o = !links.classList.contains("is-open"); links.classList.toggle("is-open", o); burger.setAttribute("aria-expanded", o ? "true" : "false"); });
    all("a", links).forEach(function (a) { a.addEventListener("click", function () { links.classList.remove("is-open"); burger.setAttribute("aria-expanded", "false"); }); });
    addEventListener("keydown", function (e) { if (e.key === "Escape" && links.classList.contains("is-open")) { links.classList.remove("is-open"); burger.setAttribute("aria-expanded", "false"); burger.focus(); } });
  }

  /* ---------- reveal on scroll (never on what is already on screen) ---------- */
  var rv = all("[data-rv]");
  if ("IntersectionObserver" in window && !rq.matches) {
    var io = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
    rv.forEach(function (el) { io.observe(el); });
    addEventListener("hashchange", function () { setTimeout(function () { rv.forEach(function (el) { if (el.getBoundingClientRect().top < innerHeight) el.classList.add("is-in"); }); }, 60); });
  } else rv.forEach(function (el) { el.classList.add("is-in"); });

  /* ---------- Orbis: every [data-orbi] gets its planet ---------- */
  function paint(r) {
    all("[data-orbi]", r).forEach(function (el) {
      if (el.tagName.toLowerCase() === "svg" || el.firstElementChild) return;
      var p = window.Orbi && Orbi.get(el.getAttribute("data-orbi")); if (!p) return;
      el.innerHTML = Orbi.svg(p, { size: +el.getAttribute("data-size") || 128, state: el.getAttribute("data-state") || undefined, label: el.hasAttribute("data-label") ? el.getAttribute("data-label") : "", tight: el.hasAttribute("data-tight") });
    });
  }
  paint();
  /* the expansion crew: every Orbi that is not one of the seven */
  var belt = $("crewbelt");
  if (belt && window.Orbi) {
    var ids = (belt.getAttribute("data-ids") || "").split(" ");
    belt.innerHTML = ids.map(function (id) { var p = Orbi.get(id); return p ? Orbi.svg(p, { size: 40, label: p.displayName }) : ""; }).join("");
  }
  /* the state picker: the seven show one state together */
  var sp = $("states");
  if (sp) all("button", sp).forEach(function (b) {
    b.addEventListener("click", function () {
      all("button", sp).forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      all("#crewgrid svg.orbi").forEach(function (s) { Orbi.setState(s, b.getAttribute("data-s")); });
      var say = $("state-say"); if (say) say.textContent = b.getAttribute("data-say") || "";
    });
  });

  /* ---------- the phone: one decision, from the desk to the pocket ---------- */
  var dev = $("devices");
  if (dev) {
    var steps = all("[data-hstep]"), status = $("dev-status"), done = $("phone-done"), ask = $("phone-ask");
    function setStep(n) {
      dev.setAttribute("data-step", n);
      steps.forEach(function (b) { b.setAttribute("aria-current", +b.getAttribute("data-hstep") === n ? "true" : "false"); });
      var s = n === 3 ? ["ok", "Approved on your phone · posted"] : n === 4 ? ["no", "Declined · nothing was posted"] : n === 2 ? ["", "Waiting for your approval"] : ["", "Kepler is drafting the post"];
      status.setAttribute("data-s", s[0]); status.lastChild.textContent = s[1];
      ask.hidden = n >= 3; done.hidden = n < 3; done.textContent = n === 4 ? "Declined. Kepler keeps the draft and asks what to change." : "Approved. Kepler posts the exact words you saw.";
    }
    steps.forEach(function (b) { b.addEventListener("click", function () { setStep(+b.getAttribute("data-hstep")); }); });
    $("phone-yes").addEventListener("click", function () { setStep(3); });
    $("phone-no").addEventListener("click", function () { setStep(4); });
    setStep(2);
  }

  /* ---------- the walkthrough ---------- */
  var pl = $("player");
  if (pl && window.OrbitDemo) { window.__orbitAssets = ""; window.__orbitPlayer = OrbitDemo.mount(pl); }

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
