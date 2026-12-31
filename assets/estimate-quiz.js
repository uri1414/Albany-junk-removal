/* Albany Junk Removal: homepage estimate quiz.
   Shows an estimate before asking for contact details, then posts the request to Netlify Forms.
   Bump the ?v= on this file in index.html with every change: /assets is cached for a year. */
(function () {
  'use strict';
  var root = document.getElementById('estimateQuiz');
  if (!root) return;
  var live = document.getElementById('estimateLive');

  /* ---------- price data ---------- */
  var ITEMS = [
    { id: 'fr1', g: 'appl', t: 'Refrigerator, standard', one: 'standard refrigerator', lo: 129, hi: 129, note: 'Disposal included' },
    { id: 'fr2', g: 'appl', t: 'Refrigerator, double-door', one: 'double-door refrigerator', lo: 179, hi: 179, note: 'Disposal included' },
    { id: 'wash', g: 'appl', t: 'Washer', one: 'washer', lo: 125, hi: 129, note: 'By size' },
    { id: 'dry', g: 'appl', t: 'Dryer', one: 'dryer', lo: 125, hi: 129, note: 'By size' },
    { id: 'couch', g: 'furn', t: 'Couch', one: 'couch', lo: 125, hi: 125, from: true, note: 'Larger couches cost more' },
    { id: 'sect', g: 'furn', t: 'Large sectional', one: 'large sectional', lo: 199, hi: 199 },
    { id: 'matt', g: 'furn', t: 'Mattress alone', one: 'mattress', lo: 125, hi: 125 },
    { id: 'mset', g: 'furn', t: 'Mattress + box spring or frame', one: 'mattress with box spring or frame', lo: 189, hi: 189 }
  ];
  /* Trailer-load fees, [half, full]. Every type of debris shows a figure. */
  var LIGHT_LOAD = [400, 800], HEAVY_LOAD = [450, 900], APPL_LOAD = [450, 900];
  /* unsure runs from the light fee up to the heavy fee */
  var LOADS = { house: LIGHT_LOAD, furn: LIGHT_LOAD, yard: LIGHT_LOAD, light: LIGHT_LOAD, appl: APPL_LOAD, heavy: HEAVY_LOAD, unsure: LIGHT_LOAD };
  var LOAD_NOTE = {
    heavy: 'Weight and disposal can change the price of a heavy load. ',
    unsure: 'The range runs from our light to our heavy load fee, depending on what is in the load. Weight or special disposal can raise the price above this range. '
  };
  var STAIR_FEE = 30; /* once per job, however many items or flights */
  var MIN_JOB = 125;  /* minimum job charge: the starting estimate for ONE unlisted item on its own, only when the customer says it is ordinary */
  var HOME_MIN = 1000; /* minimum for a home / estate cleanout; the price depends on the home. Never a total, and not used by any other category. */
  /* Anything without a figure here is shown as a quote. */

  /* Minimum charges that local companies publish. A row shows only for exactly one of the listed items, in-home, with a stairs
     answer and ZIP it covers. These are minimums, never item totals. Every field is required, or the row is ignored. */
  var ALBANY = ['97321', '97322'];
  var EZ_URLS = [['Albany page', 'https://ezjunkandhauling.com/junk-removal-in-albany-oregon/'], ['Pricing page', 'https://ezjunkandhauling.com/junk-removal-pricing/']];
  var JON_URLS = [['Appliance page', 'https://www.jonshaulingandjunkremoval.com/services/appliance-delivery-and-removal']];
  var JON_SCOPE = 'Their appliance minimum for 2 cubic yards, picked up from inside the home. Exact price by phone. They also list $70 for 1 cubic yard on “Single Item Saturday”.';
  var COMPARE = [
    { name: 'EZ Junk & Hauling', match: ['couch'], price: 125, label: 'General minimum, not a couch total', stairs: ['none'], zips: ALBANY, checked: '2026-12-31', urls: EZ_URLS,
      scope: 'For small jobs or single furniture. Labor, loading and disposal included. Price by photo or on-site quote.',
      caveat: 'Extra fees may apply. Stair pricing is not specified.' },
    { name: 'Eddie’s Hauling & Disposal', match: ['couch'], price: 150, label: 'General minimum, not a couch total', stairs: ['none'], zips: ALBANY, checked: '2026-12-31',
      scope: 'Junk and furniture hauling, with free on-site quotes. From a Facebook post dated 5/29/2026.',
      caveat: 'The post does not say whether pickup is from inside the home or curbside, or what is included.',
      urls: [['Facebook post', 'https://www.facebook.com/groups/1002761884405803/permalink/1705109834171001/']] },
    { name: 'EZ Junk & Hauling', match: ['fr1'], price: 125, label: 'General minimum, not a fridge total', stairs: ['none'], zips: ALBANY, checked: '2026-12-31', urls: EZ_URLS,
      scope: 'For small jobs. Labor, loading and disposal included. Price by photo or on-site quote.',
      caveat: 'EZ notes an extra refrigerant charge and does not state the amount. Stair pricing is not specified.' },
    { name: 'Jon’s Hauling & Junk Removal', match: ['fr1'], price: 140, label: '2 cu yd appliance minimum, not a fridge total', stairs: ['none'], zips: ALBANY, checked: '2026-12-31', urls: JON_URLS,
      scope: JON_SCOPE,
      caveat: 'Jon’s adds a disposal charge for fridges with Freon and does not state the amount. You disconnect water, gas and hardwired lines first.' },
    { name: 'EZ Junk & Hauling', match: ['wash', 'dry'], price: 125, label: 'General minimum, not an appliance total', stairs: ['none'], zips: ALBANY, checked: '2026-12-31', urls: EZ_URLS,
      scope: 'For small jobs. Labor, loading and disposal included. Price by photo or on-site quote.',
      caveat: 'Extra fees may apply. Stair pricing is not specified.' },
    { name: 'Jon’s Hauling & Junk Removal', match: ['wash', 'dry'], price: 140, label: '2 cu yd appliance minimum, not an item total', stairs: ['none'], zips: ALBANY, checked: '2026-12-31', urls: JON_URLS,
      scope: JON_SCOPE,
      caveat: 'You disconnect water, gas and hardwired lines first.' }
  ];

  /* Service ZIPs. For ZIPS_NEAR we say we will confirm first. */
  var ZIPS = ['97301', '97302', '97303', '97304', '97305', '97306', '97317', '97321', '97322', '97327', '97330', '97331', '97333',
    '97345', '97352', '97355', '97370', '97386', '97389'];
  var ZIPS_NEAR = ['97348', '97371', '97377', '97392', '97446'];

  var MAX_QTY = 9;
  var SEND_TIMEOUT = 15000;
  var PHONE = '(503) 877-4254';
  var EMAIL = 'info@albanyjunkremoval.org';
  var SMS = 'sms:+15038774254?&body=Hi!%20Here%20are%20photos%20of%20the%20junk%20I%27d%20like%20removed.';

  var GROUPS = { appl: 'Appliances', furn: 'Furniture and mattresses' };
  var WHAT = {
    appl: { t: 'Appliances', d: 'Fridge, washer, dryer' },
    furn: { t: 'Furniture', d: 'Couch, mattress, bed frame' },
    house: { t: 'Household items', d: 'Boxes, bags, clutter' },
    yard: { t: 'Yard debris', d: 'Brush, branches, clippings' },
    constr: { t: 'Construction debris', d: 'Drywall, lumber, concrete' },
    load: { t: 'A trailer load', d: 'A pile, room or garage' },
    estate: { t: 'Home / estate cleanout', d: 'A whole home, or part of one' },
    single: { t: 'A single item', d: 'Just one thing to haul' }
  };
  var LOAD = { half: 'Half trailer', full: 'Full trailer', unsure: 'Half to full trailer' };
  var STAIRS = { none: 'No stairs', one: '1 flight', more: '2+ flights' };
  /* The customer sorts their own unlisted item; the description is never used to guess. Only 'ordinary' gets a figure. */
  var OTHER_TYPE = { ordinary: 'Ordinary item', special: 'Heavy, unusual or special disposal', unsure: 'Not sure' };
  /* What a trailer load is made of. Asked separately from its size, because the price depends on it. */
  var DEBRIS = {
    house: { t: 'Household items' },
    furn: { t: 'Furniture' },
    appl: { t: 'Appliances' },
    yard: { t: 'Yard debris', d: 'brush, branches, clippings' },
    light: { t: 'Light construction', d: 'drywall, lumber, scrap, packaging' },
    heavy: { t: 'Heavy construction', d: 'concrete, dirt, brick, roofing' },
    unsure: { t: 'Mixed / not sure' }
  };
  /* How the picker groups them. Every choice in a group has the same fee; the fees are in LOADS. */
  var DEBRIS_GROUPS = [
    ['Light things', ['house', 'furn', 'yard', 'light']],
    ['Heavy things', ['appl', 'heavy']],
    ['Both, or not sure', ['unsure']]
  ];
  var WINDOWS = ['Morning', 'Midday', 'Afternoon', 'Any time'];
  /* Preferences only. We have no calendar here, so never offer dates or imply availability. */
  var PICKUP_DAYS = ['As soon as possible', 'This week', 'Next week', 'Flexible'];
  var VISIT_DAYS = ['Weekdays', 'Weekends', 'Any day']; /* a preference, not availability */
  var PARTIAL = 'A few rooms';
  var ESTATE_Q = [
    { k: 'scope', q: 'How much needs clearing?', o: [PARTIAL, 'Whole home', 'Home plus garage or outbuildings'] },
    { k: 'fill', q: 'How full is it?', o: ['Lightly furnished', 'Average', 'Packed'] },
    { k: 'when', q: 'When does it need to be done?', o: ['This week', 'Within a month', 'Flexible'] }
  ];
  var FINE = 'This is an estimate, not a guaranteed price. We confirm your price on site before we load. Add items on the day? We will go over the added cost with you first.';

  function svg(paths) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + paths + '</svg>'; }
  var ICON = {
    yard: svg('<path d="M12 21V11"/><path d="M12 11C12 7 9 4 4 4c0 5 3 8 8 7z"/><path d="M12 14c0-3 2.5-5.5 8-5.5 0 4-3 6.5-8 5.5z"/>'),
    furn: svg('<path d="M4 12V9a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3"/><path d="M3 12h18v5H3z"/><path d="M5 17v2M19 17v2"/>'),
    appl: svg('<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M6 10h12M9 6v2M9 13v3"/>'),
    house: svg('<rect x="3" y="12" width="9" height="8"/><rect x="12" y="12" width="9" height="8"/><rect x="7.5" y="4" width="9" height="8"/>'),
    constr: svg('<path d="M3 20h18"/><path d="M5 20l3-6h8l3 6"/><path d="M4 10l12-6 2 4-12 6z"/>'),
    single: svg('<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>'),
    load: svg('<path d="M2 6h15v9H2z"/><path d="M17 15h5"/><circle cx="7" cy="18" r="2"/><circle cx="12.5" cy="18" r="2"/>'),
    estate: svg('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'),
    check: svg('<path d="M5 12.5l4.5 4.5L19 7"/>'),
    msg: svg('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 13h5"/>'),
    arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    clock: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>')
  };

  /* ---------- state: in memory only, cleared on reload ---------- */
  function fresh() {
    return {
      step: 1, zip: '', zipChecked: false, what: null, mode: null, items: {}, other: false, otherText: '', otherType: null, showAll: false,
      load: null, debris: null, service: null, stairs: null, est: {}, home: { mode: null, sqft: '' }, day: null, win: null, name: '', phone: '', email: '', addr: '', hp: '', tried: false, ref: '', send: ''
    };
  }
  var s = fresh();

  /* ---------- helpers ---------- */
  function esc(t) { return String(t || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function money(n) { return '$' + n.toLocaleString('en-US'); }
  function range(lo, hi, from) { return from ? 'From ' + money(lo) : lo === hi ? money(lo) : money(lo) + '–' + money(hi); }
  function itemPrice(i, q) { return range(i.lo * q, i.hi * q, i.from); }
  function selected() { return ITEMS.filter(function (i) { return s.items[i.id] > 0; }).map(function (i) { return { i: i, q: s.items[i.id] }; }); }
  function count() { return selected().reduce(function (n, x) { return n + x.q; }, 0) + (s.other ? 1 : 0); }
  function plural(n) { return n + (n === 1 ? ' item' : ' items'); }
  /* A real description: at least two different letters, and not just a filler word. */
  function otherOk() {
    var t = s.otherText.trim().toLowerCase().replace(/[^a-z0-9 ]/g, ''), letters = t.replace(/[^a-z]/g, '');
    return /(.).*(?!\1)./.test(letters) && !/^((some|any)thing( else)?|other|stuff|junk|trash|(an? )?(item|thing)s?|misc|idk|unknown|none|na|test)$/.test(t);
  }
  function aloneUnlisted() { return s.mode === 'item' && s.other && !selected().length; }
  function mixedUnlisted() { return s.mode === 'item' && s.other && selected().length > 0; }
  function zipOk() { return /^\d{5}$/.test(s.zip); }
  function nearArea() { return ZIPS_NEAR.indexOf(s.zip) >= 0; }
  function outOfArea() { return zipOk() && ZIPS.indexOf(s.zip) < 0 && !nearArea(); }
  function curbside() { return s.mode === 'item' && s.service === 'curb'; }
  function stairFee() { return kind() === 'price' && s.service === 'home' && (s.stairs === 'one' || s.stairs === 'more') ? STAIR_FEE : 0; }
  /* The load fee before stairs, lowest and highest. Size not known: half to full. Type not known: light to heavy. */
  function loadPrice(size) {
    var lo = LOADS[s.debris], hi = s.debris === 'unsure' ? HEAVY_LOAD : lo;
    return { lo: size === 'full' ? lo[1] : lo[0], hi: size === 'half' ? hi[0] : hi[1] };
  }
  function loadText(size) { var p = loadPrice(size); return range(p.lo, p.hi); }

  function homeStart() { return s.est.scope !== PARTIAL; }
  /* Home size is optional and never changes the price. Once started it has to be entered or skipped. */
  function sqftOk() { var n = Number(s.home.sqft); return n >= 200 && n <= 20000; }
  function homeOk() { return s.home.mode !== 'manual' || sqftOk(); }
  function sqft(n) { return Number(n).toLocaleString('en-US') + ' sq ft'; }
  function homeText() { return s.home.mode === 'manual' ? sqft(s.home.sqft) + ' · entered by you' : 'Not given'; }

  /* price: show a figure. quote: no set price for the job. curb: item list, price to confirm. */
  function kind() {
    if (s.mode === 'estate') return 'estate';
    if (s.mode === 'trailer') return 'price';
    if (aloneUnlisted() && s.otherType !== 'ordinary') return 'quote';
    return curbside() ? 'curb' : 'price';
  }
  /* Listed items add price x quantity, plus one stairs charge. No discounts.
     One ordinary unlisted item on its own starts at the minimum job charge; added to listed items it is a quote, outside the figure. */
  function estimate() {
    var lo = 0, hi = 0, from = false;
    if (s.mode === 'trailer') {
      var p = loadPrice(s.load);
      lo = p.lo; hi = p.hi;
    } else if (aloneUnlisted()) {
      lo = hi = MIN_JOB; from = true;
    } else {
      selected().forEach(function (x) { lo += x.i.lo * x.q; hi += x.i.hi * x.q; from = from || !!x.i.from; });
    }
    return range(lo + stairFee(), hi + stairFee(), from) + (mixedUnlisted() ? ' + quote' : '');
  }

  var emailRe = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
  function errors() {
    var e = {}, digits = s.phone.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
    if (!s.day) e.day = 'Pick one so we know when you would like it.';
    if (!s.win) e.win = 'Pick a time, or “Any time”.';
    if (!s.name.trim()) e.name = 'Enter your name.';
    if (digits.length !== 10) e.phone = 'Enter a 10-digit phone number.';
    if (!emailRe.test(s.email.trim())) e.email = 'Enter an email like you@example.com.';
    if (!s.addr.trim()) e.addr = 'Enter the pickup address.';
    return e;
  }
  function canNext() {
    if (s.step === 1) return zipOk() && s.zipChecked;
    if (s.step === 2) return !!s.what;
    if (s.step === 3) {
      if (s.mode === 'estate') return ESTATE_Q.every(function (q) { return !!s.est[q.k]; });
      if (s.mode === 'trailer') return !!s.load && !!s.debris;
      return s.mode === 'item' && (s.other ? otherOk() && (selected().length > 0 || !!s.otherType) : selected().length > 0);
    }
    if (s.mode === 'estate') return !!s.stairs && homeOk();
    return s.service === 'curb' || (s.service === 'home' && !!s.stairs);
  }

  /* ---------- view pieces ---------- */
  function btn(cls, act, label, attrs) { return '<button type="button" class="' + cls + '" data-act="' + act + '"' + (attrs || '') + '>' + label + '</button>'; }
  function toggle(cls, act, val, on, label) { return btn(cls, act, label, ' data-val="' + esc(val) + '" aria-pressed="' + !!on + '"'); }
  function tile(act, val, on, icon, title, desc) { return toggle('eq-tile', act, val, on, icon + '<span><strong>' + title + '</strong><span>' + desc + '</span></span>'); }
  function group(label, inner, err, first) {
    var id = 'eq-g-' + label.toLowerCase().replace(/[^a-z]+/g, '-');
    return '<div class="' + (first ? '' : 'eq-sub') + '" role="group" aria-labelledby="' + id + '"' + (err ? ' aria-describedby="' + id + '-err"' : '') + '><span class="eq-lbl" id="' + id + '">' + label + '</span><div class="eq-pills">' + inner + '</div>'
      + (err ? '<p class="eq-err" id="' + id + '-err">' + err + '</p>' : '') + '</div>';
  }
  function stairsGroup(first) {
    return group('Any stairs to carry it down or up?', Object.keys(STAIRS).map(function (k) { return toggle('eq-pill', 'stairs', k, s.stairs === k, STAIRS[k]); }).join(''), '', first);
  }
  function heading(q, help) { return '<h3 class="eq-q" tabindex="-1">' + q + '</h3><p class="eq-help">' + help + '</p>'; }
  function line(label, val, cls) { return '<div class="eq-line ' + (cls || '') + '"><span>' + label + '</span>' + val + '</div>'; }
  function fig(t) { return '<b>' + t + '</b>'; }
  function tbc(t) { return '<i>' + t + '</i>'; }
  function smsLink(cls, label) { return '<a class="' + cls + '" href="' + SMS + '">' + ICON.msg + label + '</a>'; }

  function itemRow(i) {
    var q = s.items[i.id] || 0;
    return '<div class="eq-irow' + (q ? ' on' : '') + '" role="group" aria-label="' + i.t + '"><span class="eq-iname">' + i.t + '<small>' + itemPrice(i, 1) + (i.note ? ' · ' + i.note : '') + '</small></span><span class="eq-count">'
      + btn('eq-step', 'qty', '−', ' data-id="' + i.id + '" data-val="-1" aria-label="One fewer ' + i.one + '"' + (q ? '' : ' disabled'))
      + '<span class="eq-qty">' + q + '</span>'
      + btn('eq-step', 'qty', '+', ' data-id="' + i.id + '" data-val="1" aria-label="One more ' + i.one + '"' + (q < MAX_QTY ? '' : ' disabled'))
      + '</span></div>';
  }
  function itemPicker() {
    var open = Object.keys(GROUPS).filter(function (g) {
      return s.showAll || s.what === 'single' || s.what === g || selected().some(function (x) { return x.i.g === g; });
    });
    var h = '<div class="eq-sub">';
    open.forEach(function (g) {
      h += '<span class="eq-lbl">' + GROUPS[g] + '</span><div class="eq-ilist">' + ITEMS.filter(function (i) { return i.g === g; }).map(itemRow).join('') + '</div>';
    });
    if (open.length < 2) h += btn('eq-addmore', 'showall', '+ Add ' + (open.length ? 'items from another category' : 'appliances, furniture or mattresses'));
    h += '<div class="eq-irow' + (s.other ? ' on' : '') + '"><span class="eq-iname">Something else / not listed<small>' + (selected().length ? 'Added to other items: priced by quote' : s.otherType && s.otherType !== 'ordinary' ? 'Priced by quote' : 'One ordinary item: from the ' + money(MIN_JOB) + ' minimum') + '</small></span>'
      + toggle('eq-tog', 'other', '', s.other, s.other ? 'Added' : 'Add') + '</div>';
    if (s.other) h += '<label class="eq-lbl eq-sub" for="eq-other">What is it?</label><input class="eq-fld" id="eq-other" data-field="otherText" aria-describedby="eq-other-hint" maxlength="80" placeholder="e.g. bookshelf, desk" value="' + esc(s.otherText) + '"><p class="eq-err" id="eq-other-hint"' + (otherOk() ? ' hidden' : '') + '>Describe the item to continue, for example “bookshelf”.</p>';
    if (aloneUnlisted()) h += group('What kind of item is it?', Object.keys(OTHER_TYPE).map(function (k) { return toggle('eq-pill', 'othertype', k, s.otherType === k, OTHER_TYPE[k]); }).join(''), s.otherType ? '' : 'Pick one to continue.')
      + '<p class="eq-help eq-sub">A piano, for example, is not an ordinary item. If you are not sure, pick “Not sure” and we will quote it.</p>';
    if (count()) h += '<p class="eq-tally">' + plural(count()) + ' on your list</p>';
    if (selected().some(function (x) { return x.q >= MAX_QTY; })) h += '<p class="eq-help">' + MAX_QTY + ' of one item is the most this estimate covers. For more, text us photos or call ' + PHONE + '.</p>';
    return h + '</div>';
  }

  function chips() {
    var c = s.mode === 'estate' ? ['Home cleanout'] : s.mode === 'trailer' ? [LOAD[s.load], DEBRIS[s.debris].t, 'Full service'] : [plural(count()), s.service === 'curb' ? 'Curbside' : 'In-home'];
    c.push('ZIP ' + s.zip + (outOfArea() ? ' · outside area' : nearArea() ? ' · to confirm' : ''));
    if (s.service === 'home') c.push(STAIRS[s.stairs]);
    return '<div class="eq-chips">' + c.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div>';
  }
  function jobLines() {
    var h = '';
    if (s.mode === 'estate') {
      ESTATE_Q.forEach(function (q) { h += line(q.q, '<i class="dk">' + esc(s.est[q.k]) + '</i>'); });
      h += line('Stairs', '<i class="dk">' + STAIRS[s.stairs] + '</i>') + line('Home size', '<i class="dk">' + homeText() + '</i>');
    }
    if (s.mode === 'trailer') {
      h += line(LOAD[s.load] + ' <small>Debris type: ' + DEBRIS[s.debris].t + '</small>', fig(loadText(s.load)));
    }
    if (s.mode === 'item') {
      selected().forEach(function (x) {
        var each = x.q > 1 ? itemPrice(x.i, 1) + ' each' : '';
        var small = curbside() ? 'In-home price, for reference only' + (each ? ' · ' + each : '') : each;
        h += line(x.q + ' × ' + x.i.t + (small ? ' <small>' + small + '</small>' : ''), fig(itemPrice(x.i, x.q)));
      });
      if (s.other) {
        var min = kind() === 'price' && aloneUnlisted();
        var why = aloneUnlisted() && s.otherType !== 'ordinary' ? OTHER_TYPE[s.otherType] : 'Not on the price list';
        h += line('1 × ' + esc(s.otherText.trim()) + ' <small>' + (min ? 'Minimum job charge, ordinary item' : why) + '</small>', min ? fig('From ' + money(MIN_JOB)) : tbc('Quote'));
      }
    }
    if (stairFee()) h += line('Stairs <small>Once per job</small>', fig('+' + money(STAIR_FEE)));
    if (kind() === 'quote' && s.stairs && s.stairs !== 'none') h += line('Stairs <small>' + STAIRS[s.stairs] + '</small>', tbc('In your quote'));
    if (outOfArea()) h += line('Travel outside our area', tbc('To confirm'));
    if (nearArea()) h += line('Service to ' + s.zip, tbc('To confirm'));
    return h;
  }
  function recap() {
    var left = s.mode === 'estate' ? 'Home cleanout' : s.mode === 'trailer' ? LOAD[s.load] + ' · ' + DEBRIS[s.debris].t : plural(count());
    return '<div class="eq-recap"><span>' + left + ' · ZIP ' + s.zip + '</span>' + (kind() === 'price' ? '<b>' + estimate() + '</b>' : '<i>' + (s.mode === 'estate' ? 'Custom quote' : 'Price to confirm') + '</i>') + '</div>';
  }

  /* ---------- competitor comparison ---------- */
  function compareKey() {
    if (kind() !== 'price' || outOfArea() || nearArea()) return '';
    if (s.mode === 'trailer') return s.load === 'unsure' ? '' : s.debris + ':' + s.load;
    var x = selected();
    return !s.other && x.length === 1 && x[0].q === 1 ? x[0].i.id : '';
  }
  function compareOk(c) {
    return !!(c.name && c.label && c.scope && c.caveat && c.price > 0 && Array.isArray(c.match) && Array.isArray(c.stairs) && Array.isArray(c.zips) && Array.isArray(c.urls) && c.urls.length
      && c.urls.every(function (u) { return /^https:\/\//.test(u[1]); }) && /^\d{4}-\d\d-\d\d$/.test(c.checked));
  }
  function compareBox() {
    var key = compareKey(), rows = key ? COMPARE.filter(function (c) { return compareOk(c) && c.match.indexOf(key) >= 0 && c.stairs.indexOf(s.stairs) >= 0 && c.zips.indexOf(s.zip) >= 0; }) : [];
    if (!rows.length) return '';
    return '<div class="eq-lines eq-cmp" role="group" aria-label="Published minimums from local companies"><p class="eq-cmp-h">Published minimums from local companies<small>'
      + (rows.length < 3 ? 'We have only ' + (rows.length === 1 ? 'one example' : 'two examples') + ' that may fit this job. ' : '') + 'Their services differ from ours and from each other. Not a full market survey.</small></p>' + rows.map(function (c) {
      var d = c.checked.split('-');
      return line('<strong>' + esc(c.name) + '</strong> <em>Selected published example</em><small class="eq-cmp-c">' + esc(c.label) + '</small><small>' + esc(c.scope) + '</small><small class="eq-cmp-c">' + esc(c.caveat) + '</small><small>Checked ' + Number(d[1]) + '/' + Number(d[2]) + '/' + d[0]
        + c.urls.map(function (u) { return ' · <a href="' + esc(u[1]) + '" target="_blank" rel="noopener nofollow" aria-label="' + esc(c.name + ' ' + u[0]) + ', opens in a new tab">' + esc(u[0]) + '</a>'; }).join('') + '</small>', '<b>' + money(c.price) + '<small>minimum</small></b>');
    }).join('') + '<p class="eq-cmp-f">A minimum is where a company’s charges start. It is not a quote or a total for your item. Charges and rules listed here are theirs, not ours, and can change.</p></div>';
  }

  /* ---------- screens ---------- */
  function stepZip() {
    var h = heading('Do we serve your area?', 'Enter the ZIP code where the junk is.')
      + '<label class="eq-lbl" for="eq-zip">ZIP code</label><input class="eq-fld eq-zip" id="eq-zip" data-field="zip" inputmode="numeric" enterkeyhint="go" autocomplete="postal-code" maxlength="5" placeholder="97321" value="' + s.zip + '">';
    if (s.zipChecked) h += outOfArea()
      ? '<div class="eq-note warn"><span><b>' + s.zip + ' is outside our regular service area.</b> You can still get an estimate. We will confirm whether we can make the trip, and any travel cost, before you decide.</span></div>'
      : nearArea() ? '<div class="eq-note warn"><span><b>' + s.zip + ' is near our regular service area.</b> You can still get an estimate. We will confirm we can come to you before anything is scheduled.</span></div>'
      : '<div class="eq-note ok">' + ICON.check + '<span><b>Good news: we serve ' + s.zip + '.</b> Answer a few quick questions to see your estimate.</span></div>';
    return h;
  }
  function stepWhat() {
    return heading('What are we removing?', 'Pick the closest match. You can add other items next.') + '<div class="eq-tiles">'
      + Object.keys(WHAT).map(function (k) { return tile('what', k, s.what === k, ICON[k], WHAT[k].t, WHAT[k].d); }).join('')
      + '</div><div class="eq-note">' + ICON.check + '<span><b>Yes, we come inside.</b> We carry items out of your home, garage or basement, including a fridge.</span></div>';
  }
  function stepSize() {
    if (s.mode === 'estate') return heading('Tell us about the cleanout', 'Three quick questions so we can scope it. We clear everything from inside the home.')
      + ESTATE_Q.map(function (q, ix) { return group(q.q, q.o.map(function (o) { return toggle('eq-pill', 'est-' + q.k, o, s.est[q.k] === o, o); }).join(''), '', !ix); }).join('');
    if (s.what === 'single') return heading('Which item is it?', 'Pick it from the list, or tell us what it is.') + itemPicker();
    if (s.what === 'constr' || s.what === 'load') return heading('How big is the load?', 'Go by how much of our 16-foot dump trailer it fills. Then tell us what it is.') + loadPicker(true);
    var h = heading('How should we size it up?', 'Pick the items, or go by how much of our 16-foot dump trailer it fills.') + '<div class="eq-tiles">'
      + tile('mode', 'item', s.mode === 'item', '', 'By item', 'Choose items and how many') + tile('mode', 'trailer', s.mode === 'trailer', '', 'By trailer load', 'A pile, room or cleanout') + '</div>';
    if (s.mode === 'item') h += itemPicker();
    if (s.mode === 'trailer') h += loadPicker();
    return h;
  }
  function loadPicker(first) {
    return group('Load size', toggle('eq-pill', 'load', 'half', s.load === 'half', LOAD.half) + toggle('eq-pill', 'load', 'full', s.load === 'full', LOAD.full)
      + toggle('eq-pill', 'load', 'unsure', s.load === 'unsure', 'Not sure'), '', first)
      + DEBRIS_GROUPS.map(function (g) { return group(g[0], g[1].map(function (k) { return toggle('eq-pill', 'debris', k, s.debris === k, DEBRIS[k].t + (DEBRIS[k].d ? ': ' + DEBRIS[k].d : '')); }).join('')); }).join('')
      + '<p class="eq-help eq-sub">' + (!s.debris ? 'The price depends on the type of debris.'
        : '<b>' + DEBRIS[s.debris].t + ':</b> half trailer ' + loadText('half') + ', full trailer ' + loadText('full') + '. ' + (LOAD_NOTE[s.debris] || 'The price depends on the type of debris.')) + '</p>';
  }
  function homeSize() {
    var m = s.home.mode;
    var h = group('Home size (optional)', toggle('eq-pill', 'homemode', 'manual', m === 'manual', 'Enter it myself') + toggle('eq-pill', 'homemode', 'skip', m === 'skip', 'Skip / not sure'));
    if (m === 'manual') h += '<label class="eq-lbl eq-sub" for="eq-sqft">About how many square feet?</label><input class="eq-fld" id="eq-sqft" data-field="sqft" inputmode="numeric" maxlength="5" aria-describedby="eq-sqft-hint" placeholder="e.g. 1800" value="' + s.home.sqft + '">'
      + '<p class="eq-err" id="eq-sqft-hint"' + (sqftOk() ? ' hidden' : '') + '>Enter a size from 200 to 20,000 square feet, or choose “Skip”.</p>';
    return h + '<p class="eq-help eq-sub">Home size helps us plan the walkthrough. It does not set your price.</p>';
  }
  function stepWhere() {
    if (s.mode === 'estate') return heading('About the home', 'We carry everything out from inside. These answers help us plan; they do not add a charge here.') + stairsGroup(true) + homeSize();
    if (s.mode === 'trailer') return heading('Are there stairs?', 'Trailer loads are full service: we load everything from inside or outside your home.') + stairsGroup(true);
    return heading('Where will it be?', 'Either way, we do the loading.') + '<div class="eq-tiles one">'
      + tile('service', 'home', s.service === 'home', '', 'In-home / full service', 'We carry it out from inside. Fridge, couch, anything.')
      + tile('service', 'curb', s.service === 'curb', '', 'Curbside pickup', 'It will be outside at the curb or driveway. Price confirmed by quote.') + '</div>'
      + (s.service === 'home' ? stairsGroup() : '');
  }
  function stepNav() {
    var h = '<div class="eq-nav">' + (s.step > 1 ? btn('eq-btn back', 'back', 'Back') : '');
    if (s.step === 1 && !s.zipChecked) h += btn('eq-btn pri', 'checkzip', 'Check my ZIP' + ICON.arrow, zipOk() ? '' : ' disabled');
    else h += btn('eq-btn pri', 'next', (s.step === 1 ? 'Start my estimate' : s.step === 4 ? 'Show my estimate' : 'Next') + ICON.arrow, canNext() ? '' : ' disabled');
    return h + '</div>';
  }
  function result() {
    var k = kind(), h = '<div class="eq-res">', e;
    if (k === 'price') {
      e = estimate();
      var varies = s.mode === 'item' && selected().some(function (x) { return x.i.from || x.i.lo !== x.i.hi; });
      h += '<h3 class="eq-res-label" tabindex="-1">Your instant estimate<span class="eq-num' + (e.length > 5 ? ' long' : '') + '">' + e + '</span></h3><div class="eq-lines">' + jobLines() + line('Estimate', fig(e), 'total') + '</div>' + compareBox() + chips()
        + '<p class="eq-fine">' + (mixedUnlisted() ? 'The figure does not include ' + esc(s.otherText.trim()) + ', which needs a quote. ' : '') + (aloneUnlisted() ? 'Heavy items, unusual handling and special disposal are quoted by job. ' : '') + (outOfArea() ? 'Travel is not included in the figure. ' : '') + (varies ? 'Price varies with the size of the item. ' : '') + (s.mode === 'trailer' ? (LOAD_NOTE[s.debris] || '') + 'We confirm the load size, and any special-disposal charge, with you first. ' : '') + FINE + '</p>';
    } else if (k === 'estate') {
      h += homeStart()
        ? '<h3 class="eq-res-label" tabindex="-1">Home cleanouts start at<span class="eq-num">' + money(HOME_MIN) + '</span></h3><p class="eq-fine">' + money(HOME_MIN) + ' is our minimum for a home or estate cleanout, not a total or a guaranteed price. Your price depends on the home.</p>'
        : '<h3 class="eq-q" tabindex="-1">Clearing part of a home needs a custom quote</h3><p class="eq-fine">The price depends on the rooms and what is in them, so we do not show a starting figure here.</p>';
      h += '<div class="eq-lines">' + jobLines() + line('Your price', tbc('Custom quote'), 'total') + '</div>' + chips()
        + '<p class="eq-fine">Request a walkthrough and we will look at the home with you, then give you a custom quote. No obligation.</p>';
    } else {
      var title = k === 'curb' ? 'We will confirm your curbside price' : 'This one needs a quick quote';
      h += '<h3 class="eq-q" tabindex="-1">' + title + '</h3><div class="eq-lines">' + jobLines() + (curbside() ? line('Curbside pickup', tbc('Quote')) : '') + line('Your price', tbc('We will confirm'), 'total') + '</div>' + chips()
        + '<p class="eq-fine">' + 'Text us photos and we will confirm your price before we start.' + ' No obligation.</p>';
    }
    h += '<div class="eq-stack">';
    if (k === 'price') h += btn('eq-btn pri', 'tobook', 'Request a pickup' + ICON.arrow) + smsLink('eq-btn cream', 'Text photos for an exact quote');
    else if (k === 'estate') h += btn('eq-btn pri', 'tobook', 'Request a walkthrough' + ICON.arrow) + smsLink('eq-btn cream', 'Text photos instead') + contact();
    else h += smsLink('eq-btn pri', 'Text photos for a price') + btn('eq-btn cream', 'tobook', 'Request a pickup, price to be confirmed');
    return h + '</div><div class="eq-links">' + btn('eq-link', 'back', 'Back to my answers') + btn('eq-link', 'restart', 'Start over') + '</div></div>';
  }
  function contact() { return '<p class="eq-contact">Rather talk first? Call or text <a href="tel:+15038774254">' + PHONE + '</a> or email <a href="mailto:' + EMAIL + '">' + EMAIL + '</a>.</p>'; }
  function field(k, label, attrs, err) {
    return '<div class="eq-sub"><label class="eq-lbl" for="eq-' + k + '">' + label + '</label><input class="eq-fld" id="eq-' + k + '" data-field="' + k + '" aria-required="true" ' + attrs + ' value="' + esc(s[k]) + '"'
      + (err ? ' aria-invalid="true" aria-describedby="eq-' + k + '-err"' : '') + '>' + (err ? '<p class="eq-err" id="eq-' + k + '-err">' + err + '</p>' : '') + '</div>';
  }
  function book() {
    var e = s.tried ? errors() : {}, visit = s.mode === 'estate';
    return '<form novalidate>' + (visit ? heading('Request a walkthrough', 'Tell us what usually works for you. This is a request, not an appointment: nothing is scheduled until we confirm it with you. You get a custom quote after we see the home.') : heading('Request a pickup', 'Tell us the day and time you would like. This is a request, not a booking: nothing is scheduled until we confirm it with you.' + (kind() === 'price' ? ' Your estimate is not a guaranteed price; we confirm it on site before we load.' : ' We confirm your price before we load anything.'))) + recap()
      + group(visit ? 'Days that usually work' : 'When would you like it gone?', (visit ? VISIT_DAYS : PICKUP_DAYS).map(function (d) { return toggle('eq-pill', 'day', d, s.day === d, d); }).join(''), e.day)
      + group('Preferred time', WINDOWS.map(function (w) { return toggle('eq-pill', 'win', w, s.win === w, w); }).join(''), e.win)
      + field('name', 'Name', 'name="name" maxlength="80" autocomplete="name" placeholder="Your name"', e.name)
      + field('phone', 'Phone', 'name="phone" maxlength="25" type="tel" autocomplete="tel" placeholder="(503) 555-0000"', e.phone)
      + field('email', 'Email', 'name="email" maxlength="120" type="email" autocomplete="email" placeholder="you@example.com"', e.email)
      + field('addr', visit ? 'Address of the home' : 'Pickup address', 'name="address" maxlength="160" autocomplete="street-address" placeholder="Street address"', e.addr)
      + '<p hidden aria-hidden="true"><label>Leave this field empty: <input data-field="hp" tabindex="-1" autocomplete="off"></label></p>'
      + (s.send === 'failed' ? '<div class="eq-note warn" id="eq-fail" tabindex="-1"><span><b>We could not confirm your request went through.</b> Your answers are still here. Try again, or call or text <a href="tel:+15038774254">' + PHONE + '</a>.</span></div>' : '')
      + '<p class="eq-fine eq-sub">We use these details to respond to your request. <a href="/privacy/" target="_blank" rel="noopener">Privacy policy</a></p>'
      + '<div class="eq-nav">' + btn('eq-btn back', 'toresult', 'Back') + '<button type="submit" class="eq-btn pri" data-act="submit">' + (s.send === 'failed' ? 'Try again' : visit ? 'Send walkthrough request' : 'Send pickup request') + ICON.arrow + '</button></div></form>';
  }

  /* ---------- the request: same Netlify Forms route as the site's quote form ----------
     Every name here must also be an input in the hidden "estimate-request" form in index.html, or Netlify drops it. */
  function payload() {
    var visit = s.mode === 'estate', k = kind(), items = [];
    if (s.mode === 'estate') items = ESTATE_Q.map(function (q) { return q.q + ' ' + s.est[q.k]; });
    if (s.mode === 'trailer') items = [LOAD[s.load] + '; debris type: ' + DEBRIS[s.debris].t];
    if (s.mode === 'item') {
      items = selected().map(function (x) { return x.q + ' x ' + x.i.t; });
      if (s.other) items.push('1 x ' + s.otherText.trim() + ' (not listed' + (aloneUnlisted() ? '; customer says: ' + OTHER_TYPE[s.otherType] : '; needs a quote') + ')');
    }
    return {
      'form-name': 'estimate-request',
      'bot-field': s.hp,
      request_type: visit ? 'Walkthrough request' : 'Pickup request',
      status: 'Not booked: customer is waiting for your confirmation',
      name: s.name.trim(), phone: s.phone.trim(), email: s.email.trim(), address: s.addr.trim(), zip: s.zip,
      service_area: outOfArea() ? 'Outside regular area: confirm trip and travel cost' : nearArea() ? 'Near regular area: confirm we can go' : 'Regular area',
      category: s.mode === 'trailer' ? 'Trailer load' : WHAT[s.what].t,
      job: items.join('; '),
      pickup_type: s.service === 'curb' ? 'Curbside' : 'In-home / full service',
      stairs: s.stairs ? STAIRS[s.stairs] : 'Not asked (curbside)',
      home_size: visit ? homeText().replace('by you', 'by customer') : 'Not asked',
      estimate_shown: k === 'price' ? estimate() + ' (estimate, not a guaranteed price)' : k === 'estate' && homeStart() ? 'No total. Shown: home cleanouts start at ' + money(HOME_MIN) : 'No figure shown: needs your quote',
      preferred_day: s.day, preferred_time: s.win,
      reference: s.ref
    };
  }
  function reference() { /* lets us spot a repeat when someone retries; not a booking number */
    var c = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', n = new Uint8Array(6);
    window.crypto.getRandomValues(n);
    return 'EST-' + Array.prototype.map.call(n, function (x) { return c.charAt(x % c.length); }).join('');
  }
  function pending() {
    /* Show the ZIP once, even when the customer typed it into the address. */
    var visit = s.mode === 'estate', a = s.addr.trim().replace(/[,\s]+$/, '');
    if (!new RegExp('(^|\\D)' + s.zip + '(\\D|$)').test(a)) a += ', ' + s.zip;
    return '<div class="eq-res"><span class="eq-badge">' + ICON.clock + '</span><h3 class="eq-q" tabindex="-1">' + (visit ? 'Your walkthrough is not scheduled yet' : 'Your pickup is not booked yet') + '</h3><p><span class="eq-status">Pending · needs our confirmation</span></p>'
      + '<p class="eq-fine">We have your request. We will contact you to confirm it.</p><div class="eq-lines">' + line('Requested', '<i class="dk">' + esc(s.day) + ' · ' + s.win + '</i>') + line('Where', '<i class="dk">' + esc(a) + '</i>') + line('Reference', '<i class="dk">' + s.ref + '</i>') + line('Status', tbc('Pending confirmation'), 'total') + '</div>' + recap()
      + '<p class="eq-fine">Nothing is scheduled until Albany Junk Removal confirms your day and time with you.' + (visit ? ' Your custom quote comes after the walkthrough.' : '') + '</p>' + (visit ? contact() : '') + btn('eq-link', 'restart', 'Start another estimate') + '</div>';
  }

  function render() {
    var h = '';
    if (typeof s.step === 'number') {
      h += '<div class="eq-prog"><b>Step ' + s.step + ' of 4</b><div class="eq-bar" aria-hidden="true">' + [1, 2, 3, 4].map(function (n) { return '<i' + (n <= s.step ? ' class="on"' : '') + '></i>'; }).join('') + '</div></div>'
        + [stepZip, stepWhat, stepSize, stepWhere][s.step - 1]() + stepNav();
    } else h += { result: result, book: book, pending: pending }[s.step]();
    root.innerHTML = h;
  }

  /* ---------- focus, scrolling and announcements ---------- */
  function $(q) { return root.querySelector(q); }
  function focus(el) { if (el) el.focus({ preventScroll: true }); }
  function say(t) { live.textContent = t; }
  function headerHeight() { var hd = document.querySelector('header'); return hd ? hd.offsetHeight : 0; }
  /* After a screen change, bring the top of the card into view and move focus to its heading. */
  function newScreen() {
    render(); say('');
    var top = root.getBoundingClientRect().top;
    if (top < headerHeight() || top > window.innerHeight * 0.5) window.scrollTo({ top: window.scrollY + top - headerHeight() - 14, behavior: 'instant' });
    focus($('h3'));
  }
  /* After a change on the same screen, put focus back on the control that was used. */
  function redraw(b) {
    var q = '[data-act="' + b.getAttribute('data-act') + '"]', id = b.getAttribute('data-id'), v = b.getAttribute('data-val');
    render();
    if (id) q += '[data-id="' + id + '"]';
    var el = v ? $(q + '[data-val="' + v + '"]') : $(q);
    if (el && el.disabled) el = $(q + ':not([disabled])');
    focus(el);
  }

  /* Analytics: event names and coarse facts only, never contact details, address, ZIP or the typed description. */
  function track(name, params) { try { if (typeof gtag === 'function') gtag('event', name, params); } catch (e) { /* never block the quiz */ } }

  function submitRequest() {
    if (s.send === 'sending') return;
    s.ref = s.ref || reference();
    var job = s, stop = new AbortController(), timer = setTimeout(function () { stop.abort(); }, SEND_TIMEOUT);
    s.send = 'sending';
    $('[data-act="submit"]').textContent = 'Sending…';
    root.querySelectorAll('button, input').forEach(function (el) { el.disabled = true; });
    say('Sending your request.');
    fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(payload()).toString(), signal: stop.signal })
      .then(function (res) { if (!res.ok) throw new Error('not accepted'); return true; })
      .catch(function () { return false; })
      .then(function (sent) {
        clearTimeout(timer);
        job.send = sent ? 'sent' : 'failed';
        if (sent) { s.step = 'pending'; newScreen(); track('estimate_request_submit', { request_type: s.mode === 'estate' ? 'walkthrough' : 'pickup', category: s.mode === 'trailer' ? 'load' : s.what }); return; }
        render(); say($('#eq-fail').textContent); $('#eq-fail').focus();
      });
  }

  root.addEventListener('click', function (ev) {
    var link = ev.target.closest('a[href^="sms:"], a[href^="tel:"]');
    if (link) track(link.href.indexOf('sms:') === 0 ? 'text_photos_click' : 'call_click', { location: 'estimate_quiz' });
    var b = ev.target.closest('button[data-act]');
    if (!b) return;
    var a = b.getAttribute('data-act'), v = b.getAttribute('data-val');
    if (a === 'submit') return; /* handled by the form's submit event */
    if (a === 'next') { if (canNext()) { s.step = s.step === 4 ? 'result' : s.step + 1; newScreen(); if (s.step === 'result') track('estimate_shown', { category: s.mode === 'trailer' ? 'load' : s.what, result: kind() }); } return; }
    if (a === 'back') { s.step = s.step === 'result' ? 4 : s.step - 1; newScreen(); return; }
    if (a === 'tobook') { s.step = 'book'; s.tried = false; if (s.send === 'failed') s.send = ''; newScreen(); return; }
    if (a === 'toresult') { s.step = 'result'; newScreen(); return; }
    if (a === 'restart') { s = fresh(); newScreen(); return; }
    if (a === 'checkzip') {
      if (!zipOk()) return;
      s.zipChecked = true; render(); say($('.eq-note').textContent); focus($('[data-act="next"]')); return;
    }
    if (a === 'what' && s.what !== v) {
      if (v === 'estate' || s.what === 'estate') { s.day = s.win = null; s.home = fresh().home; } /* pickup and walkthrough preferences differ */
      s.what = v; s.items = {}; s.other = false; s.otherText = ''; s.otherType = null; s.showAll = false; s.load = null; s.debris = null; s.est = {}; s.stairs = null;
      s.mode = v === 'single' ? 'item' : v === 'estate' ? 'estate' : v === 'constr' || v === 'load' ? 'trailer' : null;
      s.service = v === 'estate' || s.mode === 'trailer' ? 'home' : null;
    }
    if (a === 'mode' && s.mode !== v) { s.mode = v; s.service = v === 'trailer' ? 'home' : null; s.stairs = null; }
    if (a.indexOf('est-') === 0) s.est[a.slice(4)] = v;
    if (a === 'load') s.load = v;
    if (a === 'debris') s.debris = v;
    if (a === 'service') { s.service = v; if (v === 'curb') s.stairs = null; }
    if (a === 'homemode') {
      s.home.mode = v; s.home.sqft = '';
      redraw(b); if (v === 'manual') focus($('#eq-sqft')); return;
    }
    if (a === 'othertype') s.otherType = v;
    if (a === 'stairs') s.stairs = v;
    if (a === 'day') s.day = v;
    if (a === 'win') s.win = v;
    if (a === 'showall') { s.showAll = true; render(); focus($('.eq-irow:not(.on) .eq-step:not([disabled])')); return; }
    if (a === 'other') {
      s.other = !s.other; if (!s.other) { s.otherText = ''; s.otherType = null; }
      redraw(b); if (s.other) focus($('#eq-other')); return;
    }
    if (a === 'qty') {
      var id = b.getAttribute('data-id');
      s.items[id] = Math.max(0, Math.min(MAX_QTY, (s.items[id] || 0) + Number(v)));
      redraw(b);
      say(s.items[id] + ' × ' + ITEMS.filter(function (i) { return i.id === id; })[0].t + (s.items[id] === MAX_QTY ? ', the most this estimate covers' : ''));
      return;
    }
    redraw(b);
  });

  root.addEventListener('input', function (ev) {
    var f = ev.target.getAttribute('data-field'), b;
    if (!f) return;
    if (f === 'zip') {
      s.zip = ev.target.value = ev.target.value.replace(/\D/g, '').slice(0, 5);
      if (s.zipChecked) { /* an edited ZIP has to be checked again */
        var at = ev.target.selectionStart;
        s.zipChecked = false; render(); say(''); focus($('#eq-zip')); $('#eq-zip').setSelectionRange(at, at);
      }
      if ((b = $('[data-act="checkzip"]'))) b.disabled = !zipOk();
      return;
    }
    if (f === 'sqft') {
      s.home.sqft = ev.target.value = ev.target.value.replace(/\D/g, '');
      $('#eq-sqft-hint').hidden = sqftOk(); $('[data-act="next"]').disabled = !canNext();
      return;
    }
    s[f] = ev.target.value;
    if (f === 'otherText') $('#eq-other-hint').hidden = otherOk();
    if ((b = $('[data-act="next"]'))) b.disabled = !canNext();
    if (s.tried && ev.target.getAttribute('aria-invalid') && !errors()[f]) { /* clear a fixed error without redrawing mid-typing */
      ev.target.removeAttribute('aria-invalid'); ev.target.removeAttribute('aria-describedby');
      if ((b = document.getElementById('eq-' + f + '-err'))) b.remove();
    }
  });

  root.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Enter' || ev.target.id !== 'eq-zip') return;
    ev.preventDefault();
    var b = $('.eq-btn.pri'); if (b && !b.disabled) b.click();
  });

  root.addEventListener('submit', function (ev) {
    ev.preventDefault();
    s.tried = true;
    var e = errors(), first = Object.keys(e)[0];
    if (!first) { submitRequest(); return; }
    render();
    var n = Object.keys(e).length;
    say((n === 1 ? '1 thing needs' : n + ' things need') + ' fixing. ' + e[first]);
    var el = first === 'day' || first === 'win' ? $('[data-act="' + first + '"]') : $('#eq-' + first);
    el.focus();
  });

  /* "Get Estimate Now" links: go to the card and start in the ZIP field. Plain #estimate anchors without JS. */
  document.querySelectorAll('a[href="#estimate"]').forEach(function (a) {
    a.addEventListener('click', function (ev) {
      ev.preventDefault();
      /* On phones go straight to the card so the on-screen keyboard leaves the button visible. */
      (window.innerWidth <= 680 ? root : document.getElementById('estimate')).scrollIntoView({ block: 'start' });
      focus($('#eq-zip') || $('h3'));
    });
  });

  render();
})();
