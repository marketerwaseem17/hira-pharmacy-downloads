/* Hira Pharmacy landing page: scroll motion, the working billing counter, the live phone and the savings sum.
   No libraries. With reduced motion on, nothing moves by itself but every tool still works. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window);
  var rs = function (n) { return 'Rs. ' + (Math.round(n * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: n % 1 > 0.004 ? 2 : 0, maximumFractionDigits: 2 }); };
  var el = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  var watch = function (node, fn, opt) { if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { fn(es[es.length - 1].isIntersecting); }, opt || { threshold: 0.3 }).observe(node); };

  /* ---------- reveals, headline, count-up ---------- */
  if (!calm) {
    var h1 = $('h1'), words = h1.textContent.split(' ');
    h1.textContent = '';
    words.forEach(function (w, i) { var s = el('span', 'w', w); s.style.setProperty('--i', i); h1.appendChild(s); if (i < words.length - 1) h1.appendChild(document.createTextNode(' ')); });
    $$('.chip').forEach(function (c, i) { c.style.setProperty('--d', i * 0.16 + 's'); });

    var show = $$('.head,.works li,.tile,.more li,.nums li,.steps>*,.tabs,.shot,.cloudy,.tbl,.two>*,.save,.three>*,.faq details,.till,.end .wrap');
    show.forEach(function (e) {
      var i = Array.prototype.indexOf.call(e.parentNode.children, e);
      e.classList.add('rv');
      if (e.matches('li,.tile,.card')) e.style.setProperty('--dl', (i % 5) * 0.07 + 's');
    });
    root.classList.add('anim');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('seen'); io.unobserve(x.target); if (x.target.matches('.nums li')) count($('strong', x.target)); } });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    show.forEach(function (e) { io.observe(e); });
  }
  function count(b) {
    var m = /^(\D*)([\d,]+)(.*)$/.exec(b.textContent), t0 = performance.now();
    if (!m) return;
    var to = Number(m[2].replace(/,/g, ''));
    (function step(t) {
      var p = Math.min(1, Math.max(0, (t - t0) / 1300)), v = Math.round(to * (1 - Math.pow(1 - p, 3)));
      b.textContent = m[1] + v.toLocaleString('en-US') + m[3];
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* ---------- scroll: progress, hero tilt, current section ---------- */
  var bar = document.body.appendChild(el('div', 'bar')), glass = $('.glass'), nav = $('.nav'), queued = false;
  var navLinks = $$('#links a').map(function (a) { return { a: a, s: $(a.getAttribute('href')) }; });
  function onScroll() {
    queued = false;
    var y = scrollY, p = Math.min(1, y / 380), now = null;
    bar.style.transform = 'scaleX(' + y / Math.max(1, root.scrollHeight - innerHeight) + ')';
    nav.classList.toggle('up', y > 60);
    if (!calm) { glass.style.setProperty('--tilt', 13 * (1 - p) + 'deg'); glass.style.setProperty('--zoom', 0.97 + 0.03 * p); }
    navLinks.forEach(function (n) { var r = n.s.getBoundingClientRect(); if (r.top < innerHeight * 0.4 && r.bottom > innerHeight * 0.2) now = n; });
    navLinks.forEach(function (n) { n.a.classList.toggle('on', n === now); });
  }
  addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  $$('.tile').forEach(function (t) {
    t.addEventListener('pointermove', function (e) { var r = t.getBoundingClientRect(); t.style.setProperty('--mx', e.clientX - r.left + 'px'); t.style.setProperty('--my', e.clientY - r.top + 'px'); });
  });

  /* ---------- steps change the picture ---------- */
  $$('.stack details').forEach(function (d, i) {
    d.addEventListener('toggle', function () { if (d.open) $$('.scene [data-s]').forEach(function (x) { x.classList.toggle('show', x.dataset.s === String(i + 1)); }); });
  });

  /* ---------- savings ---------- */
  var fee = $('#fee'), yrs = $('#yrs');
  function sum() {
    var other = fee.value * 12 * yrs.value, hira = 5000, top = Math.max(other, hira), left = other - hira;
    $('#feeo').textContent = rs(+fee.value); $('#yrso').textContent = yrs.value + (yrs.value === '1' ? ' year' : ' years');
    $('#cother').textContent = rs(other);
    $('#bother').style.width = other / top * 100 + '%'; $('#bhira').style.width = hira / top * 100 + '%';
    $('#savel').textContent = left >= 0 ? 'You keep' : 'Hira costs more by';
    $('#saveo').textContent = rs(Math.abs(left));
  }
  fee.oninput = yrs.oninput = sum; sum();

  /* ---------- live phone (sample figures) ---------- */
  var phone = $('.phone'), live = { sale: 48250, bills: 63, profit: 9310, cash: 60676 }, phoneOn = false;
  watch(phone, function (on) { phoneOn = on; });
  if (!calm) setInterval(function () {
    if (!phoneOn || document.hidden) return;
    var bill = 80 + Math.floor(Math.random() * 60) * 10;
    live.sale += bill; live.bills++; live.profit += Math.round(bill * 0.19); live.cash += bill;
    $('#psale').textContent = rs(live.sale); $('#pbills').textContent = live.bills + ' bills'; $('#pprofit').textContent = rs(live.profit); $('#pcash').textContent = rs(live.cash);
    var last = $('.spark i:last-child'); last.style.height = Math.min(100, parseFloat(last.style.height) + 3) + '%';
    var ping = $('.ping'); ping.textContent = 'New bill: ' + rs(bill); ping.classList.add('go-in');
    setTimeout(function () { ping.classList.remove('go-in'); }, 1900);
  }, 4200);

  /* ---------- the counter ----------
     name, salt, price of one pack, packs in stock, tablets in a pack, tablets in a strip */
  var MEDS = [
    ['Panadol 500mg', 'Paracetamol', 362, 46, 200, 10], ['Augmentin 625mg', 'Co-amoxiclav', 287, 32, 6, 0], ['Risek 20mg', 'Omeprazole', 428, 24, 14, 0],
    ['Brufen 400mg', 'Ibuprofen', 226, 28, 100, 10], ['ORS Sachet', 'Oral Rehydration Salts', 25, 24, 1, 0], ['Calpol Syrup 60ml', 'Paracetamol syrup', 98, 12, 1, 0],
    ['Arinac Forte', 'Ibuprofen + Pseudoephedrine', 498, 17, 100, 10], ['Disprol 500mg', 'Paracetamol', 340, 0, 200, 10]
  ].map(function (m) { return { name: m[0], salt: m[1], price: m[2], stock: m[3], pack: m[4], strip: m[5] }; });
  var till = $('#till'), find = $('#find'), hits = $('#hits'), cartBox = $('#cart'), slip = $('#slip'), play = $('#play'), state = $('#state');
  var cart = [], cur = 0, shown = [], billNo = 181, fresh = null;
  var size = function (m, u) { return u === 'Tablet' ? 1 : u === 'Strip' ? m.strip : m.pack; };
  var units = function (m) { return ['Pack'].concat(m.strip ? ['Strip'] : [], m.pack > 1 ? ['Tablet'] : []); };
  var lineTotal = function (c) { return Math.round(c.m.price / c.m.pack * size(c.m, c.unit) * c.qty * 100) / 100; };
  var fits = function (c, unit, qty) { var used = cart.reduce(function (n, x) { return n + (x.m === c.m && x !== c ? size(x.m, x.unit) * x.qty : 0); }, 0); return used + size(c.m, unit) * qty <= c.m.stock * c.m.pack; };
  var total = function () { return cart.reduce(function (n, c) { return n + lineTotal(c); }, 0); };
  var wanted = function () { var m = /^(\d{1,3})\*(.*)$/.exec(find.value.trim()); return m ? { qty: Math.max(1, +m[1]), q: m[2].trim().toLowerCase() } : { qty: 1, q: find.value.trim().toLowerCase() }; };

  function drawHits() {
    var q = wanted().q, list = MEDS.filter(function (m) { return q ? (m.name + ' ' + m.salt).toLowerCase().indexOf(q) >= 0 : m.stock > 0; });
    if (q) list.sort(function (a, b) { return (b.name.toLowerCase().indexOf(q) === 0) - (a.name.toLowerCase().indexOf(q) === 0); });
    hits.textContent = ''; shown = [];
    var add = function (m) {
      var b = el('button', 'hit' + (shown.length === cur ? ' cur' : '')), s = el('span'); b.type = 'button';
      s.appendChild(el('b', '', m.name)); s.appendChild(el('small', '', m.salt)); b.appendChild(s);
      var r = el('span'); r.style.textAlign = 'right'; r.appendChild(el('b', '', rs(m.price))); r.appendChild(el('small', '', 'Stock ' + m.stock)); b.appendChild(r);
      b.onclick = function () { put(m); }; hits.appendChild(b); shown.push(m);
    };
    var out = list.filter(function (m) { return !m.stock; })[0], rest = list.filter(function (m) { return m.stock; });
    if (out && (!rest.length || out.name.toLowerCase().indexOf(q) === 0)) {
      var o = el('div', 'none'); o.appendChild(el('b', '', out.name + ' ')); o.appendChild(el('i', 'tag red', 'Out of stock')); hits.appendChild(o);
      rest = MEDS.filter(function (m) { return m.stock && m.salt === out.salt; });
      if (rest.length) hits.appendChild(el('p', 'alt', 'Same salt in your stock:'));
    } else if (!rest.length) hits.appendChild(el('p', 'none', 'Not in this small sample. The real Hira has 21,000 medicines built in.'));
    cur = Math.min(cur, Math.max(0, rest.length - 1));
    rest.slice(0, innerWidth > 860 ? 6 : 4).forEach(add);
  }
  function drawCart() {
    var key = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.k : null, list = $('#items');
    list.textContent = '';
    $('#empty').hidden = cart.length > 0;
    cart.forEach(function (c, i) {
      var row = el('div', 'item' + (c === fresh ? ' new' : '')), n = el('span', 'nm'), q = el('div', 'qty');
      var btn = function (cls, text, k, label, fn) { var b = el('button', cls, text); b.type = 'button'; b.dataset.k = k + i; b.setAttribute('aria-label', label + ' ' + c.m.name); b.onclick = fn; return b; };
      n.appendChild(el('b', '', c.m.name)); n.appendChild(el('small', '', c.m.salt)); row.appendChild(n);
      var us = units(c.m);
      var u = btn('unit', c.unit + (us.length > 1 ? ' ⇄' : ''), 'u', 'Unit: ' + c.unit + '. Change unit of', function () { var k = us.indexOf(c.unit), t; for (t = 1; t <= us.length; t++) { var next = us[(k + t) % us.length]; if (fits(c, next, c.qty)) { c.unit = next; break; } } drawCart(); });
      u.disabled = us.length < 2; row.appendChild(u);
      q.appendChild(btn('', '−', 'm', 'One less', function () { if (c.qty > 1) c.qty--; drawCart(); })); q.appendChild(el('b', '', c.qty)); q.appendChild(btn('', '+', 'p', 'One more', function () { if (fits(c, c.unit, c.qty + 1)) c.qty++; drawCart(); }));
      row.appendChild(q); row.appendChild(el('b', '', rs(lineTotal(c))));
      row.appendChild(btn('x', '×', 'x', 'Remove', function () { cart.splice(i, 1); drawCart(); }));
      list.appendChild(row);
    });
    fresh = null;
    $('#n').textContent = cart.length + (cart.length === 1 ? ' item' : ' items'); $('#tot').textContent = rs(total()); $('#print').disabled = !cart.length;
    if (key) { var again = $('[data-k="' + key + '"]', list); if (again) again.focus({ preventScroll: true }); }
  }
  function put(m) {
    var qty = wanted().qty, c = cart.filter(function (x) { return x.m === m; })[0];
    if (!c && cart.length >= 5) { state.textContent = 'The sample bill holds 5 lines. Press Save & Print.'; return; }
    var line = c || { m: m, unit: 'Pack', qty: 0 };
    while (qty-- > 0 && fits(line, line.unit, line.qty + 1)) line.qty++;
    if (!c && line.qty) cart.push(line);
    fresh = line; find.value = ''; cur = 0; drawHits(); drawCart();
  }
  function printBill() {
    if (!cart.length || !slip.hidden) return;
    var b = $('#bill'), row = function (a, z, cls) { var d = el('div', cls); d.appendChild(el('span', '', a)); d.appendChild(el('span', '', z)); b.appendChild(d); };
    b.textContent = ''; b.appendChild(el('h3', '', 'Shifa Medical Store')); b.appendChild(el('p', '', 'Main Bazaar, Peshawar')); b.appendChild(el('hr'));
    row('INV-' + String(billNo++).padStart(6, '0'), new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })); b.appendChild(el('hr'));
    cart.forEach(function (c) { row(c.qty + ' × ' + c.m.name + (c.m.pack > 1 ? ' (' + c.unit.toLowerCase() + ')' : ''), rs(lineTotal(c))); });
    row('TOTAL', rs(total()), 'sum'); b.appendChild(el('p', '', 'Get well soon'));
    slip.hidden = false; $('#items').inert = true;
  }
  function newBill() { slip.hidden = true; $('#items').inert = false; cart = []; find.value = ''; cur = 0; drawHits(); drawCart(); }

  /* it plays by itself until someone touches it */
  var run = 0, inView = false, touched = calm;
  var wait = function (ms, id) { return new Promise(function (ok, no) { setTimeout(function () { if (id === run) ok(); else no(); }, ms); }); };
  function stop(msg) { run++; play.textContent = 'Play the demo'; state.textContent = msg; }
  function type(t, id) { return t.split('').reduce(function (p, ch) { return p.then(function () { return wait(120, id); }).then(function () { find.value += ch; cur = 0; drawHits(); }); }, Promise.resolve()); }
  function start() {
    var id = ++run; newBill(); play.textContent = 'Stop the demo'; state.textContent = 'Watch a bill being made';
    var add = function (t) { return function () { return type(t, id).then(function () { return wait(750, id); }).then(function () { if (shown[cur]) put(shown[cur]); return wait(650, id); }); }; };
    wait(700, id).then(add('pana')).then(function () { cart[0].unit = 'Strip'; drawCart(); return wait(800, id); }).then(add('2*ris')).then(add('disprol')).then(add('3*ors'))
      .then(function () { return wait(500, id); }).then(function () { printBill(); return wait(5200, id); }).then(function () { if (inView) start(); else { newBill(); run++; } }).catch(function () {});
  }
  var take = function () { if (!touched || play.textContent === 'Stop the demo') { touched = true; stop('Your turn. Search, change, print.'); } };
  $('.till-in').addEventListener('pointerdown', take);
  $('.till-in').addEventListener('keydown', take, true);
  find.addEventListener('focus', function () { if (play.textContent === 'Stop the demo') { take(); newBill(); } });
  play.onclick = function () { var on = play.textContent === 'Stop the demo'; touched = on || calm; if (on) { stop('Your turn. Search, change, print.'); } else start(); };
  watch(till, function (on) { inView = on; if (on && !touched) { if (play.textContent !== 'Stop the demo') start(); } else if (!on && !touched && play.textContent === 'Stop the demo') stop('Paused'); }, { threshold: 0.25 });

  find.oninput = function () { cur = 0; drawHits(); };
  find.onkeydown = function (e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); cur = Math.max(0, Math.min(shown.length - 1, cur + (e.key === 'ArrowDown' ? 1 : -1))); drawHits(); }
    else if (e.key === 'Enter' && !e.ctrlKey) { e.preventDefault(); if (shown[cur]) put(shown[cur]); }
    else if (e.key === 'Escape') { find.value = ''; cur = 0; drawHits(); }
  };
  till.addEventListener('keydown', function (e) { if (e.ctrlKey && e.key === 'Enter') { e.preventDefault(); if (slip.hidden) { printBill(); $('#again').focus({ preventScroll: true }); } } });
  $('#print').onclick = function () { printBill(); $('#again').focus({ preventScroll: true }); };
  $('#again').onclick = function () { newBill(); find.focus({ preventScroll: true }); };
  window.hiraTill = { meds: MEDS, put: function (m) { if (!slip.hidden) newBill(); put(m); }, take: function () { take(); find.value = ''; cur = 0; drawHits(); } };
  newBill();
  $('#try').hidden = false;
  if (calm) state.textContent = 'Search, change, print.';
})();
