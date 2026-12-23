/**
 * JISR Agency — /profile/ Interactive Controller
 * - Replicates JISR Web Audio sprite sound engine (window.__radezSound)
 * - Powers top bar scroll state, slide-out drawer menu, and viewport svh/lvh sizing
 * - Drives blueprint entrance guides, scroll progress rail, kinetic counters,
 *   service category filter pills, 6-step approach selector, link copy & vCard export
 */
(function () {
  'use strict';

  var STORAGE_SOUND = 'radez-sound';
  var isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function silentWav() {
    var t = new Uint8Array(4044), n = new DataView(t.buffer);
    var put = function (a, p) {
      for (var i = 0; i < p.length; i++) t[a + i] = p.charCodeAt(i);
    };
    put(0, 'RIFF'); n.setUint32(4, 4036, true);
    put(8, 'WAVEfmt '); n.setUint32(16, 16, true);
    n.setUint16(20, 1, true); n.setUint16(22, 1, true);
    n.setUint32(24, 8000, true); n.setUint32(28, 8000, true);
    n.setUint16(32, 1, true); n.setUint16(34, 8, true);
    put(36, 'data'); n.setUint32(40, 4000, true);
    t.fill(128, 44);
    var c = '';
    for (var i = 0; i < t.length; i++) c += String.fromCharCode(t[i]);
    return 'data:audio/wav;base64,' + btoa(c);
  }

  var DB_MAP = {
    key: -9, clk: -11, rat: -10, zenit: -9, sheet: -9, pop: -8, tic: -19,
    bip: -15, bip3: -12, raffica: -13, tocco: -10, urto: -8, cristallo: -14,
    scatto: -7, colpo: -10, whoosh: -15, whooshf: -14
  };
  var VARIANTS = { key: 8, clk: 8, rat: 6, zenit: 2 };
  var COOLDOWN = { key: 0.035, clk: 0.04, rat: 0.03, tic: 0.07, whoosh: 0.25, whooshf: 0.2, sheet: 0.4, colpo: 0.3 };

  function SoundEngine() {
    var stored = null;
    try { stored = localStorage.getItem(STORAGE_SOUND); } catch (e) {}
    this.on = stored !== 'off';
    this.ctx = null;
    this.buf = null;
    this.map = null;
    this.last = {};
    this.turn = {};
    this.mutedUntil = 0;
    this.listeners = new Set();
    this.states = new Set();
    this.bytes = null;
  }

  SoundEngine.prototype.prefetch = function () {
    if (this.bytes) return this.bytes;
    this.bytes = Promise.all([
      fetch('/assets/sound/sprite.json').then(function (r) { return r.json(); }),
      fetch('/assets/sound/sprite.mp3').then(function (r) { return r.arrayBuffer(); })
    ]).catch(function () { return null; });
    return this.bytes;
  };

  SoundEngine.prototype.make = function () {
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx || this.ctx) return this.ctx;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    this.session = navigator.audioSession && navigator.audioSession.type === 'playback';
    this.ctx = new Ctx();
    var self = this;
    this.ctx.onstatechange = function () {
      self.states.forEach(function (fn) { fn(); });
    };
    this.master = this.ctx.createGain();
    this.master.gain.value = Math.pow(10, -6 / 20);
    this.master.connect(this.ctx.destination);
    return this.ctx;
  };

  SoundEngine.prototype.decode = function (ctx) {
    var self = this;
    return this.prefetch().then(function (res) {
      if (!res || self.buf) return;
      return ctx.decodeAudioData(res[1].slice(0)).then(function (audioBuf) {
        if (!audioBuf || self.buf) return;
        var s = res[0];
        var ch = audioBuf.getChannelData(0);
        var sr = audioBuf.sampleRate;
        var first = Object.values(s.sounds)[0];
        var startIdx = Math.max(0, Math.round((first.t - 0.08) * sr));
        var endIdx = Math.round((first.t + 0.15) * sr);
        var peak = 0;
        for (var r = startIdx; r < endIdx; r++) peak = Math.max(peak, Math.abs(ch[r]));
        var i = startIdx;
        while (i < endIdx && Math.abs(ch[i]) < peak * 0.0316) i++;
        var shift = i / sr - (first.t + 0.002);
        self.map = {};
        Object.keys(s.sounds).forEach(function (k) {
          var v = s.sounds[k];
          self.map[k] = { t: Math.max(0, v.t + shift), d: v.d };
        });
        self.buf = audioBuf;
      }).catch(function () {});
    });
  };

  SoundEngine.prototype.keepAlive = function () {
    if (!this.keep) {
      this.keep = new Audio(silentWav());
      this.keep.loop = true;
      this.keep.setAttribute('playsinline', '');
      this.keep.disableRemotePlayback = true;
    }
    if (this.keep.paused) this.keep.play().catch(function () {});
  };

  SoundEngine.prototype.unlock = function () {
    var self = this;
    if (!this.on || !this.make()) return Promise.resolve(false);
    if (isIOS && !this.session) this.keepAlive();
    var p = Promise.resolve();
    if (this.ctx.state !== 'running') {
      p = this.ctx.resume().catch(function () {});
      try {
        var b = this.ctx.createBufferSource();
        b.buffer = this.ctx.createBuffer(1, 1, this.ctx.sampleRate);
        b.connect(this.ctx.destination);
        b.start(0);
      } catch (e) {}
    }
    return p.then(function () {
      return self.buf ? null : self.decode(self.ctx);
    }).then(function () {
      self.states.forEach(function (fn) { fn(); });
      return self.ctx && self.ctx.state === 'running';
    });
  };

  SoundEngine.prototype.wake = function () {
    if (!this.on) return;
    if (this.ctx && this.ctx.state === 'interrupted') {
      try { this.ctx.close(); } catch (e) {}
      this.ctx = null;
    }
    if (!this.ctx || this.ctx.state !== 'running') this.unlock();
    else if (isIOS && !this.session) this.keepAlive();
  };

  SoundEngine.prototype.pick = function (t) {
    if (!VARIANTS[t]) return t;
    var n = VARIANTS[t];
    var s = Math.floor(Math.random() * n);
    if (s === this.turn[t]) s = (s + 1) % n;
    this.turn[t] = s;
    return t + s;
  };

  SoundEngine.prototype.play = function (t, opts) {
    opts = opts || {};
    if (!this.on || !this.buf || !this.ctx || this.ctx.state !== 'running') return;
    var now = this.ctx.currentTime;
    if (!opts.force && now < this.mutedUntil) return;
    var base = t.replace(/\d+$/, '');
    var cd = COOLDOWN[base] !== undefined ? COOLDOWN[base] : 0.05;
    if (now - (this.last[base] !== undefined ? this.last[base] : -1) < cd) return;
    this.last[base] = now;
    var clip = this.map && this.map[this.pick(t)];
    if (!clip) return;
    var src = this.ctx.createBufferSource();
    src.buffer = this.buf;
    if (opts.pitch) src.playbackRate.value = Math.pow(2, opts.pitch / 12);
    var g = this.ctx.createGain();
    g.gain.value = Math.pow(10, (((DB_MAP[base] !== undefined ? DB_MAP[base] : -12) + (opts.db || 0)) / 20));
    var out = src.connect(g);
    if (opts.pan && this.ctx.createStereoPanner) {
      var pan = this.ctx.createStereoPanner();
      pan.pan.value = opts.pan;
      out = out.connect(pan);
    }
    out.connect(this.master);
    src.start(now, clip.t, clip.d);
  };

  SoundEngine.prototype.set = function (val) {
    var self = this;
    this.on = !!val;
    try { localStorage.setItem(STORAGE_SOUND, val ? 'on' : 'off'); } catch (e) {}
    if (val) {
      this.unlock().then(function () { self.play('bip3', { force: true }); });
    } else {
      if (this.keep) this.keep.pause();
      if (this.ctx) {
        this.ctx.suspend().then(function () {
          self.states.forEach(function (fn) { fn(); });
        }).catch(function () {});
      }
    }
    this.listeners.forEach(function (fn) { fn(self.on); });
  };

  SoundEngine.prototype.onChange = function (fn) {
    this.listeners.add(fn);
    fn(this.on);
  };

  var sound = window.__radezSound || new SoundEngine();
  window.__radezSound = sound;

  function initSoundUI() {
    var hovered = null;
    document.addEventListener('pointerover', function (e) {
      if (e.pointerType !== 'mouse') return;
      var el = e.target.closest('a, button');
      if (!el || el === hovered || el.contains(e.relatedTarget)) return;
      hovered = el;
      sound.play('tic', { pitch: 4 });
    });
    document.addEventListener('pointerout', function (e) {
      if (hovered && e.target.closest('a, button') === hovered && !hovered.contains(e.relatedTarget)) {
        hovered = null;
      }
    });
    document.addEventListener('click', function (e) {
      var el = e.target.closest('a, button');
      if (el && !el.hasAttribute('data-sfx-own')) sound.play('clk');
    }, true);

    var wake = function () { sound.wake(); };
    ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(function (evt) {
      window.addEventListener(evt, wake, { capture: true, passive: true });
    });

    var btns = Array.prototype.slice.call(document.querySelectorAll('[data-sound]'));
    if (btns.length) {
      btns.forEach(function (b) {
        b.setAttribute('data-sfx-own', '');
        b.addEventListener('click', function () { sound.set(!sound.on); });
      });
      var sync = function () {
        btns.forEach(function (b) {
          b.setAttribute('aria-pressed', String(sound.on));
          var lbl = b.querySelector('.bar__sound-t');
          if (lbl) lbl.textContent = sound.on ? b.dataset.on : b.dataset.off;
        });
      };
      sound.onChange(sync);
      sound.states.add(sync);
    }
  }

  function initViewportUnits() {
    var root = document.documentElement;
    var coarse = window.matchMedia && window.matchMedia('(hover: none), (pointer: coarse)').matches;
    var probe = document.createElement('div');
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText = 'position:fixed;left:0;top:0;width:0;visibility:hidden;pointer-events:none';
    (document.body || root).appendChild(probe);
    var lw = 0, lh = 0;
    var measure = function () {
      lw = window.innerWidth;
      lh = window.innerHeight;
      ['svh', 'lvh'].forEach(function (u) {
        probe.style.height = '100' + u;
        var h = probe.getBoundingClientRect().height;
        if (h > 0) root.style.setProperty('--' + u, (h / 100).toFixed(4) + 'px');
      });
    };
    measure();
    window.addEventListener('resize', function () {
      if (coarse && window.innerWidth === lw && Math.abs(window.innerHeight - lh) <= window.innerHeight * 0.25) return;
      measure();
    });
  }

  function initDrawer() {
    var bar = document.querySelector('[data-bar]');
    var burger = bar && bar.querySelector('[data-burger]');
    var nav = bar && bar.querySelector('.bar__nav');
    if (!bar || !burger || !nav) return;

    var root = document.documentElement;
    var workBtn = nav.querySelector('[data-menu-work]');
    var workMenu = workBtn && workBtn.closest('[data-menu]');
    var inerted = [];

    var isOpen = function () { return bar.classList.contains('is-open'); };
    var setWorkOpen = function (v) {
      if (!workMenu || !workBtn) return;
      workMenu.classList.toggle('is-open', v);
      workBtn.setAttribute('aria-expanded', String(v));
    };
    var setOpen = function (v) {
      if (v === isOpen()) return;
      bar.classList.toggle('is-open', v);
      root.classList.toggle('menu-aperto', v);
      burger.setAttribute('aria-expanded', String(v));
      burger.setAttribute('aria-label', v ? burger.dataset.close : burger.dataset.open);
      if (v) {
        inerted = Array.prototype.slice.call(bar.parentElement.children).filter(function (el) {
          return el !== bar && !el.inert;
        });
        inerted.forEach(function (el) { el.inert = true; });
      } else {
        setWorkOpen(false);
        inerted.forEach(function (el) { el.inert = false; });
        inerted = [];
      }
    };

    burger.addEventListener('click', function () { setOpen(!isOpen()); });
    var velo = bar.querySelector('[data-velo]');
    if (velo) velo.addEventListener('click', function () { setOpen(false); });
    if (workBtn) workBtn.addEventListener('click', function () { setWorkOpen(!workMenu.classList.contains('is-open')); });
    nav.addEventListener('click', function (e) {
      var target = e.target.closest('a, button');
      if (!isOpen() || !target || target === workBtn) return;
      setOpen(false);
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    });
    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen()) {
        setOpen(false);
        burger.focus();
      }
    });
    window.addEventListener('pageshow', function () { setOpen(false); });

    var onScrollBar = function () {
      bar.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    window.addEventListener('scroll', onScrollBar, { passive: true });
    onScrollBar();
  }

  function initScrollProgress() {
    var root = document.documentElement;
    var raf = 0;
    var update = function () {
      raf = 0;
      var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var p = Math.min(1, Math.max(0, window.scrollY / max));
      root.style.setProperty('--pr-p', p.toFixed(4));
    };
    window.addEventListener('scroll', function () {
      if (!raf) raf = requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  function animateCounters(container) {
    if (!container) return;
    var tickCount = 0;
    container.querySelectorAll('.jn-mk__val').forEach(function (el, idx) {
      if (el.dataset.counted) return;
      el.dataset.counted = '1';
      var raw = el.textContent.trim();
      var target = parseInt(raw, 10);
      if (isNaN(target) || target <= 0) return;
      if (reduced) { el.textContent = raw; return; }
      var pad = raw.length;
      var dur = 640 + idx * 140;
      var start = performance.now();
      var lastVal = -1;
      function step(now) {
        var p = Math.min(1, (now - start) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        var cur = Math.round(eased * target);
        if (cur !== lastVal && cur > 0) {
          lastVal = cur;
          if (idx === 1 && tickCount % 2 === 0) {
            sound.play('key', { db: -2, pitch: Math.min(7, tickCount), pan: -0.15 + idx * 0.15 });
          }
          tickCount++;
        }
        var s = String(cur);
        while (s.length < pad) s = '0' + s;
        el.textContent = s;
        if (p < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = raw;
          sound.play('scatto', { db: -1, pitch: idx * 2, pan: (idx - 1) * 0.25 });
        }
      }
      requestAnimationFrame(step);
    });
  }

  function initReveals() {
    var hero = document.querySelector('.pr-hero');
    if (hero) {
      requestAnimationFrame(function () {
        hero.classList.add('is-drawn');
        animateCounters(hero);
      });
    }

    var els = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
    if (!els.length) return;
    if (reduced || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }

    var revealVisible = function () {
      var vh = window.innerHeight || 900;
      els.forEach(function (el) {
        if (el.classList.contains('is-in')) return;
        var rect = el.getBoundingClientRect();
        if (rect.top <= vh + 140) {
          el.classList.add('is-in');
          if (io) io.unobserve(el);
        }
      });
    };

    var io = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        });
      }, { threshold: 0.01, rootMargin: '140px 0px 140px 0px' });
      els.forEach(function (el) { io.observe(el); });
    } else {
      els.forEach(function (el) { el.classList.add('is-in'); });
    }

    revealVisible();
    window.addEventListener('scroll', revealVisible, { passive: true });
    window.addEventListener('resize', revealVisible, { passive: true });
  }

  function initServiceFilters() {
    var bar = document.querySelector('[data-pr-filters]');
    var cards = Array.prototype.slice.call(document.querySelectorAll('[data-pr-card]'));
    var countEl = document.querySelector('[data-pr-count]');
    if (!bar || !cards.length) return;

    var isAr = document.documentElement.lang === 'ar';
    var buttons = Array.prototype.slice.call(bar.querySelectorAll('[data-pr-filter]'));

    function applyFilter(cat) {
      var shown = 0;
      cards.forEach(function (card) {
        var match = cat === 'all' || card.getAttribute('data-cat') === cat;
        card.hidden = !match;
        if (match) {
          var delay = Math.min(shown, 6) * 35;
          shown++;
          card.classList.add('is-in');
          card.classList.remove('is-filtered-in');
          if (!reduced) {
            card.style.animationDelay = delay + 'ms';
            void card.offsetWidth;
            card.classList.add('is-filtered-in');
          }
        }
      });
      buttons.forEach(function (btn) {
        var active = btn.getAttribute('data-pr-filter') === cat;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
      if (countEl) {
        var pad = shown < 10 ? '0' + shown : String(shown);
        countEl.textContent = isAr ? (pad + ' / 12 تخصصاً') : (pad + ' / 12 disciplines');
      }
    }

    bar.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-pr-filter]');
      if (!btn) return;
      var cat = btn.getAttribute('data-pr-filter');
      applyFilter(cat);
      sound.play('scatto', { db: 0, force: true });
    });
  }

  function initApproachTabs() {
    var root = document.querySelector('[data-pr-approach]');
    if (!root) return;
    var steps = Array.prototype.slice.call(root.querySelectorAll('.jn-mstep'));
    var pills = Array.prototype.slice.call(root.querySelectorAll('[data-pr-step]'));
    var cnt = root.querySelector('[data-pr-step-cnt]');
    var fill = root.querySelector('.jn-bar-fill');
    var pitches = [0, 2, 4, 7, 9, 12];

    function setStep(idx) {
      steps.forEach(function (s, i) {
        s.classList.toggle('is-active', i === idx);
        s.classList.toggle('is-past', i < idx);
      });
      pills.forEach(function (p, i) {
        p.classList.toggle('is-active', i === idx);
        p.setAttribute('aria-pressed', String(i === idx));
      });
      if (cnt) cnt.textContent = '0' + (idx + 1) + ' / 0' + steps.length;
      if (fill) {
        var pct = ((idx + 1) / Math.max(1, steps.length)) * 100;
        fill.style.width = pct.toFixed(1) + '%';
      }
    }

    root.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-pr-step]');
      if (!btn) return;
      var idx = parseInt(btn.getAttribute('data-pr-step'), 10) || 0;
      setStep(idx);
      sound.play('scatto', { db: 0, force: true });
      sound.play('bip', { db: 0, pitch: pitches[idx] || 0, force: true });
    });

    setStep(0);
  }

  function initShareAndVCard() {
    // Removed copy-profile-link & vCard export controls per user request.
  }

  function initLangSwitch() {
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-lang-go]');
      if (!btn) return;
      e.preventDefault();
      var target = btn.getAttribute('data-lang-go');
      if (!target) return;
      try { localStorage.setItem('radez-lang', target); } catch (err) {}
      var u = new URL(location.href);
      u.searchParams.delete('lang');
      var p = u.pathname.replace(/^\/ar(?=\/|$)/i, '') || '/';
      u.pathname = (target === 'ar') ? (p === '/' ? '/ar' : '/ar' + p) : p;
      location.href = u.toString();
    });
  }

  function hydrateWorksFromCatalog() {
    var host = document.querySelector('[data-pr-work-grid]');
    var list = Array.isArray(window.JISR_PROJECTS) ? window.JISR_PROJECTS : null;
    if (!host || !list || !list.length) return;
    var lang = document.documentElement.lang === 'en' ? 'en' : 'ar';
    var esc = function (s) {
      return String(s == null ? '' : s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;')
        .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    };
    var items = list.slice(0, 6);
    host.innerHTML = items.map(function (p, i) {
      var meta = p[lang] || p.en || p.ar || {};
      var base = (p.customUrl && p.customUrl.trim()) ? p.customUrl.trim() : ('/work/view/?id=' + encodeURIComponent(p.id));
      var href = (/^\/ar(\/|$)/i.test(location.pathname) && base.charAt(0) === '/' && !/^\/ar(\/|$)/i.test(base))
        ? (base === '/' ? '/ar' : '/ar' + base)
        : base;
      var num = i < 9 ? '0' + (i + 1) : String(i + 1);
      return (
        '<a class="pr-work-tile" href="' + esc(href) + '">' +
        '<span class="pr-work-tile__img"><img src="' + esc(p.coverHome || p.cover || '') + '" width="720" height="900" alt="' + esc(meta.alt || meta.title || p.id) + '" loading="lazy" decoding="async"></span>' +
        '<span class="pr-work-tile__meta"><span class="pr-work-tile__name">' + esc(meta.homeTitle || meta.title || p.id) + '</span><span class="pr-work-tile__tag mono">' + num + '</span></span>' +
        '</a>'
      );
    }).join('');
  }

  function boot() {
    initViewportUnits();
    initLangSwitch();
    hydrateWorksFromCatalog();
    initSoundUI();
    initDrawer();
    initScrollProgress();
    initReveals();
    initServiceFilters();
    initApproachTabs();
    initShareAndVCard();
    document.documentElement.classList.add('ready');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
