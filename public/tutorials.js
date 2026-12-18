// Tutorials: tap through each how-to on the phone (shaadios.app/tutorials). Written by site-tools/tutorials.py.
// Without JavaScript every tutorial and step is listed, each with its first screen.
(function () {
  'use strict';
  var page = document.querySelector('.tut-page'); if (!page) return;
  page.classList.add('js');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var arts = [].slice.call(page.querySelectorAll('.tut'));
  var cards = [].slice.call(page.querySelectorAll('.tc'));
  var chips = [].slice.call(page.querySelectorAll('.tf button'));
  arts.forEach(function (a) {
    var steps = [].slice.call(a.querySelectorAll('.ts li')), imgs = [].slice.call(a.querySelectorAll('.tp-scr img'));
    var spot = a.querySelector('.tp-spot'), count = a.querySelector('.tp-n'), prev = a.querySelector('.tp-prev'), next = a.querySelector('.tp-next');
    var cur = 0;
    function go(k) {
      cur = Math.max(0, Math.min(steps.length - 1, k));
      var d = steps[cur].dataset;
      imgs.forEach(function (im, i) { im.classList.toggle('on', i === +d.scr); });
      spot.style.setProperty('--x', d.x + '%'); spot.style.setProperty('--y', d.y + '%');
      spot.classList.toggle('wide', d.wide === '1');
      if (!reduce) { spot.classList.remove('tap'); void spot.offsetWidth; spot.classList.add('tap'); }
      steps.forEach(function (li, i) {
        li.classList.toggle('on', i === cur);
        if (i === cur) li.firstChild.setAttribute('aria-current', 'step'); else li.firstChild.removeAttribute('aria-current');
      });
      count.textContent = 'Step ' + (cur + 1) + ' of ' + steps.length;
      prev.disabled = cur === 0;
      next.textContent = cur === steps.length - 1 ? 'Start again' : 'Next';
    }
    steps.forEach(function (li, i) { li.firstChild.addEventListener('click', function () { go(i); }); });
    prev.addEventListener('click', function () { go(cur - 1); });
    next.addEventListener('click', function () { go(cur === steps.length - 1 ? 0 : cur + 1); });
    a.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { go(cur + 1); e.preventDefault(); }
      else if (e.key === 'ArrowLeft') { go(cur - 1); e.preventDefault(); }
    });
    a.goStep = go; go(0);
  });
  // Which tutorial shows: from the address (#slug), a card, or the first one.
  function open(slug, scroll, instant) {
    var a = arts.filter(function (x) { return x.id === slug; })[0] || arts[0];
    arts.forEach(function (x) { x.classList.toggle('on', x === a); });
    cards.forEach(function (c) { c.classList.toggle('on', c.getAttribute('href') === '#' + a.id); });
    a.goStep(0);
    if (scroll) {
      // Arriving from a link (/tutorials#slug): jump straight there. The site scrolls smoothly (style.css),
      // so switch that off for the jump. A tap on a card scrolls smoothly, unless Reduce Motion is on.
      var root = document.documentElement, was = root.style.scrollBehavior, jump = instant || reduce;
      if (jump) root.style.scrollBehavior = 'auto';
      a.scrollIntoView({ behavior: jump ? 'auto' : 'smooth', block: 'start' });
      root.style.scrollBehavior = was;
      a.focus({ preventScroll: true });
    }
  }
  cards.forEach(function (c) {
    c.addEventListener('click', function (e) {
      e.preventDefault();
      history.replaceState(null, '', c.getAttribute('href'));
      open(c.getAttribute('href').slice(1), true);
    });
  });
  chips.forEach(function (b) {
    b.addEventListener('click', function () {
      chips.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      var t = b.dataset.topic;
      cards.forEach(function (c) { c.hidden = t !== 'all' && c.dataset.topic !== t; });
    });
  });
  // Someone who tapped a family on the home page's switch sees that family's how-tos first, and the first of
  // them open (remembered in this browser only; FIRST in site-tools/tutorials.py).
  var FIRST = {"married:no":["today","only-me","add-in-words","look","find-help"],"married:expecting":["add-in-words","today","only-me","find-help","look"],"married:yes":["add-in-words","photos","today","only-me","find-help","expenses"],"together:no":["today","add-in-words","only-me","look","find-help"],"together:expecting":["add-in-words","today","only-me","find-help","look"],"together:yes":["photos","add-in-words","today","only-me","find-help"],"twohomes:yes":["custody","change-a-day","expenses","messages","photos","only-me"],"separated:no":["find-help","today","only-me","look","add-in-words"],"separated:expecting":["find-help","add-in-words","today","only-me","look"],"widowed:no":["find-help","today","look","add-in-words","only-me"],"widowed:expecting":["find-help","add-in-words","today","only-me","look"],"widowed:yes":["add-in-words","photos","find-help","today","only-me"],"single:yes":["add-in-words","photos","find-help","today","only-me"],"single:expecting":["add-in-words","find-help","today","only-me","look"]}, fam = '';
  try { fam = localStorage.getItem('shaadios.family') || ''; } catch (e) {}
  if (FIRST[fam]) {
    var grid = page.querySelector('.tgrid'), list = page.querySelector('.tut-list');
    FIRST[fam].slice().reverse().forEach(function (slug) {
      cards.forEach(function (c) { if (c.getAttribute('href') === '#' + slug) grid.insertBefore(c, grid.firstChild); });
      arts.forEach(function (a) { if (a.id === slug) list.insertBefore(a, list.firstChild); });
    });
    cards = [].slice.call(page.querySelectorAll('.tc'));
    arts = [].slice.call(page.querySelectorAll('.tut'));
  }
  addEventListener('hashchange', function () { open(location.hash.slice(1), true); });
  open(location.hash.slice(1), !!location.hash, true);
})();
