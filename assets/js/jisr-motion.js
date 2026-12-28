/**
 * JISR Agency — Pinned 100svh Kinetic Scene Engine & Audio Choreography
 * (#vision & #methodology)
 * Event-driven RAF updates on scroll & resize (0% idle CPU/layout overhead),
 * avoids redundant CSS variable writes, and triggers Web Audio cues via window.__radezSound.
 */
(function () {
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function playSound(kind, opts, ensureUnlock) {
    try {
      var snd = window.__radezSound;
      if (!snd || !snd.on || typeof snd.play !== 'function') return;
      var payload = opts || {};
      if (snd.ctx && snd.ctx.state !== 'running') {
        if (ensureUnlock && typeof snd.unlock === 'function') {
          snd.unlock().then(function () {
            snd.play(kind || 'clk', payload);
          });
        }
        return;
      }
      snd.play(kind || 'clk', payload);
    } catch (e) {}
  }

  function scrollToTargetY(y) {
    var lenis = window.__radez && typeof window.__radez.lenis === 'function' ? window.__radez.lenis() : null;
    if (lenis && typeof lenis.scrollTo === 'function') {
      lenis.scrollTo(y, { duration: 0.9 });
    } else {
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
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
            playSound('key', { db: -2, pitch: Math.min(7, tickCount), pan: -0.15 + idx * 0.15 });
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
          playSound('scatto', { db: -1, pitch: idx * 2, pan: (idx - 1) * 0.25 });
        }
      }
      requestAnimationFrame(step);
    });
  }

  function boot() {
    var visionSec = document.getElementById('vision');
    var visionStage = visionSec ? visionSec.querySelector('.jn-stage') : null;
    var visionBeats = visionSec ? Array.prototype.slice.call(visionSec.querySelectorAll('.jn-beat')) : [];
    var visionDots = visionSec ? Array.prototype.slice.call(visionSec.querySelectorAll('[data-jn-vdot]')) : [];
    var visionCnt = visionSec ? visionSec.querySelector('[data-jn-vcnt]') : null;

    var methSec = document.getElementById('methodology');
    var methStage = methSec ? methSec.querySelector('.jn-stage') : null;
    var methSteps = methSec ? Array.prototype.slice.call(methSec.querySelectorAll('.jn-mstep')) : [];
    var methPills = methSec ? Array.prototype.slice.call(methSec.querySelectorAll('[data-jn-m]')) : [];
    var methCnt = methSec ? methSec.querySelector('[data-jn-mcnt]') : null;

    var scenes = [visionSec, methSec].filter(Boolean);
    if (reduced || !('IntersectionObserver' in window)) {
      scenes.forEach(function (s) { s.classList.add('is-drawn'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add('is-drawn');
            if (en.target.id === 'vision') {
              playSound('zenit', { db: 0 });
              playSound('sheet', { db: -2 });
            } else if (en.target.id === 'methodology') {
              playSound('colpo', { db: -2 });
              playSound('zenit', { db: 0, pitch: 2 });
            }
            io.unobserve(en.target);
          }
        });
      }, { threshold: 0.08 });
      scenes.forEach(function (s) { io.observe(s); });
    }

    var metrics = {
      vh: window.innerHeight || 900,
      visionTop: 0,
      visionTravel: 1,
      methTop: 0,
      methBottom: 0,
      methTravel: 1
    };

    function measureGeometry() {
      var sy = window.scrollY || window.pageYOffset || 0;
      metrics.vh = window.innerHeight || 900;
      if (visionSec) {
        var vr = visionSec.getBoundingClientRect();
        metrics.visionTop = vr.top + sy;
        var vStageH = visionStage ? visionStage.offsetHeight : metrics.vh;
        metrics.visionTravel = Math.max(1, vr.height - vStageH);
      }
      if (methSec) {
        var mr = methSec.getBoundingClientRect();
        metrics.methTop = mr.top + sy;
        metrics.methBottom = mr.bottom + sy;
        var mStageH = methStage ? methStage.offsetHeight : metrics.vh;
        metrics.methTravel = Math.max(1, mr.height - mStageH);
      }
    }

    function progressFromTop(sy, secTop, travel) {
      var scrolled = sy - secTop;
      if (scrolled <= 0) return 0;
      if (scrolled >= travel) return 1;
      return scrolled / travel;
    }

    var lastVisionBeat = -1;
    var lastMethStep = -1;
    var lastVisionP = '';
    var lastMethP = '';
    var lastMethOp = '';
    var visionPitch = [0, 4, 7];
    var methPitch = [0, 2, 4, 7, 9, 12];

    function updateVision(sy) {
      if (!visionSec || !visionBeats.length) return;
      var p = reduced ? 0 : progressFromTop(sy, metrics.visionTop, metrics.visionTravel);
      var pStr = p.toFixed(3);
      if (pStr !== lastVisionP) {
        lastVisionP = pStr;
        visionSec.style.setProperty('--jn-p', pStr);
      }
      var active = p < 0.35 ? 0 : (p < 0.70 ? 1 : 2);
      if (active !== lastVisionBeat) {
        if (lastVisionBeat >= 0) {
          playSound('whoosh', { db: 0, pitch: active });
          playSound('bip', { db: 0, pitch: visionPitch[active] || 0, pan: (active - 1) * 0.25 });
        }
        lastVisionBeat = active;
        visionBeats.forEach(function (b, i) {
          b.classList.toggle('is-active', i === active);
          b.classList.toggle('is-past', i < active);
        });
        visionDots.forEach(function (d, i) { d.classList.toggle('is-active', i === active); });
        if (visionCnt) visionCnt.textContent = '0' + (active + 1) + ' / 0' + visionBeats.length;
        if (active === 1) animateCounters(visionBeats[1]);
      }
    }

    function updateMethodology(sy) {
      if (!methSec || !methSteps.length) return;
      var p = reduced ? 0 : progressFromTop(sy, metrics.methTop, metrics.methTravel);
      var pStr = p.toFixed(3);
      if (pStr !== lastMethP) {
        lastMethP = pStr;
        methSec.style.setProperty('--jn-p', pStr);
      }
      var active = Math.min(methSteps.length - 1, Math.floor(p * methSteps.length * 0.999));
      if (active !== lastMethStep) {
        if (lastMethStep >= 0) {
          playSound('raffica', { db: -1, pitch: active - 2 });
          playSound('bip', { db: 1, pitch: methPitch[active] || 0, pan: active % 2 ? 0.3 : -0.3 });
          playSound('scatto', { db: 0 });
          if (active === methSteps.length - 1) {
            playSound('cristallo', { db: 1 });
          }
        }
        lastMethStep = active;
        methSteps.forEach(function (s, i) {
          s.classList.toggle('is-active', i === active);
          s.classList.toggle('is-past', i < active);
        });
        methPills.forEach(function (pl, i) { pl.classList.toggle('is-active', i === active); });
        if (methCnt) methCnt.textContent = '0' + (active + 1) + ' / 0' + methSteps.length;
      }

      if (methStage && !reduced) {
        var bottomInView = metrics.methBottom - sy;
        var opStr = bottomInView < metrics.vh
          ? Math.max(0, Math.min(1, (bottomInView - metrics.vh * 0.35) / (metrics.vh * 0.55))).toFixed(2)
          : '1';
        if (opStr !== lastMethOp) {
          lastMethOp = opStr;
          methStage.style.opacity = opStr;
        }
      }
    }

    function updateAll() {
      var sy = window.scrollY || window.pageYOffset || 0;
      if (visionSec) updateVision(sy);
      if (methSec) updateMethodology(sy);
    }

    var rafPending = false;
    function scheduleUpdate() {
      if (rafPending || reduced) return;
      rafPending = true;
      requestAnimationFrame(function () {
        rafPending = false;
        updateAll();
      });
    }

    measureGeometry();
    updateAll();

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', function () {
      measureGeometry();
      updateAll();
    }, { passive: true });
    window.addEventListener('load', function () {
      measureGeometry();
      updateAll();
    }, { passive: true });

    document.addEventListener('pointerover', function (e) {
      if (e.pointerType !== 'mouse') return;
      var vDot = e.target.closest('[data-jn-vdot]');
      if (vDot) {
        var vi = parseInt(vDot.getAttribute('data-jn-vdot'), 10) || 0;
        playSound('tocco', { db: -2, pitch: vi * 2 });
        return;
      }
      var mPill = e.target.closest('[data-jn-m]');
      if (mPill) {
        var mi = parseInt(mPill.getAttribute('data-jn-m'), 10) || 0;
        playSound('tic', { db: 2, pitch: mi * 2, pan: mi % 2 ? 0.2 : -0.2 });
        return;
      }
      var card = e.target.closest('.jn-pl, .jn-mk');
      if (card && !card.contains(e.relatedTarget)) {
        playSound('tocco', { db: -3 });
      }
    });

    document.addEventListener('click', function (e) {
      var vDot = e.target.closest('[data-jn-vdot]');
      if (vDot && visionSec && visionStage) {
        measureGeometry();
        var idx = parseInt(vDot.getAttribute('data-jn-vdot'), 10) || 0;
        var stops = [0.08, 0.50, 0.86];
        scrollToTargetY(metrics.visionTop + stops[Math.min(2, idx)] * metrics.visionTravel);
        playSound('scatto', { db: 0, force: true }, true);
        playSound('bip', { db: 0, pitch: visionPitch[idx] || 0, force: true }, true);
        return;
      }

      var mPill = e.target.closest('[data-jn-m]');
      if (mPill && methSec && methStage) {
        measureGeometry();
        var mIdx = parseInt(mPill.getAttribute('data-jn-m'), 10) || 0;
        var ratio = (mIdx + 0.35) / Math.max(1, methSteps.length);
        scrollToTargetY(metrics.methTop + Math.min(0.95, ratio) * metrics.methTravel);
        playSound('scatto', { db: 1, force: true }, true);
        playSound('bip', { db: 1, pitch: methPitch[mIdx] || 0, force: true }, true);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
