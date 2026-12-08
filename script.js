(function () {
  'use strict';
var started = Date.now(), loaderDone = false;
function hideLoader() {
  if (loaderDone) return;
  loaderDone = true;
  var wait = Math.max(0, 280 - (Date.now() - started));
    setTimeout(function () { document.body.classList.add('ready'); }, wait);
}
if (document.readyState !== 'loading') hideLoader();
else document.addEventListener('DOMContentLoaded', hideLoader);
  setTimeout(hideLoader, 900);
var items = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
}
});
}, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el, i) {
      el.style.transitionDelay = (Math.min(i % 4, 3) * 60) + 'ms';
      io.observe(el);
});
} else {
    items.forEach(function (el) { el.classList.add('in'); });
}
var wipe = document.getElementById('wipe');
  document.querySelectorAll('a[data-nav]').forEach(function (link) {
    link.addEventListener('click', function (ev) {
var hash = link.getAttribute('href');
var target = hash && hash.length > 1 ? document.querySelector(hash) : null;
if (!target) return;
      ev.preventDefault();
var x = ev.clientX || window.innerWidth / 2;
var y = ev.clientY || window.innerHeight / 2;
var reach = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      ) * 2.2;
      wipe.style.width = reach + 'px';
      wipe.style.height = reach + 'px';
      wipe.style.left = x + 'px';
      wipe.style.top = y + 'px';
      wipe.classList.remove('run');
      void wipe.offsetWidth;
      wipe.classList.add('run');
      setTimeout(function () {
        target.scrollIntoView({ behavior: 'auto', block: 'start' });
}, 330);
      setTimeout(function () { wipe.classList.remove('run'); }, 780);
});
});
if ('serviceWorker' in navigator) {
    var swReloading = false;
    var swHadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      /* a new version just took over: reload once so the page runs the new files */
      if (swReloading || !swHadController) return;
      swReloading = true;
      location.reload();
    });
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(function () {});
});
}
var tBtn = document.getElementById('themeToggle');
function curTheme() { return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }
function paintBtn() {
if (!tBtn) return;
var dark = curTheme() === 'dark';
    tBtn.setAttribute('aria-pressed', dark ? 'true' : 'false');
    tBtn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    tBtn.title = dark ? 'Light mode' : 'Dark mode';
}
if (tBtn) {
    paintBtn();
    tBtn.addEventListener('click', function () {
var next = curTheme() === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
      paintBtn();
});
if (window.matchMedia) {
var mq = window.matchMedia('(prefers-color-scheme: dark)');
var onMq = function (e) {
var stored = null;
        try { stored = localStorage.getItem('theme'); } catch (err) {}
if (!stored) { document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light'); paintBtn(); }
};
if (mq.addEventListener) mq.addEventListener('change', onMq);
else if (mq.addListener) mq.addListener(onMq);
}
}
var cassette = document.getElementById('cassette');
var status = document.getElementById('csStatus');
if (!cassette) return;
var BASE = 'audio/';
var AUDIO_V = '?v=4';
var AYAT = ['001001', '002124', '002125', '002126', '002127', '002128',
              '002129', '002130', '002131', '002132', '002133', '002134'];
var BASMALA = 'بسم الله الرحمن الرحيم';
var idx = 0;
var audio = null;
var loading = false;
function say(text) { if (status) status.textContent = text; }
function trackLabel() {
if (AYAT[idx] === '001001') return BASMALA;
return 'آية ' + String(parseInt(AYAT[idx].slice(3), 10));
}
function fail() {
    loading = false;
    cassette.classList.remove('playing');
    cassette.setAttribute('aria-pressed', 'false');
    say('مش قادر أجيب الصوت دلوقتي، جرب تاني · Audio could not load, try again');
}
function ensureAudio() {
if (audio) return audio;
    audio = document.getElementById('reciter');
if (!audio) return null;
    audio.addEventListener('playing', function () {
      loading = false;
      cassette.classList.add('playing');
      cassette.setAttribute('aria-pressed', 'true');
      say('بتشتغل الآن · ' + trackLabel() + ' · Now playing');
});
    audio.addEventListener('pause', function () {
if (audio.ended) return;
      cassette.classList.remove('playing');
      cassette.setAttribute('aria-pressed', 'false');
      say('متوقفة · ' + trackLabel() + ' · Paused');
});
    audio.addEventListener('waiting', function () { say('بتحمّل… · Loading…'); });
    audio.addEventListener('ended', function () {
if (idx < AYAT.length - 1) {
        idx += 1;
        audio.src = BASE + AYAT[idx] + '.mp3' + AUDIO_V;
var p = audio.play();
if (p && p.catch) p.catch(fail);
} else {
        cassette.classList.remove('playing');
        cassette.setAttribute('aria-pressed', 'false');
        say('خلصت التلاوة · سورة البقرة ١٢٤–١٣٤ · Finished');
        idx = 0;
        audio.src = BASE + AYAT[0] + '.mp3' + AUDIO_V;
}
});
    audio.addEventListener('error', fail);
    audio.src = BASE + AYAT[0] + '.mp3' + AUDIO_V;
return audio;
}
function toggle() {
var a = ensureAudio();
if (!a) return;
if (a.paused) {
if (loading) return;
      loading = true;
      say('بتحمّل… · Loading…');
var p = a.play();
if (p && p.then) { p.then(function () { loading = false; }).catch(fail); }
else { loading = false; }
} else {
      a.pause();
}
}
  cassette.addEventListener('click', toggle);
})();
