/**
 * JISR Agency — iPhone "Color" Wallpaper Atmospheric Controller
 * Syncs hero tones (deep / vapor / tone / vibrant) with active roles,
 * tracks scroll sections for seamless .campo light/dark transitions,
 * and applies smooth GPU pointer parallax to the atmospheric halos.
 */
(function () {
  var root = document.documentElement;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var GROUND_TO_TONE = {
    'notte-alba': 'deep',
    'brace-luce': 'vapor',
    'notte-buio': 'tone',
    'arancio-alba': 'vibrant'
  };

  var manualTone = null;
  var lastHeroTone = '';
  var lastCampoMode = '';
  var bandMetrics = {
    vh: window.innerHeight || 800,
    contactTop: Infinity,
    discTop: Infinity,
    methTop: Infinity,
    methBottom: -Infinity,
    footerTop: Infinity,
    footerBottom: -Infinity
  };

  function measureBands() {
    var sy = window.scrollY || window.pageYOffset || 0;
    bandMetrics.vh = window.innerHeight || 800;
    var disc = document.getElementById('disciplines');
    var meth = document.getElementById('methodology');
    var contact = document.getElementById('contact');
    var footer = document.querySelector('.foot');

    if (contact) {
      var cr = contact.getBoundingClientRect();
      bandMetrics.contactTop = cr.top + sy;
    }
    if (disc) {
      var dr = disc.getBoundingClientRect();
      bandMetrics.discTop = dr.top + sy;
    }
    if (meth) {
      var mr = meth.getBoundingClientRect();
      bandMetrics.methTop = mr.top + sy;
      bandMetrics.methBottom = mr.bottom + sy;
    }
    if (footer) {
      var fr = footer.getBoundingClientRect();
      bandMetrics.footerTop = fr.top + sy;
      bandMetrics.footerBottom = fr.bottom + sy;
    } else {
      bandMetrics.footerTop = Infinity;
      bandMetrics.footerBottom = -Infinity;
    }
  }

  function setHeroTone(tone) {
    if (!tone || tone === lastHeroTone) return;
    lastHeroTone = tone;
    root.setAttribute('data-ic-hero', tone);
  }

  function setCampoMode(mode) {
    if (!mode || mode === lastCampoMode) return;
    lastCampoMode = mode;
    root.setAttribute('data-ic-campo', mode);
  }

  function detectHeroTone() {
    if (manualTone) {
      setHeroTone(manualTone);
      return;
    }
    var chi = document.querySelector('[data-scene="chi"]');
    if (!chi) return;
    var inlineGf = chi.style.getPropertyValue('--gf') || '';
    for (var ground in GROUND_TO_TONE) {
      if (inlineGf.indexOf(ground) !== -1) {
        setHeroTone(GROUND_TO_TONE[ground]);
        return;
      }
    }
    setHeroTone('deep');
  }

  function detectCampoMode() {
    if (!root.classList.contains('campo-on')) return;
    var sy = window.scrollY || window.pageYOffset || 0;
    var vh = bandMetrics.vh;
    var mid = vh * 0.52;

    if (bandMetrics.contactTop - sy <= vh * 0.68) {
      setCampoMode('light');
      return;
    }
    var discTopInView = bandMetrics.discTop - sy;
    var methTopInView = bandMetrics.methTop - sy;
    var methBottomInView = bandMetrics.methBottom - sy;
    var hasDisc = bandMetrics.discTop !== Infinity;
    var hasMeth = bandMetrics.methTop !== Infinity;

    if (hasDisc || hasMeth) {
      var inDarkBand = false;
      if (hasDisc && discTopInView <= vh * 0.64 && (!hasMeth || methBottomInView >= mid)) {
        inDarkBand = true;
      } else if (hasMeth && methTopInView <= vh * 0.64 && methBottomInView >= vh * 0.25) {
        inDarkBand = true;
      }
      setCampoMode(inDarkBand ? 'dark' : 'light');
      return;
    }
    setCampoMode('light');
  }

  function observeHero() {
    var chi = document.querySelector('[data-scene="chi"]');
    if (!chi || !('MutationObserver' in window)) {
      detectHeroTone();
      return;
    }
    var mo = new MutationObserver(detectHeroTone);
    mo.observe(chi, { attributes: true, attributeFilter: ['style'] });
    detectHeroTone();
  }

  function startParallax() {
    /* Pointer-driven :root CSS variable updates disabled for zero main-thread/style churn */
  }

  /**
   * Initialize JISR's lightweight site guide, contextual scroll/swipe cue,
   * disciplines wheel hint, and floating Back-to-Top dock across public pages.
   * Automatically skips the /start brief wizard to keep form completion focused.
   */
  function initSiteGuideAndScrollCue() {
    var path = (window.location.pathname || '/').toLowerCase();
    var isStratoFrame = window.parent !== window || /[?&]strato\b/i.test(window.location.search || '');
    if (isStratoFrame || /^\/(?:ar\/)?start(?:\/|$)/.test(path) || (document.body && document.body.classList.contains('start'))) {
      return;
    }

    var lang = (window.__radezLang || root.lang || 'ar').toLowerCase() === 'en' ? 'en' : 'ar';
    var isEn = lang === 'en';
    var isTouch = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
      ('ontouchstart' in window) ||
      ((navigator.maxTouchPoints || 0) > 0) ||
      window.innerWidth <= 900;
    var isHome = !!document.getElementById('disciplines') || !!document.querySelector('[data-scene="chi"]');
    var isProfile = !!(document.body && document.body.classList.contains('pr-page'));
    var hasIntro = !!document.querySelector('[data-intro]');

    function lenisScrollTo(target) {
      try {
        var maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        var safeTarget = typeof target === 'number' ? Math.max(0, Math.min(target, maxScroll)) : target;
        var lenis = window.__radez && typeof window.__radez.lenis === 'function' ? window.__radez.lenis() : null;
        if (lenis && typeof lenis.scrollTo === 'function') {
          lenis.scrollTo(safeTarget, { duration: 0.9 });
          return;
        }
        if (typeof safeTarget === 'number') {
          window.scrollTo({ top: safeTarget, behavior: reduced ? 'auto' : 'smooth' });
        } else if (safeTarget && safeTarget.scrollIntoView) {
          safeTarget.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
        }
      } catch (e) {}
    }

    /* 1) Smart center-bottom scroll / swipe cue on homepage hero */
    var cueEl = null;
    if (isHome) {
      cueEl = document.createElement('button');
      cueEl.type = 'button';
      cueEl.className = 'jn-scroll-cue' + (isTouch ? ' is-touch' : '');
      var cueText = isTouch
        ? (isEn ? 'Swipe up to explore' : 'اسحب للأعلى للاستكشاف')
        : (isEn ? 'Scroll down to explore' : 'مرر للأسفل للاستكشاف');
      var cueArrowSvg = isTouch
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="m6 11 6-6 6 6"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14"/><path d="m6 13 6 6 6-6"/></svg>';
      cueEl.setAttribute('aria-label', cueText);
      cueEl.innerHTML = '<span>' + cueText + '</span>' + cueArrowSvg;
      cueEl.addEventListener('click', function () {
        var homeEl = document.getElementById('home');
        if (homeEl && homeEl.offsetHeight > window.innerHeight * 1.4) {
          /* Land gently on Role 01/04 (~35% of hero pin travel) instead of skipping the entire hero to #vision */
          var heroTravel = homeEl.offsetHeight - window.innerHeight;
          lenisScrollTo(Math.round(homeEl.offsetTop + heroTravel * 0.35));
          return;
        }
        var nextSec = document.getElementById('vision') || document.getElementById('disciplines');
        if (nextSec) lenisScrollTo(nextSec);
      });
      document.body.appendChild(cueEl);

      /* Subtle contextual instruction inside the 3D disciplines drum */
      var playStage = document.querySelector('#disciplines .play__stage');
      if (playStage && !playStage.querySelector('.jn-drum-hint')) {
        var drumHint = document.createElement('p');
        drumHint.className = 'jn-drum-hint';
        drumHint.textContent = isEn
          ? 'Scroll to spin through 12 capabilities, or tap any item for details'
          : 'مرر للتبديل بين ١٢ تخصصاً، أو اضغط على أي تخصص لفتح التفاصيل';
        playStage.appendChild(drumHint);
      }
    }

    /* 2) Floating bottom dock (? Quick Guide toggle + ↑ Back to Top) */
    var dock = document.createElement('div');
    dock.className = 'jn-dock';

    var GUIDE_COPY = isProfile
      ? {
          title: isEn ? 'Agency Profile Guide' : 'دليل الملف التعريفي',
          steps: isEn
            ? [
                ['01', 'Filter Disciplines:', 'Switch tabs across Brand, Production & Web/AI to browse all 12 services.'],
                ['02', 'Start Project Brief:', 'Click “Start Project Brief” on any card for its tailored questionnaire.'],
                ['03', 'Work & Contact:', 'Preview selected case studies below or message us on WhatsApp directly.']
              ]
            : [
                ['01', 'تصفية الخدمات:', 'بدّل الفئات (الهوية، الإنتاج، الويب وAI) لاستعراض التخصصات الـ ١٢.'],
                ['02', 'استبيان ابدأ مشروعك:', 'اضغط الزر داخل أي خدمة لفتح مسار الأسئلة المخصص لها مباشرة.'],
                ['03', 'الأعمال والتواصل:', 'تصفح مختارات أعمالنا بالأسفل أو تواصل معنا عبر واتساب بضغطة واحدة.']
              ],
          ok: isEn ? 'Got it' : 'فهمت'
        }
      : !isHome
      ? {
          title: isEn ? 'Portfolio Guide' : 'دليل معرض الأعمال',
          steps: isEn
            ? [
                ['01', 'Filter Categories:', 'Use category tabs in Work to focus on identities, apps, websites or motion.'],
                ['02', 'Open Any Case Study:', 'Tap a project card to explore strategy, visuals, video reels and impact.'],
                ['03', 'Quick Actions:', 'Tap ↑ to jump back to top, or open Menu (☰) to start your project.']
              ]
            : [
                ['01', 'تصفية التصنيفات:', 'استخدم الفئات في معرض الأعمال لفرز الهويات والتطبيقات والموشن جرافيك.'],
                ['02', 'عرض المشروع كاملاً:', 'اضغط على أي بطاقة لمشاهدة التفاصيل والصور والفيديو والنتائج.'],
                ['03', 'تنقل سريع:', 'استخدم سهم ↑ للصعود للأعلى، أو افتح القائمة (☰) لبدء مشروع مماثل.']
              ],
          ok: isEn ? 'Got it' : 'فهمت'
        }
      : {
          title: isEn ? 'How to navigate JISR' : 'كيف تتصفح موقع جسر؟',
          steps: isEn
            ? [
                ['01', 'Scroll or Swipe:', 'Swipe up on mobile (or scroll down on desktop) to move through Vision & Approach.'],
                ['02', '3D Deliverables Wheel:', 'Scroll to switch between 12 capabilities, or click any item for full details.'],
                ['03', 'Menu (☰):', 'Jump directly to Work Portfolio, Agency Profile, or Start a Project.']
              ]
            : [
                ['01', 'تصفح بالسحب أو التمرير:', 'اسحب للأعلى على الجوال (أو مرّر للأسفل على الكمبيوتر) للتنقل بين الرؤية والمنهجية.'],
                ['02', 'أسطوانة التخصصات:', 'مرّر للتبديل بين ١٢ خدمة، واضغط على أي تخصص لفتح بطاقة التفاصيل.'],
                ['03', 'القائمة (☰):', 'للانتقال الفوري إلى معرض المشاريع، الملف التعريفي، أو استبيان «ابدأ مشروعك».']
              ],
          ok: isEn ? 'Got it' : 'فهمت'
        };

    var guideCard = document.createElement('section');
    guideCard.className = 'jn-guide';
    guideCard.id = 'jn-site-guide';
    guideCard.setAttribute('aria-label', GUIDE_COPY.title);
    guideCard.setAttribute('aria-hidden', 'true');
    guideCard.innerHTML =
      '<div class="jn-guide__head">' +
        '<h3 class="jn-guide__title">' + GUIDE_COPY.title + '</h3>' +
        '<button type="button" class="jn-guide__close" aria-label="' + (isEn ? 'Close guide' : 'إغلاق الدليل') + '">✕</button>' +
      '</div>' +
      '<ol class="jn-guide__list">' +
        GUIDE_COPY.steps.map(function (st) {
          return '<li class="jn-guide__item"><span class="jn-guide__num mono">' + st[0] + '</span><div><strong>' + st[1] + '</strong> ' + st[2] + '</div></li>';
        }).join('') +
      '</ol>' +
      '<div class="jn-guide__foot"><button type="button" class="jn-guide__ok">' + GUIDE_COPY.ok + '</button></div>';

    var dockRow = document.createElement('div');
    dockRow.className = 'jn-dock__row';

    var helpBtn = document.createElement('button');
    helpBtn.type = 'button';
    helpBtn.className = 'jn-dock__btn jn-dock__help';
    helpBtn.setAttribute('aria-expanded', 'false');
    helpBtn.setAttribute('aria-controls', 'jn-site-guide');
    helpBtn.setAttribute('aria-label', isEn ? 'How to navigate' : 'دليل استخدام الموقع');
    helpBtn.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg>' +
      '<span class="jn-dock__help-label">' + (isEn ? 'Guide' : 'دليل التصفح') + '</span>';

    var topBtn = document.createElement('button');
    topBtn.type = 'button';
    topBtn.className = 'jn-dock__btn jn-dock__top';
    topBtn.setAttribute('aria-label', isEn ? 'Back to top' : 'العودة لأعلى الصفحة');
    topBtn.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>';

    dockRow.appendChild(helpBtn);
    dockRow.appendChild(topBtn);
    dock.appendChild(guideCard);
    dock.appendChild(dockRow);
    document.body.appendChild(dock);

    var guideOpen = false;
    var openedByAutoPeek = false;
    var guideAutoTimer = 0;
    var seenKey = 'jisr-guide-v1-seen';

    function setGuideOpen(open, markSeen, isAuto) {
      if (guideAutoTimer) {
        clearTimeout(guideAutoTimer);
        guideAutoTimer = 0;
      }
      guideOpen = !!open;
      openedByAutoPeek = guideOpen ? !!isAuto : false;
      helpBtn.setAttribute('aria-expanded', guideOpen ? 'true' : 'false');
      guideCard.setAttribute('aria-hidden', guideOpen ? 'false' : 'true');
      guideCard.classList.toggle('is-open', guideOpen);
      if (markSeen) {
        try { localStorage.setItem(seenKey, '1'); } catch (e) {}
      }
    }

    helpBtn.addEventListener('click', function () {
      setGuideOpen(!guideOpen, true, false);
    });
    guideCard.querySelector('.jn-guide__close').addEventListener('click', function () {
      setGuideOpen(false, true, false);
    });
    guideCard.querySelector('.jn-guide__ok').addEventListener('click', function () {
      setGuideOpen(false, true, false);
    });
    topBtn.addEventListener('click', function () {
      lenisScrollTo(0);
    });

    var isSyncingVisibility = false;
    var subElCache = null;
    var subCanShow = false;
    function refreshSubCheck() {
      var bar = document.querySelector('.bar');
      subElCache = bar ? bar.querySelector('.bar__sub') : null;
      subCanShow = !!(isHome && subElCache && getComputedStyle(subElCache).display !== 'none');
    }
    refreshSubCheck();

    function syncVisibility() {
      if (isSyncingVisibility) return;
      isSyncingVisibility = true;
      try {
        var introReady = !hasIntro || root.classList.contains('entered') || root.classList.contains('salvo');
        var bar = document.querySelector('.bar');
        var overlayOpen = (bar && bar.classList.contains('is-open')) ||
          root.classList.contains('dp-lock') ||
          root.classList.contains('in-strato') ||
          (document.body && document.body.classList.contains('nav-open'));

        var wantOverlayHidden = !introReady || !!overlayOpen;
        if (root.classList.contains('jn-is-overlay-open') !== wantOverlayHidden) {
          root.classList.toggle('jn-is-overlay-open', wantOverlayHidden);
        }

        var y = window.scrollY || window.pageYOffset || 0;
        var subVisible = !!(subCanShow && introReady && !overlayOpen && y < 75);
        if (root.classList.contains('jn-has-sub-bottom') !== subVisible) {
          root.classList.toggle('jn-has-sub-bottom', subVisible);
        }

        if (cueEl) {
          var showCue = introReady && !overlayOpen && y < 75;
          if (cueEl.classList.contains('is-visible') !== showCue) {
            cueEl.classList.toggle('is-visible', showCue);
          }
        }

        var footerNear = false;
        if (bandMetrics.footerTop !== Infinity) {
          var frTop = bandMetrics.footerTop - y;
          var frBottom = bandMetrics.footerBottom - y;
          footerNear = frTop < bandMetrics.vh - 18 && frBottom > 0;
        }
        var wantTop = introReady && !overlayOpen && y >= 280 && !footerNear;
        if (topBtn.classList.contains('is-visible') !== wantTop) {
          topBtn.classList.toggle('is-visible', wantTop);
        }

        if (guideOpen && openedByAutoPeek && y > 160) {
          var hovering = !isTouch && guideCard.matches && guideCard.matches(':hover');
          if (!hovering) {
            /* Dismiss first-visit auto-peek smoothly once the visitor scrolls intentionally */
            setGuideOpen(false, true, false);
          }
        }
      } finally {
        isSyncingVisibility = false;
      }
    }

    document.addEventListener('click', function (ev) {
      if (guideOpen && dock && !dock.contains(ev.target)) {
        setGuideOpen(false, true, false);
      }
    });
    document.addEventListener('keydown', function (ev) {
      if (guideOpen && ev.key === 'Escape') {
        setGuideOpen(false, true, false);
      }
    });

    var guideScrollTick = false;
    function scheduleSync() {
      if (guideScrollTick || isSyncingVisibility) return;
      guideScrollTick = true;
      requestAnimationFrame(function () {
        guideScrollTick = false;
        syncVisibility();
        maybeAutoPeek();
      });
    }

    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', function () {
      measureBands();
      refreshSubCheck();
      scheduleSync();
    }, { passive: true });
    window.addEventListener('load', function () {
      measureBands();
      refreshSubCheck();
      scheduleSync();
    }, { passive: true });
    if ('MutationObserver' in window) {
      new MutationObserver(function () {
        if (!isSyncingVisibility) scheduleSync();
      }).observe(root, { attributes: true, attributeFilter: ['class'] });
      var barEl = document.querySelector('.bar');
      if (barEl) {
        new MutationObserver(scheduleSync).observe(barEl, { attributes: true, attributeFilter: ['class'] });
      }
    }

    /* Gentle auto-peek ONLY on spacious desktop first visit so mobile heroes never get covered */
    var autoPeekScheduled = false;
    function maybeAutoPeek() {
      if (!isHome || autoPeekScheduled) return;
      if (window.innerWidth < 900 || window.innerHeight < 760) return;
      var ready = !hasIntro || root.classList.contains('entered') || root.classList.contains('salvo');
      if (!ready) return;
      autoPeekScheduled = true;
      var alreadySeen = false;
      try { alreadySeen = localStorage.getItem(seenKey) === '1'; } catch (e) {}
      if (alreadySeen) return;
      setTimeout(function () {
        if ((window.scrollY || 0) < 90 && !root.classList.contains('jn-is-overlay-open')) {
          setGuideOpen(true, true, true);
          guideAutoTimer = setTimeout(function () {
            var hovering = !isTouch && guideCard.matches && guideCard.matches(':hover');
            if (!hovering) setGuideOpen(false, true, false);
          }, 9000);
        }
      }, 950);
    }

    syncVisibility();
    maybeAutoPeek();
  }

  function init() {
    measureBands();
    observeHero();
    detectCampoMode();
    startParallax();
    initSiteGuideAndScrollCue();

    var scrollScheduled = false;
    function onScroll() {
      if (scrollScheduled) return;
      scrollScheduled = true;
      requestAnimationFrame(function () {
        scrollScheduled = false;
        detectCampoMode();
      });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () {
      measureBands();
      detectCampoMode();
    }, { passive: true });
    window.addEventListener('load', function () {
      measureBands();
      detectCampoMode();
    }, { passive: true });
  }

  window.__jisrColor = {
    setTone: function (tone) {
      if (!tone) {
        manualTone = null;
        detectHeroTone();
        return;
      }
      if (tone === 'deep' || tone === 'vapor' || tone === 'tone' || tone === 'vibrant') {
        manualTone = tone;
        setHeroTone(tone);
      }
    },
    getTone: function () {
      return lastHeroTone || 'deep';
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
