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
    var disc = document.getElementById('disciplines');
    var meth = document.getElementById('methodology');
    var contact = document.getElementById('contact');
    var vh = window.innerHeight || 800;
    var mid = vh * 0.52;

    if (contact) {
      var cr = contact.getBoundingClientRect();
      if (cr.top <= vh * 0.68) {
        setCampoMode('light');
        return;
      }
    }
    if (disc || meth) {
      var dr = disc ? disc.getBoundingClientRect() : null;
      var mr = meth ? meth.getBoundingClientRect() : null;
      var inDarkBand = false;
      if (dr && dr.top <= vh * 0.64 && (!mr || mr.bottom >= mid)) {
        inDarkBand = true;
      } else if (mr && mr.top <= vh * 0.64 && mr.bottom >= vh * 0.25) {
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

  /* Smooth pointer parallax with idle sleep */
  var targetX = 0, targetY = 0;
  var curX = 0, curY = 0;
  var rafId = 0;

  function tickParallax() {
    curX += (targetX - curX) * 0.065;
    curY += (targetY - curY) * 0.065;
    root.style.setProperty('--ic-mx', curX.toFixed(4));
    root.style.setProperty('--ic-my', curY.toFixed(4));

    if (Math.abs(targetX - curX) > 0.0015 || Math.abs(targetY - curY) > 0.0015) {
      rafId = requestAnimationFrame(tickParallax);
    } else {
      rafId = 0;
    }
  }

  function startParallax() {
    if (reduced) return;
    window.addEventListener('pointermove', function (e) {
      var w = window.innerWidth || 1;
      var h = window.innerHeight || 1;
      targetX = Math.max(-1, Math.min(1, (e.clientX / w) * 2 - 1));
      targetY = Math.max(-1, Math.min(1, (e.clientY / h) * 2 - 1));
      if (!rafId) rafId = requestAnimationFrame(tickParallax);
    }, { passive: true });
  }

  function init() {
    observeHero();
    detectCampoMode();
    startParallax();

    var scrollScheduled = false;
    function onScrollOrResize() {
      if (scrollScheduled) return;
      scrollScheduled = true;
      requestAnimationFrame(function () {
        scrollScheduled = false;
        detectCampoMode();
      });
    }

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    if ('MutationObserver' in window) {
      new MutationObserver(detectCampoMode).observe(root, {
        attributes: true,
        attributeFilter: ['class']
      });
    }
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
