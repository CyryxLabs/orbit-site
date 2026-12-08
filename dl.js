/* Orbit's download buttons (© 2026 Cyryx Labs LLC): each [data-dl] link starts on a fixed build and moves to the
   newest one the app's server names. Without this script the fixed links still work. */
(function () {
  "use strict";
  var links = document.querySelectorAll("a[data-dl]");
  if (!links.length || !window.fetch) return;
  var API = "https://app.orbitteam.io/api/desktop/latest", Q = { win: "windows&arch=x64", mac: "darwin&arch=arm64", linux: "linux&arch=x64" };
  Object.keys(Q).forEach(function (k) {
    fetch(API + "?target=" + Q[k]).then(function (r) { return r.ok ? r.json() : null; }).then(function (rel) {
      if (!rel || !rel.url) return;
      Array.prototype.forEach.call(links, function (a) { if (a.getAttribute("data-dl") === k) a.href = rel.url; });
    }).catch(function () {});
  });
})();
