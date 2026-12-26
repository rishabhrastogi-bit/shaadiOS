/* ShaadiOS on the website: the app's Today screen for every kind of family, and the switch that shows them
   (home page "Every kind of family", /features). Copied to /appphone.js by site-tools/appphone.py.

   Drawn from the app's own code, so it looks and reads like the app: mobile/src/app/(tabs)/index.tsx (Today),
   components/calm.tsx, app-header.tsx, week-strip.tsx, quick-log.tsx, day-list.tsx, tab-bar.tsx,
   (tabs)/_layout.tsx, lib/profile.tsx (WASH: each situation's colour; who can share), lib/entries.ts (quick
   buttons), lib/day-items.ts (colours), lib/read-picker.ts + content/reads.ts (which reads each family gets).
   The people and plans are samples; the labels, colours, buttons and tabs are the app's. When Today changes
   in the app, change it here too.

   Visitors look around freely: the switch never asks which family is theirs. A tap is remembered in this
   browser only (localStorage), so Tutorials can show that family's how-tos first. */
(function () {
  'use strict';

  // ---- the app's colours
  var WASH = { married: '#FCEEF1', soon: '#EEF6EE', divorcedParent: '#F3EEF9', divorced: '#EDF3F9', widowed: '#F0F1F5', single: '#FCF1E8' };
  var STORY_TINTS = ['#FDE3DA', '#E6F2EA', '#EEE7F8', '#FFF1DE', '#E3EEF8'];
  var MINE = '#E0913A', KID = ['#4A7FD6', '#D9547E'];

  // ---- quick buttons (lib/entries.ts); a third item marks the ones that open a tool (shown with ›)
  var US = [['☀️', 'Good day'], ['💛', 'Grateful moment'], ['🌹', 'Date night'], ['😄', 'Laughed together'], ['💬', 'Deep talk'], ['🎁', 'Small surprise'], ['🌧️', 'Feeling distant'], ['⛈️', 'Had a fight']];
  var PARENTING = [['🤝', 'Handover done', 1], ['🏠', 'Kids with me'], ['⏰', 'Visit / call missed', 1], ['💳', 'Add expense', 1], ['🤒', 'Kid unwell'], ['🩺', 'Doctor visit'], ['🏫', 'School event'], ['🌟', 'Milestone']];
  // taken off in the samples of people on their own (see the quick buttons in today())
  var OFF_SOLO = ['Date night', 'Laughed together', 'Feeling distant', 'Had a fight', 'Handover done', 'Kids with me', 'Visit / call missed', 'Add expense'];

  // ---- the families on the switch: the app's situations (components/situation-picker.tsx) and the children
  // answers each allows. New chapter is the app's "Separated / Divorced" (the gentler name its reads use), and
  // with children it is Co-parenting; a single parent always has children or a baby on the way.
  // dot: a deeper tone of the wash, so the tab shows its colour.
  var FAMILIES = [
    { id: 'married', label: 'Married', st: 'married', kids: ['no', 'expecting', 'yes'], dot: '#E39BAA' },
    { id: 'together', label: 'In a relationship', st: 'soon', kids: ['no', 'expecting', 'yes'], dot: '#86BC92' },
    { id: 'twohomes', label: 'Co-parenting', st: 'divorcedParent', kids: ['yes'], dot: '#AE95D9' },
    { id: 'separated', label: 'New chapter', st: 'divorced', kids: ['no', 'expecting'], dot: '#8AAED8' },
    { id: 'widowed', label: 'Widowed', st: 'widowed', kids: ['no', 'expecting', 'yes'], dot: '#A3AAC2' },
    { id: 'single', label: 'Single parent', st: 'single', kids: ['yes', 'expecting'], dot: '#EDAA78' }
  ];
  var KIDS = [['no', 'Not yet'], ['expecting', 'On the way'], ['yes', 'Yes']];

  // ---- reads the app picks for each family (titles and minutes from mobile/src/content/reads.ts)
  var READS = {
    'keep-dating': ['Keep making time for just the two of you', 2],
    'small-kindnesses': ['Small daily kindnesses beat big gestures', 2],
    'prepare-as-a-couple': ['Prepare your relationship for the baby, too', 3],
    'early-bond': ['Your baby’s first relationship is already starting', 2],
    'stay-partners': ['Stay partners, not just parents', 3],
    'play-matters': ['Play isn’t wasted time', 2],
    'more-than-wedding': ['The wedding is a day. The marriage is the life', 2],
    'big-talks-early': ['Have the big talks before life decides for you', 3],
    'antenatal-checkups': ['Regular check-ups are one of the best gifts for you and your baby', 2],
    'family-is-family': ['A loving home is what makes a family', 2],
    'agree-out-loud': ['Say the big things out loud', 2],
    'two-homes-basics': ['Co-parenting: one set of basics', 2],
    'love-both': ['Let your child love you both, freely', 2],
    'rebuild-basics': ['Start with sleep, food and a walk', 2],
    'before-dating-again': ['There’s no deadline for being ready again', 2],
    'continuing-bonds': ['Love doesn’t end, and you don’t have to let go', 2],
    'let-people-help': ['Let people help, and tell them how', 2],
    'child-needs-steady': ['One steady, loving adult can change a child’s life', 2],
    'build-your-village': ['Every parent needs a village, so build yours', 2],
    'routines-help': ['Simple routines make busy days lighter', 2]
  };

  // ---- sample people and days. items: [Only me 'p' or Shared 's', colour, title, line under it, theirs to open (›)]
  // (lib/day-items.ts: own plans are orange, a child's plans take the child's colour; the line names who is
  // doing it when it isn't you, then the child, the time and the place). up: the first Insights card
  // [key, icon, text, days ahead]; school: a school event today becomes the big line.
  var CHECKUP = ['s', MINE, 'Check-up', '11:00 am · City Hospital', 1];
  var SAMPLE = {
    married: { me: 'Ananya', partner: 'Rohan', marks: '0101101',
      no: { items: [['p', MINE, 'Yoga', '7:00 am–8:00 am', 1], ['s', MINE, 'Dinner with the family', '8:00 pm', 1]], up: ['d-anniversary', '🎁', 'Anniversary', 7], reads: ['keep-dating', 'small-kindnesses'], logged: 12 },
      expecting: { items: [['p', MINE, 'Yoga', '7:00 am–8:00 am', 1], CHECKUP], up: ['d-anniversary', '🎁', 'Anniversary', 12], reads: ['prepare-as-a-couple', 'early-bond'], logged: 9 },
      yes: { school: 'Sports day', items: [['p', MINE, 'Yoga', '7:00 am–8:00 am', 1], ['s', KID[0], 'Sports day', 'Aarav · 9:00 am', 1], ['s', KID[1], 'Swimming', 'Rohan & Diya · 4:00 pm', 0]], up: ['d-aarav', '🎁', 'Aarav’s birthday', 5], reads: ['stay-partners', 'play-matters'], logged: 8, schoolDays: 9 } },
    together: { me: 'Kavya', partner: 'Arjun', marks: '1010110',
      no: { items: [['p', MINE, 'Gym', '7:00 am', 1], ['s', MINE, 'See the wedding venue', 'Arjun · 5:00 pm', 0]], up: ['d-wedding', '🎁', 'Our wedding', 24], reads: ['more-than-wedding', 'big-talks-early'], logged: 10 },
      expecting: { items: [['p', MINE, 'Prenatal yoga', '8:00 am', 1], CHECKUP], up: ['d-arjun', '🎁', 'Arjun’s birthday', 9], reads: ['prepare-as-a-couple', 'antenatal-checkups'], logged: 7 },
      yes: { items: [['p', MINE, 'Gym', '7:00 am', 1], ['s', KID[0], 'Swimming', 'Arjun & Ishaan · 4:00 pm', 0]], up: ['d-ishaan', '🎁', 'Ishaan’s birthday', 11], reads: ['family-is-family', 'agree-out-loud'], logged: 6, schoolDays: 9 } },
    twohomes: { me: 'Neha', partner: 'Ravi', marks: '1101011',
      yes: { items: [['p', MINE, 'Yoga', '7:00 am–8:00 am', 1], ['s', KID[0], 'Swimming', 'Kabir · 4:00 pm', 1], ['s', KID[1], 'Dance class', 'Tara · 5:30 pm', 1]], reads: ['two-homes-basics', 'love-both'], logged: 11, schoolDays: 9 } },
    separated: { me: 'Meera', marks: '0110100',
      no: { items: [['p', MINE, 'Yoga', '7:00 am–8:00 am', 1], ['p', MINE, 'Lunch with Nisha', '1:00 pm', 1]], up: ['d-mum', '🎁', 'Mum’s birthday', 9], reads: ['rebuild-basics', 'before-dating-again'], logged: 6 },
      expecting: { items: [CHECKUP, ['p', MINE, 'Lunch with Nisha', '1:00 pm', 1]], up: ['d-mum', '🎁', 'Mum’s birthday', 9], reads: ['antenatal-checkups', 'early-bond'], logged: 5 } },
    widowed: { me: 'Sunita', marks: '1001010',
      no: { items: [['p', MINE, 'Morning walk', '7:00 am', 1], ['p', MINE, 'Tea with Kamla aunty', '5:00 pm', 1]], up: ['d-ritu', '🎁', 'Ritu’s birthday', 9], reads: ['continuing-bonds', 'let-people-help'], logged: 5 },
      expecting: { items: [CHECKUP, ['p', MINE, 'Morning walk', '7:00 am', 1]], up: ['d-ritu', '🎁', 'Ritu’s birthday', 9], reads: ['antenatal-checkups', 'let-people-help'], logged: 4 },
      yes: { school: 'Annual day', own: [['📚', 'Homework done'], ['🌙', 'Story time']], items: [['p', MINE, 'Morning walk', '7:00 am', 1], ['s', KID[0], 'Annual day', 'Rhea · 10:00 am', 1]], up: ['d-rhea', '🎁', 'Rhea’s birthday', 6], reads: ['child-needs-steady', 'continuing-bonds'], logged: 5, schoolDays: 9 } },
    single: { me: 'Priya', marks: '0111010',
      yes: { school: 'Sports day', own: [['🍱', 'Tiffin packed'], ['📚', 'Homework done']], items: [['s', KID[0], 'Sports day', 'Vihaan · 9:00 am', 1], ['s', KID[1], 'Swimming', 'Anvi · 4:00 pm', 1]], up: ['d-anvi', '🎁', 'Anvi’s birthday', 6], reads: ['build-your-village', 'routines-help'], logged: 7, schoolDays: 9 },
      expecting: { items: [CHECKUP, ['p', MINE, 'Call with Mum', '7:00 pm', 1]], up: ['d-mum', '🎁', 'Mum’s birthday', 9], reads: ['antenatal-checkups', 'build-your-village'], logged: 4 } }
  };

  // ---- what ShaadiOS does for each family, beside the phone (every line checked against the app)
  var GETTING_READY = { h: 'Getting ready for your little one', li: ['Reads for the months ahead, picked for the two of you', 'Check-ups and plans on one calendar, Only me or Shared', 'A weekly check-in for the two of you'], go: ['add-in-words', 'See how to add a plan'] };
  var KIDS_TAB = 'A Parenting tab for school, health and the kids’ plans';
  var SUPPORT = 'A real person on our team in Support, whenever you want one';
  var PANEL = {
    married: {
      no: { h: 'Stay close through the busy years', li: ['A weekly check-in: six questions, two minutes, and you only see where you both feel good', 'One plan for the week, each thing Only me until you share it', 'Birthdays and the anniversary, counted down on Today'], go: ['today', 'See how Today works'] },
      expecting: GETTING_READY,
      yes: { h: 'Run the family day, together', li: [KIDS_TAB, 'Who’s doing each plan, and only they get the reminder', 'Snap a school circular, check the dates, and they’re on the calendar'], go: ['add-in-words', 'See how to add a plan'] } },
    together: {
      no: { h: 'Build the habits before the big day', li: ['A quiet check-in before the big day', 'Plans in everyday words, on one calendar', 'Countdowns to the dates that matter'], go: ['add-in-words', 'See how to add a plan'] },
      expecting: GETTING_READY,
      yes: { h: 'One plan for the kids, and for you two', li: [KIDS_TAB, 'A weekly check-in for the two of you', 'Each plan Only me until you choose to share it'], go: ['only-me', 'See how sharing works'] } },
    twohomes: {
      yes: { h: 'Raising the kids as co-parents', li: ['One calendar: who has the kids, handovers and change requests', 'Shared expenses, settled by UPI', 'Messages that can’t be edited or deleted, with Help me write'], go: ['custody', 'See how to set up the schedule'] } },
    separated: {
      no: { h: 'Gentle support for your next chapter', li: ['How are you, really? Talk it through with Alter Ego, privately', 'Documents kept in a private vault', SUPPORT], go: ['find-help', 'See how to find help'] },
      expecting: { h: 'Gentle support, and help getting ready', li: ['Reads for the months ahead, at your own pace', 'Alter Ego to talk things through, privately', SUPPORT], go: ['find-help', 'See how to find help'] } },
    widowed: {
      no: { h: 'Care and support, at your own pace', li: ['Alter Ego to talk to, any time, privately', 'Reads written with care, for your own pace', SUPPORT], go: ['find-help', 'See how to find help'] },
      expecting: { h: 'Care and support, at your own pace', li: ['Reads for the months ahead, written with care', 'Alter Ego to talk to, any time, privately', SUPPORT], go: ['find-help', 'See how to find help'] },
      yes: { h: 'Care for you, and help with the kids', li: [KIDS_TAB, 'Alter Ego to talk to, any time, privately', SUPPORT], go: ['find-help', 'See how to find help'] } },
    single: {
      yes: { h: 'Raising your children, with help close by', li: [KIDS_TAB, 'Snap a school circular, check the dates, and they’re on the calendar', 'Alter Ego and a real person in Support, for you'], go: ['add-in-words', 'See how to add a plan'] },
      expecting: { h: 'Getting ready for your little one', li: ['Reads for the months ahead', 'Check-ups on your calendar, with a reminder', 'Alter Ego and a real person in Support, for you'], go: ['add-in-words', 'See how to add a plan'] } }
  };

  // ---- small helpers (dates as the app writes them: en-IN, day first). base: the day the screen shows.
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var fmt = function (d, o) { return d.toLocaleDateString('en-IN', o); };
  var short = function (d) { return fmt(d, { weekday: 'short', day: 'numeric', month: 'short' }); };
  var greeting = function (h) { return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };
  var countdown = function (n) { return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : 'In ' + n + ' days'; };
  // content/art.ts: the same card always gets the same abstract picture
  var insightArt = function (key) { var h = 0; for (var i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0; return '/img/abstract/insight-' + (1 + (h % 8)) + '-sm.webp'; };
  var icon = function (name, cls) { return '<i class="aph-ic ' + (cls || '') + '" style="--ic:url(/img/app/' + name + '.png)"></i>'; };
  var clock = function () { var d = new Date(), h = d.getHours() % 12 || 12, m = d.getMinutes(); return h + ':' + (m < 10 ? '0' : '') + m; };
  var family = function (id) { for (var i = 0; i < FAMILIES.length; i++) if (FAMILIES[i].id === id) return FAMILIES[i]; return null; };

  // ---- the Today screen for one family (f) and children answer (k). x (optional) changes the sample for one
  // moment: date (the day shown), hour (for the greeting), and any of school, items, up, own.
  function today(f, k, x) {
    x = x || {};
    var s = SAMPLE[f.id], v0 = s[k] || s[f.kids[0]], v = {}, key, st = f.st;
    for (key in v0) v[key] = v0[key];
    for (key in x) if (key !== 'date' && key !== 'hour') v[key] = x[key];
    var base = x.date || new Date(), hour = x.hour != null ? x.hour : new Date().getHours();
    var at = function (n) { var d = new Date(base); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
    var todayLabel = function () { return fmt(base, { weekday: 'long', day: 'numeric', month: 'long' }); };
    var toMonday = function () { return (8 - base.getDay()) % 7 || 7; };
    var parent = k === 'yes' || st === 'divorcedParent';
    var solo = st === 'divorced' || st === 'widowed' || st === 'single';
    var together = st === 'married' || st === 'soon';
    var partner = s.partner;
    var h = [];

    // header: your initial, the logo, search and the calendar
    h.push('<div class="aph-hd"><span class="aph-av">' + esc(s.me.charAt(0)) + '</span><img class="aph-logo" src="/img/app/logo.png" alt=""><span class="aph-hd-r">' + icon('search') + icon('calendar') + '</span></div>');

    // the week, Sunday first: today circled, a dot under days with something on
    var now = base, wk = '';
    for (var i = 0; i < 7; i++) {
      var d = at(i - now.getDay()), t = i === now.getDay();
      wk += '<span class="aph-d' + (t ? ' t' : '') + '"><em>' + (t ? 'TODAY' : 'SMTWTFS'.charAt(i)) + '</em><b>' + d.getDate() + '</b><i' + (t || s.marks.charAt(i) === '1' ? '' : ' class="off"') + '></i></span>';
    }
    h.push('<div class="aph-wn"><span>‹</span><b>This week</b><span>›</span></div><div class="aph-wk">' + wk + '</div>');

    // the one line that matters most today: who has the kids, else a school event, else the greeting
    var kicker, title, sub = '';
    if (st === 'divorcedParent') { kicker = 'Today'; title = 'Kids are with you today'; sub = 'Next: handover to ' + partner + ', ' + fmt(at(toMonday()), { weekday: 'long' }) + ' 6:00 pm'; }
    else if (v.school) { kicker = 'Today'; title = v.school; sub = todayLabel(); }
    else { kicker = todayLabel(); title = greeting(hour) + ', ' + s.me; }
    var rows = function (list) {
      return list.slice(0, 3).map(function (r) {
        return '<div class="aph-r" data-k="row:' + esc(r[2]) + '"><i style="background:' + r[1] + '"></i><span><b>' + esc(r[2]) + '</b><small>' + esc(r[3]) + '</small></span>' + (r[4] ? '<em>›</em>' : '') + '</div>';
      }).join('');
    };
    var glance = '';
    if (solo) glance = rows(v.items);   // one plain list for people with nobody to share with
    else {
      var mine = v.items.filter(function (r) { return r[0] === 'p'; }), shared = v.items.filter(function (r) { return r[0] === 's'; });
      if (mine.length) glance += '<p class="aph-gt">Only me</p>' + rows(mine);
      if (shared.length) glance += '<p class="aph-gt s">Shared with ' + esc(partner) + '</p>' + rows(shared);
    }
    h.push('<div class="aph-hero"><p class="aph-k">' + esc(kicker) + '</p><p class="aph-h">' + esc(title) + '</p>' + (sub ? '<p class="aph-s">' + esc(sub) + '</p>' : '') + '<div class="aph-glance">' + glance + '</div></div>');

    // quick buttons: the relationship's, the children's, or both (lib/profile.tsx logSpaces); parents in two
    // homes get Visit. As anyone can in Edit, the samples took off the buttons that don't fit them (the
    // suggested Court date; couple and two-homes buttons for people on their own), and two added their own,
    // which come first.
    var chips = (v.own || []).concat(st === 'divorcedParent' ? [['🧡', 'Visit']] : []);
    var spaces = st === 'divorcedParent' || (parent && solo) ? [PARENTING] : parent && together ? [US, PARENTING] : [US];
    spaces.forEach(function (list) { chips = chips.concat(list.filter(function (c) { return !(solo && OFF_SOLO.indexOf(c[1]) >= 0); })); });
    h.push('<div class="aph-lbl"><span>Quick buttons</span><a>Edit</a></div><div class="aph-chips">' + chips.map(function (c) {
      return '<span><i>' + c[0] + '</i>' + esc(c[1]) + (c[2] ? ' ›' : '') + '</span>';
    }).join('') + '</div>');

    // Add, Scan, and Message (Ask, for people on their own)
    h.push('<div class="aph-acts"><span class="pri" data-k="add">' + icon('plus') + '<b>Add</b></span><span data-k="scan">' + icon('scan') + '<b>Scan</b></span>' +
      (solo ? '<span data-k="ask">' + icon('ask') + '<b>Ask</b>' : '<span data-k="message">' + icon('message') + '<b>Message</b>') + '</span></div>');

    // Insights · Today: what's coming up, two reads picked for this family, Whispers
    var cards = [];
    if (st === 'divorcedParent') { var n = toMonday(); cards.push({ k: short(at(n)), icon: '🔁', t: 'Handover to ' + partner + ' · 6:00 pm', art: insightArt('h' + n) }); }
    else if (v.up) cards.push({ k: short(at(v.up[3])), icon: v.up[1], t: v.up[2] + ' · ' + countdown(v.up[3]), art: insightArt(v.up[0]) });
    v.reads.forEach(function (id) { cards.push({ k: READS[id][1] + ' min read', t: READS[id][0], art: '/img/reads/' + id + '-sm.webp', read: 1 }); });
    cards.push({ k: 'Whispers', icon: '🎭', t: 'Someone out there feels the same. Share anonymously.', art: insightArt('whispers') });
    h.push('<div class="aph-lbl"><span>Insights · Today</span></div><div class="aph-st">' + cards.map(function (c, j) {
      return '<span style="background:' + STORY_TINTS[j % 5] + '"><span class="aph-art"><img src="' + c.art + '" alt="" loading="lazy">' + (c.icon ? '<i>' + c.icon + '</i>' : '') + '</span><small>' + esc(c.k) + '</small><b>' + esc(c.t) + '</b></span>';
    }).join('') + '</div>');

    // the one check card for this situation, and the month at a glance
    var check = together
      ? ['Check-in', '💚', 'Your weekly check-in', '6 questions · 2 minutes. Your answers stay private; you only see where you both feel good.', 'Start the check-in']
      : st === 'divorcedParent'
        ? ['This week', '🗒️', 'Did anything not go to plan?', 'Missed visits, calls or late handovers go in the Schedule log, the record used in reports.', 'Open the schedule log']
        : ['How are you?', '🌿', 'How are you, really?', 'Talk it through with Alter Ego, privately, or reach a real person in Support.', 'Ask Alter Ego'];
    h.push('<div class="aph-lbl"><span>' + check[0] + '</span></div><div class="aph-chk"><div><i>' + check[1] + '</i><span><b>' + check[2] + '</b><small>' + esc(check[3]) + '</small></span></div><a>' + check[4] + '</a></div>');
    var month = [['Moments you logged', String(v.logged)]];
    if (st === 'divorcedParent') { var dim = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate(); month.push(['Days with the kids', Math.ceil(dim / 2) + ' with you · ' + Math.floor(dim / 2) + ' with ' + partner]); }
    if (v.schoolDays) month.push(['School days ahead this month', String(v.schoolDays)]);
    h.push('<div class="aph-lbl"><span>This month</span></div><div class="aph-card">' + month.map(function (m) { return '<div class="aph-r"><span><small>' + esc(m[0]) + '</small><b class="v">' + esc(m[1]) + '</b></span></div>'; }).join('') + '</div>');

    // tab bar: Today · Parenting (parents only) · Whispers (the raised mask) · Support · Inbox, and SOS
    var tabs = '<span class="on" data-k="tab:today"><span class="ti"><i class="emo">🏡</i></span><b>Today</b></span>' +
      (parent ? '<span data-k="tab:parenting"><span class="ti"><img src="/img/app/family.png" alt="" class="fam"></span><b>Parenting</b></span>' : '') +
      '<span data-k="tab:whispers"><span class="ti"><span class="aph-mask"><img src="/img/app/mask-feathers.png" alt="" class="fe"><img src="/img/app/mask-face.png" alt=""></span></span><b>Whispers</b></span>' +
      '<span data-k="tab:support"><span class="ti"><img src="/img/app/support.png" alt="" class="sup"></span><b>Support</b></span>' +
      '<span data-k="tab:inbox"><span class="ti"><i class="emo">🔔</i></span><b>Inbox</b></span>';
    return { wash: WASH[st], body: h.join(''), tabs: tabs };
  }

  // ---- one phone: a frame, the status bar, the screen (app points, zoomed to fit), the tab bar. With
  // opts.bare: only the screen under the status bar, filling el (for a phone the page draws itself).
  function Phone(el, opts) {
    var bare = !!(opts && opts.bare);
    el.classList.add(bare ? 'aph-bare' : 'aph');
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<div class="aph-fit"><div class="aph-scr">' + (bare ? '' : '<div class="aph-sb"><b></b><i></i></div>') + '<div class="aph-in"><div class="aph-body"></div></div>' +
      '<div class="aph-tabs"><div></div></div><span class="aph-sos">SOS</span></div></div>';
    var fit = el.querySelector('.aph-fit'), scr = el.querySelector('.aph-scr'), body = el.querySelector('.aph-body'), tabs = el.querySelector('.aph-tabs div'), time = el.querySelector('.aph-sb b');
    var zoomOk = window.CSS && CSS.supports && CSS.supports('zoom', '0.5');
    var size = function () {
      var z = fit.clientWidth / 390;
      if (!z) return;
      if (bare) scr.style.height = fit.clientHeight / z + 'px';
      if (zoomOk) scr.style.zoom = z;
      else { scr.style.transform = 'scale(' + z + ')'; if (!bare) fit.style.height = 844 * z + 'px'; }
    };
    if ('ResizeObserver' in window) new ResizeObserver(size).observe(fit); else addEventListener('resize', size);
    size();
    var tick = function () { time.textContent = clock(); };
    if (time) { tick(); setInterval(tick, 30000); }
    var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, timer = 0;
    // the part of the screen named key (row:<title>, add, scan, message, ask, tab:<name>)
    this.find = function (key) { return el.querySelector('[data-k="' + key + '"]'); };
    this.show = function (f, k, x) {
      var m = today(f, k, x);
      scr.style.backgroundColor = m.wash;
      var swap = function () { body.innerHTML = m.body; tabs.innerHTML = m.tabs; scr.querySelector('.aph-in').scrollTop = 0; scr.classList.remove('swap'); };
      if (calm || !body.innerHTML) return swap();
      scr.classList.add('swap');
      clearTimeout(timer); timer = setTimeout(swap, 180);
    };
  }

  // ---- the switch: six families and the children answer, the phone, and (in .famx-panel, if there is one)
  // what ShaadiOS does for that family. Without a panel (/features) the families are plain toggle buttons.
  function Explorer(root) {
    var tabsEl = root.querySelector('.famx-tabs'), kidsEl = root.querySelector('.famx-kids'), panel = root.querySelector('.famx-panel');
    var phone = new Phone(root.querySelector('.famx-phone'));
    var tutorials = root.getAttribute('data-tutorials') || '/tutorials';
    var uid = 'famx' + Math.random().toString(36).slice(2, 7), state = panel ? 'aria-selected' : 'aria-pressed';
    tabsEl.setAttribute('role', panel ? 'tablist' : 'group');
    tabsEl.setAttribute('aria-label', 'Kinds of family');
    tabsEl.innerHTML = FAMILIES.map(function (f, i) {
      return '<button type="button"' + (panel ? ' role="tab" aria-controls="' + uid + '-panel"' : '') + ' id="' + uid + '-' + f.id + '" data-f="' + f.id + '" style="--dot:' + f.dot + '" tabindex="' + (i ? -1 : 0) + '">' + esc(f.label) + '</button>';
    }).join('');
    kidsEl.innerHTML = '<span id="' + uid + '-kl">Children</span><span class="seg" role="radiogroup" aria-labelledby="' + uid + '-kl">' + KIDS.map(function (k) {
      return '<button type="button" role="radio" data-k="' + k[0] + '">' + k[1] + '</button>';
    }).join('') + '</span>';
    if (panel) { panel.id = uid + '-panel'; panel.setAttribute('role', 'tabpanel'); }
    var tabs = [].slice.call(tabsEl.children), kbtns = [].slice.call(kidsEl.querySelectorAll('[data-k]'));
    var cur = { f: FAMILIES[0], k: 'no' }, timer = 0, stopped = false, seen = false;
    var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

    function show(f, k, byUser) {
      if (f.kids.indexOf(k) < 0) k = f.kids[0];
      cur = { f: f, k: k };
      tabs.forEach(function (b) { var on = b.getAttribute('data-f') === f.id; b.setAttribute(state, on); b.classList.toggle('on', on); b.tabIndex = on ? 0 : -1; });
      // on phones the tabs scroll sideways: bring the chosen one to the middle (never scrolls the page)
      if (tabsEl.scrollWidth > tabsEl.clientWidth + 1) {
        var r = tabsEl.querySelector('.on').getBoundingClientRect(), c = tabsEl.getBoundingClientRect();
        tabsEl.scrollTo({ left: tabsEl.scrollLeft + (r.left + r.width / 2) - (c.left + c.width / 2), behavior: calm ? 'auto' : 'smooth' });
      }
      kbtns.forEach(function (b) {
        var key = b.getAttribute('data-k'), on = key === k;
        b.setAttribute('aria-checked', on);
        b.tabIndex = on ? 0 : -1;
        // Separated with children is Co-parenting (and back), as in the app; a single parent always has children or a baby on the way
        b.disabled = !(f.kids.indexOf(key) >= 0 || f.id === 'separated' && key === 'yes' || f.id === 'twohomes');
      });
      phone.show(f, k);
      if (panel) {
        var p = PANEL[f.id][k] || PANEL[f.id][f.kids[0]];
        panel.setAttribute('aria-labelledby', uid + '-' + f.id);
        panel.innerHTML = '<h3>' + esc(p.h) + '</h3><ul>' + p.li.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul><a class="famx-go" href="' + tutorials + '#' + p.go[0] + '">' + esc(p.go[1]) + ' &rarr;</a>';
      }
      root.style.setProperty('--wash', WASH[f.st]);
      root.style.setProperty('--dot', f.dot);
      if (byUser) try { localStorage.setItem('shaadios.family', f.id + ':' + k); } catch (e) {}
      root.dispatchEvent(new CustomEvent('famx:change', { bubbles: true, detail: { family: f.id, kids: k, label: f.label, wash: WASH[f.st], user: !!byUser } }));
    }
    function pick(f, k) { stop(); show(f, k, true); }
    function stop() { stopped = true; clearInterval(timer); }

    tabs.forEach(function (b, i) {
      b.addEventListener('click', function () { var f = family(b.getAttribute('data-f')); pick(f, f.id === cur.f.id ? cur.k : f.kids.indexOf(cur.k) >= 0 ? cur.k : f.kids[0]); });
      b.addEventListener('keydown', function (e) {
        var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null;
        if (j === null) return;
        e.preventDefault();
        j = (j + tabs.length) % tabs.length;
        tabs[j].focus(); tabs[j].click();
      });
    });
    kbtns.forEach(function (b, i) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-k');
        if (cur.f.id === 'separated' && k === 'yes') return pick(family('twohomes'), 'yes');
        if (cur.f.id === 'twohomes' && k !== 'yes') return pick(family('separated'), k);
        pick(cur.f, k);
      });
      b.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        for (var j = (i + d + kbtns.length) % kbtns.length; j !== i; j = (j + d + kbtns.length) % kbtns.length) if (!kbtns[j].disabled) { kbtns[j].focus(); kbtns[j].click(); break; }
      });
    });

    // A short tour while it's on screen, until someone taps (never with Reduce Motion, and not for someone
    // who already picked a family on an earlier visit).
    var tour = [['married', 'no'], ['married', 'yes'], ['together', 'expecting'], ['twohomes', 'yes'], ['separated', 'no'], ['widowed', 'no'], ['single', 'yes']], step = 0;
    var saved = null;
    try { saved = (localStorage.getItem('shaadios.family') || '').split(':'); } catch (e) {}
    if (saved && family(saved[0])) { stopped = true; show(family(saved[0]), saved[1]); }
    else show(FAMILIES[0], 'no');
    var run = function () {
      clearInterval(timer);
      if (stopped || !seen || root.hasAttribute('data-no-tour') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      timer = setInterval(function () { step = (step + 1) % tour.length; show(family(tour[step][0]), tour[step][1]); }, 4500);
    };
    root.addEventListener('mouseenter', function () { clearInterval(timer); });
    root.addEventListener('mouseleave', run);
    root.addEventListener('focusin', stop);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; run(); }, { threshold: 0.4 }).observe(root);
    this.show = function (id, k) { var f = family(id); if (f) pick(f, k || f.kids[0]); };
  }

  window.AppPhone = { families: FAMILIES, wash: WASH, Phone: Phone, Explorer: Explorer, today: today };
  var start = function () { [].forEach.call(document.querySelectorAll('[data-famx]'), function (el) { el.famx = new Explorer(el); }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
