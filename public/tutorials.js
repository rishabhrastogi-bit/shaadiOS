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
  addEventListener('hashchange', function () { open(location.hash.slice(1), true); });
  open(location.hash.slice(1), !!location.hash, true);
})();
