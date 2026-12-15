(function () {
  "use strict";

  var strings = {
    en: ["Search the guides", "Start", "Bring your team", "Connect", "Operate", "Choose an expert", "Hire a ready-to-work specialist", "Bring your agents", "Move an existing crew into Orbit", "Connect your tools", "Work from an AI app or integration", "Run with control", "Set approvals, memory and computers", "Your next move", "Build a crew, connect its work, then stay in control.", "Explore every guide"],
    pt: ["Buscar nos guias", "Comece", "Traga sua equipe", "Conecte", "Opere", "Escolha um especialista", "Contrate um especialista pronto para trabalhar", "Traga seus agentes", "Mova uma equipe existente para o Orbit", "Conecte suas ferramentas", "Trabalhe a partir de um app de IA ou integração", "Opere com controle", "Configure aprovações, memória e computadores", "Seu próximo passo", "Monte uma equipe, conecte o trabalho e mantenha o controle.", "Explore todos os guias"],
    es: ["Buscar en las guías", "Empieza", "Trae tu equipo", "Conecta", "Opera", "Elige un especialista", "Contrata a un especialista listo para trabajar", "Trae tus agentes", "Mueve un equipo existente a Orbit", "Conecta tus herramientas", "Trabaja desde una app de IA o integración", "Opera con control", "Configura aprobaciones, memoria y ordenadores", "Tu próximo paso", "Crea un equipo, conecta su trabajo y mantén el control.", "Explora todas las guías"],
    fr: ["Rechercher dans les guides", "Démarrer", "Amener votre équipe", "Connecter", "Piloter", "Choisir un spécialiste", "Engagez un spécialiste prêt à travailler", "Amener vos agents", "Déplacez une équipe existante vers Orbit", "Connecter vos outils", "Travaillez depuis une app IA ou une intégration", "Garder le contrôle", "Réglez approbations, mémoire et ordinateurs", "Votre prochaine étape", "Composez une équipe, connectez son travail, gardez le contrôle.", "Explorer tous les guides"],
    de: ["Guides durchsuchen", "Start", "Team mitbringen", "Verbinden", "Steuern", "Spezialist auswählen", "Stellen Sie einen einsatzbereiten Spezialisten ein", "Agenten mitbringen", "Bringen Sie ein vorhandenes Team zu Orbit", "Werkzeuge verbinden", "Arbeiten Sie aus einer KI-App oder Integration", "Kontrolliert arbeiten", "Genehmigungen, Gedächtnis und Computer einrichten", "Ihr nächster Schritt", "Bauen Sie ein Team auf, verbinden Sie die Arbeit und behalten Sie die Kontrolle.", "Alle Guides entdecken"],
    it: ["Cerca nelle guide", "Inizia", "Porta il tuo team", "Connetti", "Gestisci", "Scegli uno specialista", "Assumi uno specialista pronto a lavorare", "Porta i tuoi agenti", "Sposta un team esistente in Orbit", "Connetti i tuoi strumenti", "Lavora da un'app IA o un'integrazione", "Mantieni il controllo", "Configura approvazioni, memoria e computer", "La tua prossima mossa", "Crea un team, collega il lavoro e mantieni il controllo.", "Esplora tutte le guide"],
    nl: ["Zoek in de gidsen", "Start", "Breng je team mee", "Verbind", "Beheer", "Kies een specialist", "Neem een direct inzetbare specialist aan", "Breng je agents mee", "Verplaats een bestaand team naar Orbit", "Verbind je tools", "Werk vanuit een AI-app of integratie", "Werk met controle", "Stel goedkeuringen, geheugen en computers in", "Je volgende stap", "Bouw een team, verbind het werk en houd controle.", "Bekijk alle gidsen"],
    id: ["Cari panduan", "Mulai", "Bawa tim Anda", "Hubungkan", "Kelola", "Pilih spesialis", "Rekrut spesialis yang siap bekerja", "Bawa agen Anda", "Pindahkan tim yang ada ke Orbit", "Hubungkan alat Anda", "Bekerja dari aplikasi AI atau integrasi", "Jalankan dengan kendali", "Atur persetujuan, memori, dan komputer", "Langkah Anda berikutnya", "Bangun tim, hubungkan pekerjaannya, lalu tetap pegang kendali.", "Jelajahi semua panduan"],
    tr: ["Rehberlerde ara", "Başla", "Ekibini getir", "Bağlan", "Yönet", "Uzman seç", "Çalışmaya hazır bir uzman işe alın", "Ajanlarını getir", "Mevcut bir ekibi Orbit'e taşı", "Araçlarını bağla", "Bir yapay zekâ uygulamasından veya entegrasyondan çalış", "Kontrollü çalış", "Onayları, hafızayı ve bilgisayarları ayarla", "Sıradaki adımınız", "Bir ekip kurun, işini bağlayın ve kontrolü koruyun.", "Tüm rehberleri keşfet"],
    pl: ["Przeszukaj przewodniki", "Start", "Przenieś zespół", "Połącz", "Zarządzaj", "Wybierz specjalistę", "Zatrudnij gotowego do pracy specjalistę", "Przenieś agentów", "Przenieś istniejący zespół do Orbit", "Połącz narzędzia", "Pracuj z aplikacji AI lub integracji", "Pracuj pod kontrolą", "Ustaw zgody, pamięć i komputery", "Twój następny krok", "Zbuduj zespół, połącz jego pracę i zachowaj kontrolę.", "Poznaj wszystkie przewodniki"],
    ru: ["Поиск по руководствам", "Начало", "Перенести команду", "Подключить", "Управлять", "Выбрать специалиста", "Наймите готового к работе специалиста", "Перенести агентов", "Перенесите существующую команду в Orbit", "Подключить инструменты", "Работайте из ИИ-приложения или интеграции", "Работать с контролем", "Настройте подтверждения, память и компьютеры", "Следующий шаг", "Соберите команду, подключите её работу и сохраняйте контроль.", "Все руководства"],
    ja: ["ガイドを検索", "始める", "チームを移す", "接続", "運用", "専門家を選ぶ", "すぐに働ける専門家を採用", "エージェントを移す", "既存のチームを Orbit に移行", "ツールを接続", "AI アプリや連携から作業", "管理しながら運用", "承認、メモリ、コンピューターを設定", "次の一歩", "チームを作り、仕事をつなぎ、管理を維持します。", "すべてのガイドを見る"],
    ko: ["가이드 검색", "시작", "팀 가져오기", "연결", "운영", "전문가 선택", "바로 일할 수 있는 전문가 고용", "에이전트 가져오기", "기존 팀을 Orbit으로 이동", "도구 연결", "AI 앱 또는 통합에서 작업", "통제하며 운영", "승인, 메모리, 컴퓨터 설정", "다음 단계", "팀을 만들고 업무를 연결한 뒤 통제력을 유지하세요.", "모든 가이드 살펴보기"],
    zh: ["搜索指南", "开始", "带入团队", "连接", "运营", "选择专家", "聘用可立即工作的专家", "带入智能体", "将现有团队移至 Orbit", "连接工具", "从 AI 应用或集成中工作", "受控运行", "设置审批、记忆和电脑", "下一步", "组建团队、连接工作并保持掌控。", "浏览全部指南"]
  };
  var code = (document.documentElement.lang || "en").toLowerCase().split("-")[0];
  var t = strings[code] || strings.en;
  var top = document.querySelector(".top__in");
  var sideList = document.querySelector(".side__menu > ul");
  if (!top || !sideList) return;

  var sourceLinks = Array.prototype.slice.call(sideList.querySelectorAll("a"));
  var marketplace = document.createElement("a");
  marketplace.href = code === "pt" ? "/pt/docs/marketplace/" : "/docs/marketplace/";
  if (/\/docs\/marketplace\/?$/.test(location.pathname)) marketplace.setAttribute("aria-current", "page");
  marketplace.innerHTML = '<i class="pl" style="--a:#ff8d7f;--b:#8a3cff" aria-hidden="true"></i><span>' + t[5] + "</span>";
  sourceLinks.push(marketplace);
  var installs = {"en": ["Run Orbit locally", "Install on a server"], "pt": ["Use o Orbit no computador", "Instale em um servidor"], "es": ["Usa Orbit en tu equipo", "Instala Orbit en un servidor"], "fr": ["Utiliser Orbit en local", "Installer Orbit sur un serveur"], "de": ["Orbit lokal ausführen", "Auf einem Server installieren"], "it": ["Usa Orbit in locale", "Installa su un server"], "nl": ["Orbit lokaal gebruiken", "Op een server installeren"], "id": ["Jalankan Orbit secara lokal", "Instal di server"], "ja": ["Orbit をローカルで試す", "サーバーにインストールする"], "ko": ["내 컴퓨터에서 Orbit 실행", "서버에 설치"], "zh": ["在本机运行 Orbit", "安装到服务器"], "pl": ["Uruchom Orbit lokalnie", "Zainstaluj na serwerze"], "ru": ["Запуск Orbit на компьютере", "Установка на сервере"], "tr": ["Orbit’i yerel olarak çalıştırın", "Sunucuya kurun"]};
  ["run-on-your-computer", "install-on-a-server"].forEach(function (slug, i) {
    var link = document.createElement("a");
    link.href = (code === "en" ? "" : "/" + code) + "/docs/" + slug + "/";
    if (location.pathname === link.pathname) link.setAttribute("aria-current", "page");
    var dot = document.createElement("i");
    dot.className = "pl";
    dot.style.cssText = "--a:#8eeddf;--b:#3379ab";
    dot.setAttribute("aria-hidden", "true");
    var title = document.createElement("span");
    title.textContent = (installs[code] || installs.en)[i];
    link.append(dot, title);
    sourceLinks.push(link);
  });

  var search = document.createElement("div");
  search.className = "docs-search";
  search.innerHTML = '<label class="docs-search__label" for="docs-search">' + t[0] + '</label><input class="docs-search__field" id="docs-search" type="search" autocomplete="off" placeholder="' + t[0] + '" aria-controls="docs-search-results"><span class="docs-search__key" aria-hidden="true">Ctrl K</span><ul class="docs-search__results" id="docs-search-results" role="listbox"></ul>';
  top.insertBefore(search, top.querySelector(".top__cta"));

  var input = search.querySelector("input");
  var results = search.querySelector("ul");
  function closeSearch() { results.innerHTML = ""; input.setAttribute("aria-expanded", "false"); }
  function normalize(text) { return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase().trim(); }
  function runSearch() {
    var q = normalize(input.value);
    results.innerHTML = "";
    if (!q) { closeSearch(); return; }
    sourceLinks.filter(function (a) { var keys = a.textContent + " " + a.pathname;
      if (a === marketplace) keys += " hire bot contratar agente " + t[6];
      if (a.pathname.endsWith("/import/")) keys += " Grok Bot ChatGPT dots OpenClaw Hermes Agent Paperclip OpenBot OpenMausBot " + t[8];
      return normalize(keys).includes(q); }).slice(0, 7).forEach(function (a) {
      var li = document.createElement("li"), copy = document.createElement("a");
      copy.href = a.href; copy.setAttribute("role", "option"); copy.innerHTML = "<strong>" + a.textContent.trim() + "</strong><small>Orbit Docs</small>";
      li.appendChild(copy); results.appendChild(li);
    });
    if (!results.childElementCount) {
      var empty = document.createElement("li");
      empty.className = "docs-search__empty";
      empty.textContent = ({ en:"No guides found", pt:"Nenhum guia encontrado", es:"No se encontraron guías", fr:"Aucun guide trouvé", de:"Keine Anleitungen gefunden", it:"Nessuna guida trovata", tr:"Kılavuz bulunamadı", pl:"Nie znaleziono przewodników", nl:"Geen gidsen gevonden", id:"Panduan tidak ditemukan", ja:"ガイドが見つかりません", ko:"가이드를 찾을 수 없습니다", ru:"Руководства не найдены", zh:"未找到指南" })[code] || "No guides found";
      results.appendChild(empty);
    }
    input.setAttribute("aria-expanded", "true");
  }
  input.addEventListener("input", runSearch);
  input.addEventListener("keydown", function (event) {
    if (event.key === "Escape") { input.value = ""; closeSearch(); input.blur(); }
    if (event.key === "ArrowDown" && results.querySelector("a")) { event.preventDefault(); results.firstElementChild.querySelector("a").focus(); }
  });
  results.addEventListener("keydown", function (event) {
    if (event.key === "Escape") { closeSearch(); input.focus(); return; }
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    var links = Array.from(results.querySelectorAll("a"));
    var next = links.indexOf(event.target) + (event.key === "ArrowUp" ? -1 : 1);
    event.preventDefault();
    (links[next] || input).focus();
  });
  document.addEventListener("keydown", function (event) {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") { event.preventDefault(); input.focus(); }
    if (event.key === "/" && !/input|textarea|select/i.test(document.activeElement.tagName)) { event.preventDefault(); input.focus(); }
  });
  document.addEventListener("click", function (event) { if (!search.contains(event.target)) closeSearch(); });

  var groups = [[t[1], [1, 2, 3]], [t[2], [10, 8]], [t[3], [7, 9]], [t[4], [0, 4, 5, 6, 11, 12]]];
  sideList.innerHTML = "";
  groups.forEach(function (group) {
    var li = document.createElement("li"), ul = document.createElement("ul"), label = document.createElement("p");
    li.className = "side__group"; label.className = "side__group-label"; label.textContent = group[0]; li.appendChild(label);
    group[1].forEach(function (index) { if (!sourceLinks[index]) return; var item = document.createElement("li"); item.appendChild(sourceLinks[index]); ul.appendChild(item); });
    li.appendChild(ul); sideList.appendChild(li);
  });

  var doc = document.querySelector(".doc");
  if (document.body.classList.contains("is-index")) {
    var hero = document.createElement("section");
    hero.className = "docs-hero";
    hero.innerHTML = "<strong>" + t[13] + "</strong><p>" + t[14] + '</p><span class="docs-crew" aria-hidden="true"><img src="/a/kepler.webp" alt=""><img src="/a/argo.webp" alt=""><img src="/a/lyra.webp" alt=""></span>';
    var rule = doc.querySelector(".doc__rule"); rule.insertAdjacentElement("afterend", hero);
    var rail = document.createElement("nav"); rail.className = "task-rail"; rail.setAttribute("aria-label", t[13]);
    var crew = hero.querySelector(".docs-crew");
    if (window.OrbiSprites && window.OrbiPaint) {
      window.OrbiSprites.load().then(function () {
        var actors = ["kepler", "argo", "lyra"].map(function (name) {
          return window.OrbiSprites.make(name, { amp: .025 }).el;
        });
        crew.replaceChildren.apply(crew, actors);
        window.OrbiSprites.watch(crew);
        window.OrbiSprites.sync();
      }).catch(function () { /* Keep the complete portraits when offline. */ });
    }
    var tasks = [[t[5], t[6], marketplace.href], [t[7], t[8], sourceLinks[1].href], [t[9], t[10], sourceLinks[7].href], [t[11], t[12], sourceLinks[4].href]];
    tasks.forEach(function (task, index) { var a = document.createElement("a"); a.href = task[2]; a.innerHTML = '<span class="task-rail__index">0' + (index + 1) + '</span><i class="task-rail__orb" aria-hidden="true"></i><b>' + task[0] + "</b><span>" + task[1] + "</span>"; rail.appendChild(a); });
    hero.insertAdjacentElement("afterend", rail);
    var cards = doc.querySelector(".gcards"); if (cards) { var label = document.createElement("p"); label.className = "guide-label"; label.textContent = t[15]; cards.insertAdjacentElement("beforebegin", label); }
  } else {
    var progress = document.createElement("div"); progress.className = "reading-progress"; progress.setAttribute("aria-hidden", "true"); document.body.appendChild(progress);
    function setProgress() { var max = document.documentElement.scrollHeight - innerHeight; progress.style.width = (max > 0 ? Math.min(100, scrollY / max * 100) : 0) + "%"; }
    addEventListener("scroll", setProgress, { passive: true }); setProgress();
  }
})();
