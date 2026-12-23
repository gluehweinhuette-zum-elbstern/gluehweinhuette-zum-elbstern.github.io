/* Glühweinhütte „Zum Elbstern“ – main.js */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------
     Intro: Hero erst einblenden, wenn das Bild da ist
  ------------------------------------------------------------------ */
  function markLoaded() { root.classList.add('is-loaded'); }
  var heroImg = document.querySelector('.hero-media img');
  if (heroImg && !heroImg.complete) {
    heroImg.addEventListener('load', markLoaded, { once: true });
    heroImg.addEventListener('error', markLoaded, { once: true });
    setTimeout(markLoaded, 1800);
  } else {
    requestAnimationFrame(markLoaded);
  }

  /* ------------------------------------------------------------------
     Header: solide nach dem Hero, beim Runterscrollen ausblenden
  ------------------------------------------------------------------ */
  var header = document.querySelector('[data-header]');
  var lastY = window.scrollY;
  var ticking = false;

  function onScroll() {
    var y = window.scrollY;
    var heroH = window.innerHeight * 0.6;
    header.classList.toggle('is-solid', y > 40);
    if (!root.classList.contains('menu-open')) {
      if (y > heroH && y > lastY + 4) header.classList.add('is-hidden');
      else if (y < lastY - 4 || y < heroH) header.classList.remove('is-hidden');
    }
    lastY = y;
    parallax();
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });

  /* ------------------------------------------------------------------
     Parallax
  ------------------------------------------------------------------ */
  var parallaxEls = reduceMotion ? [] : Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  function parallax() {
    var vh = window.innerHeight;
    parallaxEls.forEach(function (el) {
      var speed = parseFloat(el.getAttribute('data-parallax')) || 0;
      var rect = el.parentElement.getBoundingClientRect();
      if (rect.bottom < -100 || rect.top > vh + 100) return;
      var center = rect.top + rect.height / 2 - vh / 2;
      el.style.transform = 'translate3d(0,' + (center * -speed).toFixed(1) + 'px,0)';
    });
  }
  parallax();

  /* ------------------------------------------------------------------
     Mobiles Menü
  ------------------------------------------------------------------ */
  var toggle = document.querySelector('[data-menu-toggle]');
  var mobileMenu = document.querySelector('[data-mobile-menu]');
  if (toggle && mobileMenu) {
    mobileMenu.removeAttribute('hidden');
    var setMenu = function (open) {
      root.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.querySelector('.sr-only').textContent = open ? 'Menü schließen' : 'Menü öffnen';
      header.classList.remove('is-hidden');
    };
    toggle.addEventListener('click', function () { setMenu(!root.classList.contains('menu-open')); });
    mobileMenu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 1080) setMenu(false); });
  }

  /* ------------------------------------------------------------------
     Aktiver Menüpunkt
  ------------------------------------------------------------------ */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.main-nav a'));
  if ('IntersectionObserver' in window && navLinks.length) {
    var sectionIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.id;
        navLinks.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(function (a) {
      var sec = document.querySelector(a.getAttribute('href'));
      if (sec) sectionIO.observe(sec);
    });
  }

  /* ------------------------------------------------------------------
     Reveal beim Scrollen (mit Staffelung pro Gruppe)
  ------------------------------------------------------------------ */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  var groups = new Map();
  revealEls.forEach(function (el) {
    var parent = el.parentElement;
    var i = groups.get(parent) || 0;
    el.style.setProperty('--d', (i * 0.09).toFixed(2) + 's');
    groups.set(parent, i + 1);
  });
  if ('IntersectionObserver' in window && !reduceMotion) {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        revealIO.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { revealIO.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ------------------------------------------------------------------
     Zähler
  ------------------------------------------------------------------ */
  var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
  function runCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    if (reduceMotion || target < 2) { el.textContent = target; return; }
    var start = null, dur = 1600;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(eased * target);
      if (p < 1) requestAnimationFrame(step);
    }
    el.textContent = '0';
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var countIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        runCounter(entry.target);
        countIO.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { countIO.observe(el); });
  }

  /* ------------------------------------------------------------------
     Schnee im Hero
  ------------------------------------------------------------------ */
  var canvas = document.querySelector('[data-snow]');
  if (canvas && !reduceMotion) {
    var ctx = canvas.getContext('2d');
    var flakes = [], w = 0, h = 0, dpr = 1, running = false, rafId = 0, wind = 0, windTarget = 0;

    var resize = function () {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.min(150, Math.round((w * h) / 11000));
      flakes = [];
      for (var i = 0; i < count; i++) flakes.push(makeFlake(true));
    };
    var makeFlake = function (anywhere) {
      var z = Math.random();
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -10,
        r: 0.6 + z * 2.1,
        vy: 0.25 + z * 0.9,
        phase: Math.random() * Math.PI * 2,
        amp: 0.2 + Math.random() * 0.6,
        a: 0.25 + z * 0.55
      };
    };
    var draw = function () {
      ctx.clearRect(0, 0, w, h);
      wind += (windTarget - wind) * 0.01;
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.phase += 0.012;
        f.y += f.vy;
        f.x += Math.sin(f.phase) * f.amp * 0.5 + wind * f.r * 0.4;
        if (f.y > h + 10) { flakes[i] = makeFlake(false); continue; }
        if (f.x > w + 10) f.x = -10; else if (f.x < -10) f.x = w + 10;
        ctx.beginPath();
        ctx.fillStyle = 'rgba(255,255,255,' + f.a.toFixed(3) + ')';
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = requestAnimationFrame(draw);
    };
    var start = function () { if (!running) { running = true; rafId = requestAnimationFrame(draw); } };
    var stop = function () { running = false; cancelAnimationFrame(rafId); };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', function (e) { windTarget = (e.clientX / window.innerWidth - 0.5) * 1.2; }, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries[0].isIntersecting ? start() : stop();
      }).observe(canvas);
    } else { start(); }
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
  }

  /* ------------------------------------------------------------------
     3D-Neigung der Tasse
  ------------------------------------------------------------------ */
  var tilt = document.querySelector('[data-tilt]');
  if (tilt && !reduceMotion && window.matchMedia('(hover: hover)').matches) {
    var mugImg = tilt.querySelector('.mug-img');
    tilt.addEventListener('pointermove', function (e) {
      var r = tilt.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      mugImg.style.transform = 'translate(' + (x * 16).toFixed(1) + 'px,' + (y * 10).toFixed(1) + 'px) rotate(' + (x * 2.5).toFixed(2) + 'deg)';
    });
    tilt.addEventListener('pointerleave', function () { mugImg.style.transform = ''; });
  }

  /* ------------------------------------------------------------------
     Öffnungsstatus (Zeitzone Hamburg)
  ------------------------------------------------------------------ */
  var SEASON_START = { m: 11, d: 23 };
  var SEASON_END = { m: 12, d: 30 };
  var SEASON_YEAR = 2026;
  var WEEKDAYS = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];

  function berlinNow() {
    var parts = new Intl.DateTimeFormat('de-DE', {
      timeZone: 'Europe/Berlin', year: 'numeric', month: 'numeric', day: 'numeric',
      hour: 'numeric', minute: 'numeric', hourCycle: 'h23'
    }).formatToParts(new Date());
    var o = {};
    parts.forEach(function (p) { o[p.type] = parseInt(p.value, 10); });
    var dow = new Date(Date.UTC(o.year, o.month - 1, o.day)).getUTCDay();
    return { y: o.year, m: o.month, d: o.day, min: o.hour * 60 + o.minute, dow: dow };
  }
  function hoursFor(y, m, d, dow) {
    var key = m * 100 + d;
    var start = SEASON_START.m * 100 + SEASON_START.d;
    var end = SEASON_END.m * 100 + SEASON_END.d;
    if (y !== SEASON_YEAR || key < start || key > end) return null;
    if (key === 1224 || key === 1225 || key === 1226) return null;
    if (key === 1223) return [660, 1290];
    return (dow === 0 || dow === 6) ? [660, 1290] : [720, 1260];
  }
  function fmt(min) {
    var h = Math.floor(min / 60), mm = min % 60;
    return (h < 10 ? '0' : '') + h + ':' + (mm < 10 ? '0' : '') + mm;
  }
  function addDays(t, n) {
    var dt = new Date(Date.UTC(t.y, t.m - 1, t.d + n));
    return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate(), dow: dt.getUTCDay() };
  }

  function updateStatus() {
    var now = berlinNow();
    var today = hoursFor(now.y, now.m, now.d, now.dow);
    var key = now.m * 100 + now.d;
    var shortText, longText, state;
    var beforeSeason = now.y < SEASON_YEAR || (now.y === SEASON_YEAR && key < SEASON_START.m * 100 + SEASON_START.d);
    var afterSeason = now.y > SEASON_YEAR || (now.y === SEASON_YEAR && key > SEASON_END.m * 100 + SEASON_END.d);

    if (beforeSeason) {
      state = 'closed'; shortText = 'Saisonstart 23.11.';
      longText = 'Wir starten am 23. November in die Saison.';
    } else if (afterSeason) {
      state = 'closed'; shortText = 'Saison beendet';
      longText = 'Die Saison ist vorbei. Danke für alles, bis nächsten November!';
    } else if (today && now.min >= today[0] && now.min < today[1]) {
      state = 'open'; shortText = 'Geöffnet bis ' + fmt(today[1]);
      longText = 'Jetzt geöffnet, heute bis ' + fmt(today[1]) + ' Uhr.';
    } else if (today && now.min < today[0]) {
      state = 'closed'; shortText = 'Öffnet um ' + fmt(today[0]);
      longText = 'Noch geschlossen. Heute öffnen wir um ' + fmt(today[0]) + ' Uhr.';
    } else {
      state = 'closed';
      var next = null, label = '';
      for (var i = 1; i <= 10; i++) {
        var t = addDays(now, i);
        var hrs = hoursFor(t.y, t.m, t.d, t.dow);
        if (hrs) { next = hrs; label = i === 1 ? 'morgen' : (i < 7 ? WEEKDAYS[t.dow] : t.d + '.' + t.m + '.'); if (i >= 2 && i < 7) label = 'am ' + label; break; }
      }
      if (key === 1224) {
        shortText = 'Frohe Weihnachten!';
        longText = 'Heute geschlossen. Frohe Weihnachten! Ab 27.12. sind wir wieder da.';
      } else if (key === 1225 || key === 1226) {
        shortText = 'Ab 27.12. wieder da';
        longText = 'Über die Feiertage geschlossen. Ab 27.12. sind wir wieder für euch da.';
      } else if (next) {
        shortText = 'Geschlossen · öffnet ' + label;
        longText = 'Gerade geschlossen. Wir öffnen ' + label + ' um ' + fmt(next[0]) + ' Uhr.';
      } else {
        shortText = 'Geschlossen';
        longText = 'Gerade geschlossen.';
      }
    }

    document.querySelectorAll('[data-status], [data-status-block]').forEach(function (el) {
      el.classList.toggle('is-open', state === 'open');
      el.classList.toggle('is-closed', state !== 'open');
    });
    var s = document.querySelector('[data-status-text]'); if (s) s.textContent = shortText;
    var l = document.querySelector('[data-status-long]'); if (l) l.textContent = longText;
    var th = document.querySelector('[data-today-hours]');
    if (th) th.textContent = today ? fmt(today[0]) + ' – ' + fmt(today[1]) + ' Uhr' : 'geschlossen';

    document.querySelectorAll('.hours-table tr').forEach(function (tr) {
      tr.classList.toggle('is-today', parseInt(tr.getAttribute('data-day'), 10) === now.dow && !beforeSeason && !afterSeason);
    });
  }
  updateStatus();
  setInterval(updateStatus, 60000);

  /* ------------------------------------------------------------------
     Dialoge (Impressum, Datenschutz, Bildnachweis)
  ------------------------------------------------------------------ */
  document.querySelectorAll('[data-dialog-open]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var dlg = document.getElementById(btn.getAttribute('data-dialog-open'));
      if (dlg && typeof dlg.showModal === 'function') dlg.showModal();
    });
  });
  document.querySelectorAll('dialog').forEach(function (dlg) {
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg || e.target.closest('[data-dialog-close]')) dlg.close();
    });
  });
})();
