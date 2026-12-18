// The home page's content: everything below the story. A classic script, separate from the 3D
// story (immersive.js), so all of it still works on phones without WebGL or if the story can't load.
(function () {
'use strict';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const story = document.getElementById('story');
const storyRange = () => story.offsetHeight - innerHeight;
// If the 3D story hasn't started after 8 seconds (a very slow connection), show the static first screen.
const root = document.documentElement;
if (!root.classList.contains('no3d')) setTimeout(() => { if (!root.classList.contains('ready3d')) root.classList.add('no3d'); }, 8000);

// ---------- waitlist form (posts to the Google Sheet, then the thank-you page)
document.querySelectorAll('form[data-waitlist]').forEach((f) => f.addEventListener('submit', (e) => {
  e.preventDefault();
  const btn = f.querySelector('button'); btn.disabled = true; btn.textContent = 'Sending…';
  f.querySelector('input[name=page]').value = '/';
  fetch(f.action, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(new FormData(f)) })
    .then(() => { location.href = '/thanks'; }).catch(() => f.submit());
}));

// ---------- the visiting butterfly, like the app's waiting butterfly: once you're past the story it
// flies in, drifts slowly (tilting toward where it's going) and settles on something you can tap, first
// the "Get the app" button. After a while it moves to another visible spot. Tapping it goes to the app.
// Reduce Motion: it simply rests on the header button.
const visitor = document.querySelector('.bfly.visitor');
if (visitor) {
  const pill = document.querySelector('.bar .pill');
  const inView = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.top > 60 && r.bottom < innerHeight - 20; };
  const perches = () => [...document.querySelectorAll('[data-perch]')].filter((el) => el === pill || inView(el));
  const sz = () => visitor.offsetWidth;
  // It sits on a corner, not over the words: the top-right one, or the top-left one if that's off-screen.
  const seat = (el) => {
    const r = el.getBoundingClientRect(), w = sz();
    let px = r.right - w * 0.36;
    // phones: the menu button sits right of "Get the app", so use the button's left corner
    if (px + w > innerWidth - 4 || (el === pill && innerWidth <= 860)) px = r.left - w * 0.64;
    return [px, Math.max(2, r.top - w * 0.62)];
  };
  const ease = (k) => 0.5 - Math.cos(Math.PI * k) / 2;
  let state = 'away', x = -90, y = innerHeight * 0.4, legs = [], from = [0, 0], to = [0, 0], t0 = 0, dur = 1, perch = null, until = 0, tilt = 0, seen = false;
  const content = () => scrollY > storyRange() + innerHeight * 0.6;
  const startLeg = (now) => {
    const leg = legs.shift();
    from = [x, y]; t0 = now; dur = 3800 + Math.random() * 1200;
    if (leg === 'perch') { to = null; dur = 3200 + Math.random() * 800; }
    else to = leg;
  };
  const plan = (now, first) => {
    const choices = perches().filter((el) => el !== perch);
    perch = first || !choices.length ? pill : choices[Math.floor(Math.random() * choices.length)];
    const wx = innerWidth * (0.25 + Math.random() * 0.5), wy = innerHeight * (0.25 + Math.random() * 0.4);
    legs = [[wx, wy], 'perch']; state = 'flying'; startLeg(now);
  };
  const step = (now) => {
    const want = content();
    if (reduce) {
      if (want) { [x, y] = seat(pill); state = 'perched'; }
      visitor.style.opacity = want ? '1' : '0';
    } else if (state === 'away') {
      if (want) {
        x = Math.random() < 0.5 ? -80 : innerWidth + 30; y = innerHeight * (0.3 + Math.random() * 0.3);
        plan(now, !seen); seen = true;
      }
    } else if (state === 'flying' || state === 'leaving') {
      const k = Math.min(1, (now - t0) / dur), e = ease(k);
      const dest = to || seat(perch);
      const nx = from[0] + (dest[0] - from[0]) * e, ny = from[1] + (dest[1] - from[1]) * e - Math.sin(Math.PI * e) * 60 + Math.sin(now / 420) * 6 * (1 - k * k);
      tilt += ((nx > x ? 1 : -1) * 12 - tilt) * 0.04;
      x = nx; y = ny;
      if (k >= 1) {
        if (state === 'leaving') state = 'away';
        else if (legs.length) startLeg(now);
        else { state = 'perched'; until = now + 18000 + Math.random() * 9000; }
      }
      if (state === 'flying' && !want) { legs = []; from = [x, y]; to = [x < innerWidth / 2 ? -100 : innerWidth + 60, y - 120]; t0 = now; dur = 2600; state = 'leaving'; }
    } else if (state === 'perched') {
      [x, y] = seat(perch); tilt *= 0.9;
      if (!want) { from = [x, y]; to = [x < innerWidth / 2 ? -100 : innerWidth + 60, y - 120]; t0 = now; dur = 2600; state = 'leaving'; }
      else if (now > until || (perch !== pill && !inView(perch))) plan(now, false);
    }
    visitor.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(state === 'perched' ? 0 : tilt).toFixed(1)}deg)`;
    if (!reduce) visitor.style.opacity = state === 'away' ? '0' : '1';
    visitor.classList.toggle('resting', state === 'perched');
    visitor.classList.toggle('on', state === 'perched');
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ---------- numbers count up when they come into view
const fmtN = (n, f) => f === 'lakh' ? (n / 100000).toFixed(1).replace(/\.0$/, '') : f === 'in' ? Math.round(n).toLocaleString('en-IN') : String(Math.round(n));
const counters = document.querySelectorAll('.count');
if ('IntersectionObserver' in window && !reduce) {
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    const el = e.target, to = +el.dataset.to, f = el.dataset.format, t0 = performance.now();
    const tick = (now) => { const k = Math.min(1, (now - t0) / 1600); el.textContent = fmtN(to * (1 - Math.pow(1 - k, 3)), f); if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }), { threshold: 0.5 });
  counters.forEach((el) => io.observe(el));
}

// ---------- the 20-second check-in: one question at a time; stays in the browser, nothing is sent
const ci = document.querySelector('.checkin');
if (ci) {
  const qs = [...ci.querySelectorAll('.q')], out = ci.querySelector('.result'), step = ci.querySelector('.ci-step'), answers = [];
  const go = (k) => {
    qs.forEach((q, i) => q.classList.toggle('on', i === k));
    if (step) step.textContent = k < qs.length ? `Question ${k + 1} of ${qs.length}` : 'Your suggestion';
    ci.style.setProperty('--p', (Math.min(k, qs.length) / qs.length).toFixed(3));
  };
  ci.classList.add('js'); go(0);
  qs.forEach((q, i) => q.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
    q.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
    answers[i] = +b.dataset.v;
    setTimeout(() => {
      if (i < qs.length - 1) { go(i + 1); qs[i + 1].querySelector('button').focus({ preventScroll: true }); return; }
      const avg = answers.reduce((a, v) => a + v, 0) / qs.length;
      out.innerHTML = (avg >= 3.3
        ? '<strong>Keep the small rituals going.</strong> A date night or a long walk this week keeps the good going.'
        : avg >= 2.3
          ? '<strong>Try one unhurried talk this week.</strong> Thirty minutes, phones away, can reset a lot. ShaadiOS nudges you to have it.'
          : '<strong>A confidential talk can help.</strong> A counsellor is a strong first step, and the ShaadiOS concierge can point you to the right person, whenever you&rsquo;re ready.')
        + '<br><button type="button" class="again">Try again</button>';
      go(qs.length); out.classList.add('on');
      out.querySelector('.again').addEventListener('click', () => {
        out.classList.remove('on'); answers.length = 0;
        qs.forEach((x) => x.querySelectorAll('button').forEach((y) => y.classList.remove('on')));
        go(0); qs[0].querySelector('button').focus({ preventScroll: true });
      });
    }, reduce ? 0 : 320);
  })));
}

// ---------- where are you right now: five chapters as one overlapping deck of photo cards. A tab, a card
// behind, the arrows, the arrow keys or a swipe brings a chapter to the front. While it's on screen the
// deck turns by itself every few seconds, until someone picks a chapter (never with Reduce Motion).
const chx = document.querySelector('.chx');
if (chx) {
  const tabs = [...chx.querySelectorAll('[role=tab]')], panels = [...chx.querySelectorAll('[role=tabpanel]')];
  const cards = [...chx.querySelectorAll('.deck .card')], deck = chx.querySelector('.deck'), n = cards.length;
  let cur = 0, auto = !reduce, timer = null, seen = false;
  const place = () => cards.forEach((c, i) => {
    let d = i - cur;
    if (d > n / 2) d -= n; else if (d < -n / 2) d += n;   // the nearest way round, so the deck stays balanced
    c.style.setProperty('--d', d); c.style.setProperty('--ad', Math.abs(d));
    c.style.zIndex = String(10 - Math.abs(d));
    c.classList.toggle('on', d === 0);
  });
  const show = (k, focus) => {
    cur = (k + n) % n;
    tabs.forEach((t, i) => { t.setAttribute('aria-selected', String(i === cur)); t.tabIndex = i === cur ? 0 : -1; });
    panels.forEach((p, i) => { p.hidden = i !== cur; p.classList.toggle('in', i === cur && !reduce); });
    place();
    if (focus) tabs[cur].focus();
  };
  const stop = () => { auto = false; clearInterval(timer); };
  const run = () => { clearInterval(timer); if (auto && seen) timer = setInterval(() => show(cur + 1), 4200); };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => { stop(); show(i); });
    t.addEventListener('keydown', (e) => {
      const k = { ArrowRight: cur + 1, ArrowDown: cur + 1, ArrowLeft: cur - 1, ArrowUp: cur - 1, Home: 0, End: n - 1 }[e.key];
      if (k === undefined) return;
      e.preventDefault(); stop(); show(k, true);
    });
  });
  // swipe left or right on the deck (vertical scrolling still works: touch-action pan-y)
  let sx = null, sy = 0, swiped = false;
  cards.forEach((c, i) => c.addEventListener('click', () => { if (!swiped && i !== cur) { stop(); show(i); } }));
  chx.querySelector('.dk-prev').addEventListener('click', () => { stop(); show(cur - 1); });
  chx.querySelector('.dk-next').addEventListener('click', () => { stop(); show(cur + 1); });
  deck.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; });
  deck.addEventListener('pointerup', (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      stop(); show(cur + (dx < 0 ? 1 : -1));
      swiped = true; setTimeout(() => { swiped = false; }, 0);   // the click that ends a swipe isn't a pick
    }
  });
  deck.addEventListener('pointercancel', () => { sx = null; });
  chx.addEventListener('mouseenter', () => clearInterval(timer));
  chx.addEventListener('mouseleave', run);
  if ('IntersectionObserver' in window) new IntersectionObserver((es) => { seen = es[0].isIntersecting; run(); }, { threshold: 0.45 }).observe(chx);
  show(0);
}

// ---------- the time now in the five countries (day or night)
const clocks = [...document.querySelectorAll('.clocks li[data-tz]')];
const tick = () => clocks.forEach((li) => {
  try {
    const tz = li.dataset.tz, now = new Date(), tm = li.querySelector('.tm');
    const [hm, ap] = now.toLocaleTimeString('en-IN', { timeZone: tz, hour: 'numeric', minute: '2-digit', hour12: true })
      .replace(/\s?([ap])\.?m\.?/i, (m, x) => ' ' + x.toLowerCase() + 'm').split(' ');
    tm.textContent = hm;                                   // "4:41", then a small "pm"
    if (ap) { const s = document.createElement('small'); s.textContent = ap; tm.appendChild(s); }
    const h = +now.toLocaleString('en-GB', { timeZone: tz, hour: '2-digit', hour12: false });
    li.classList.toggle('night', h < 6 || h >= 19);
  } catch (e) { /* very old browsers: the city names stay */ }
});
if (clocks.length) { tick(); setInterval(tick, 30000); }

// ---------- content fades up as it scrolls in
if ('IntersectionObserver' in window && !reduce) {
  const els = document.querySelectorAll('#content .block > *, #content .foot');
  const ro = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  els.forEach((el) => { el.classList.add('rv'); ro.observe(el); });
}

// ---------- sneak peek: real app screens, one after another while it's on screen (pauses on hover)
const peek = document.querySelector('.peek');
if (peek) {
  const shots = [...peek.querySelectorAll('.scr img')], dots = [...peek.querySelectorAll('.peek-dots button')], cap = peek.querySelector('.peek-cap');
  let cur = 0, timer = null, hover = false, seen = false;
  const show = (k) => {
    cur = (k + shots.length) % shots.length;
    shots.forEach((im, i) => im.classList.toggle('on', i === cur));
    dots.forEach((d, i) => { if (i === cur) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
    cap.innerHTML = shots[cur].dataset.cap;
  };
  const run = () => { clearInterval(timer); if (!reduce && seen && !hover) timer = setInterval(() => show(cur + 1), 3800); };
  dots.forEach((d, i) => d.addEventListener('click', () => { show(i); run(); }));
  peek.addEventListener('mouseenter', () => { hover = true; run(); });
  peek.addEventListener('mouseleave', () => { hover = false; run(); });
  if ('IntersectionObserver' in window) new IntersectionObserver((es) => { seen = es[0].isIntersecting; run(); }, { threshold: 0.3 }).observe(peek);
}
})();
