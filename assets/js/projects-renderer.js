(function () {
  var list = Array.isArray(window.JISR_PROJECTS) ? window.JISR_PROJECTS : [];
  if (!list.length) return;

  var lang = window.__radezLang === "en" ? "en" : "ar";

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  var arPrefix = /^\/ar(\/|$)/i.test(location.pathname) ? "/ar" : "";
  function withArPrefix(p) {
    if (!arPrefix || !p || p.charAt(0) !== "/") return p;
    if (/^\/ar(\/|$)/i.test(p)) return p;
    return p === "/" ? "/ar" : (arPrefix + p);
  }
  function projectUrl(p) {
    var base = (p.customUrl && p.customUrl.trim()) ? p.customUrl.trim() : ("/work/view/?id=" + encodeURIComponent(p.id));
    return withArPrefix(base);
  }

  // 1) Render Homepage 3D Gallery (#work) synchronously before main.05e339d1.js boots
  var glSection = document.getElementById("work");
  if (glSection) {
    var space = glSection.querySelector("[data-gl-space]");
    var dots = glSection.querySelector(".gl__dots");
    var homeProjects = list.filter(function (p) { return p.showOnHome !== false; });
    if (space && dots && homeProjects.length) {
      glSection.style.setProperty("--gn", String(homeProjects.length));
      var cardsHtml = homeProjects.map(function (p, idx) {
        var meta = p[lang] || p.en || p.ar || {};
        var label = meta.homeTitle || meta.title || p.id;
        var alt = meta.alt || label;
        var img = p.coverHome || p.cover || "";
        var pos = p.coverPosition || "50% 50%";
        var href = projectUrl(p);
        return (
          '<li class="gl__item" data-gl-card>' +
          '<a class="gl__card" href="' + esc(href) + '" data-strato>' +
          '<span class="gl__lab mono"><span class="gl__n">' + pad2(idx + 1) + '</span> ' + esc(label) + '</span>' +
          '<span class="gl__img">' +
          '<img data-src="' + esc(img) + '" width="720" height="900" alt="' + esc(alt) + '" decoding="async" draggable="false" style="object-position:' + esc(pos) + '">' +
          '<noscript><img src="' + esc(img) + '" width="720" height="900" alt="' + esc(alt) + '" loading="lazy" style="object-position:' + esc(pos) + '"></noscript>' +
          '<i class="gl__sh" aria-hidden="true"></i>' +
          '</span>' +
          '</a></li>'
        );
      }).join("");

      var dotsHtml = homeProjects.map(function (p) {
        var meta = p[lang] || p.en || p.ar || {};
        var label = meta.homeTitle || meta.title || p.id;
        return '<button class="gl__dot" type="button" data-gl-dot aria-label="' + esc(label) + '" aria-current="false"></button>';
      }).join("");

      space.innerHTML = cardsHtml;
      dots.innerHTML = dotsHtml;
    }
  }

  // 2) Render /work/ Archive Grid + Interactive Sector / WorkType Filter Pills
  var wkRoot = document.querySelector("[data-wk]");
  if (wkRoot && !wkRoot.getAttribute("data-wk-dynamic-skip")) {
    var wkCards = wkRoot.querySelector(".wk-cards");
    var wkMisura = wkRoot.querySelector(".wk-misura");
    var wkFiltersHost = wkRoot.querySelector("[data-wk-filters]");
    var urlParams = new URLSearchParams(location.search);
    var activeFilter = {
      kind: urlParams.get("sector") ? "sector" : (urlParams.get("type") ? "type" : "all"),
      val: urlParams.get("sector") || urlParams.get("type") || "all"
    };

    var filterDefs = lang === "ar" ? [
      { kind: "all", val: "all", label: "الكل" },
      { kind: "sector", val: "government", label: "القطاع الحكومي" },
      { kind: "sector", val: "private", label: "القطاع الخاص" },
      { kind: "sector", val: "nonprofit", label: "القطاع غير الربحي" },
      { kind: "sector", val: "initiatives", label: "مبادرات إبداعية" },
      { kind: "type", val: "identities", label: "الهويات البصرية" },
      { kind: "type", val: "profiles", label: "الملفات التعريفية" },
      { kind: "type", val: "web", label: "المواقع الإلكترونية" },
      { kind: "type", val: "reports", label: "التقارير السنوية" }
    ] : [
      { kind: "all", val: "all", label: "All Work" },
      { kind: "sector", val: "government", label: "Government" },
      { kind: "sector", val: "private", label: "Private Sector" },
      { kind: "sector", val: "nonprofit", label: "Non-Profit" },
      { kind: "sector", val: "initiatives", label: "Initiatives" },
      { kind: "type", val: "identities", label: "Visual Identities" },
      { kind: "type", val: "profiles", label: "Profiles" },
      { kind: "type", val: "web", label: "Websites" },
      { kind: "type", val: "reports", label: "Annual Reports" }
    ];

    function renderFilteredCards() {
      if (!wkCards) return;
      var filtered = list.filter(function (p) {
        if (activeFilter.kind === "all" || activeFilter.val === "all") return true;
        if (activeFilter.kind === "sector") return p.sector === activeFilter.val;
        if (activeFilter.kind === "type") return Array.isArray(p.workTypes) && p.workTypes.indexOf(activeFilter.val) >= 0;
        return true;
      });

      var ctaLabel = lang === "ar" ? "المشروع بالكامل ←" : "The whole project →";
      if (!filtered.length) {
        var emptyMsg = lang === "ar"
          ? "نجهّز نشر أحدث مشاريع هذا التصنيف في معرضنا العام. تواصل معنا لاستعراض الملف التعريفي ونماذج الأعمال الخاصة بهذا القطاع."
          : "Selected samples for this sector are available via private deck on request.";
        var emptyCta = lang === "ar" ? "اطلب نماذج القطاع" : "Request sector portfolio";
        wkCards.innerHTML =
          '<li style="grid-column:1/-1;border:1px solid rgba(4,34,58,.18);padding:32px;background:rgba(255,255,255,.65)">' +
          '<p style="margin:0 0 18px;font-size:17px;line-height:1.7">' + emptyMsg + '</p>' +
          '<a class="btn" href="' + withArPrefix('/start/') + '"><span>' + emptyCta + '</span></a>' +
          '</li>';
      } else {
        wkCards.innerHTML = filtered.map(function (p) {
          var meta = p[lang] || p.en || p.ar || {};
          var title = meta.title || p.id;
          var tag = meta.tag || (p.year || "2026");
          var summary = meta.summary || "";
          var alt = meta.alt || title;
          var img = p.cover || p.coverHome || "";
          var href = projectUrl(p);
          return (
            '<li><a class="wk-card" href="' + esc(href) + '">' +
            '<span class="wk-card__img"><img src="' + esc(img) + '" width="720" height="900" alt="' + esc(alt) + '" loading="lazy" decoding="async"></span>' +
            '<span class="wk-card__id"><span class="wk-card__name">' + esc(title) + '</span><span class="wk-tag mono">' + esc(tag) + '</span></span>' +
            '<span class="wk-card__t">' + esc(summary) + '</span>' +
            '<span class="wk-proj__all mono">' + ctaLabel + '</span>' +
            '</a></li>'
          );
        }).join("");
      }

      if (wkMisura) {
        wkMisura.textContent = lang === "ar"
          ? (pad2(filtered.length) + " هويات ومشاريع مميزة")
          : (pad2(filtered.length) + " selected projects");
      }

      if (wkFiltersHost) {
        wkFiltersHost.innerHTML = filterDefs.map(function (f) {
          var isOn = f.kind === activeFilter.kind && f.val === activeFilter.val;
          return '<button type="button" class="jn-filter-btn mono' + (isOn ? ' is-active' : '') + '" data-f-kind="' + f.kind + '" data-f-val="' + f.val + '">' + esc(f.label) + '</button>';
        }).join("");
      }
    }

    if (wkFiltersHost) {
      wkFiltersHost.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-f-val]");
        if (!btn) return;
        activeFilter = {
          kind: btn.getAttribute("data-f-kind") || "all",
          val: btn.getAttribute("data-f-val") || "all"
        };
        renderFilteredCards();
      });
    }

    renderFilteredCards();
  }
})();