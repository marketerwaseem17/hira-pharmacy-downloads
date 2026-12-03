/* 3D particles (plain WebGL, no library), hero depth and the barcode scan in the demo.
   Without WebGL, or with reduced motion, the story shows as four plain columns. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window);
  var small = innerWidth < 861;
  var R = Math.random, PI = Math.PI;
  var GREEN = [0.2, 0.86, 0.46], WHITE = [0.88, 0.93, 1], BLUE = [0.36, 0.56, 1], RED = [1, 0.27, 0.3], DIM = [0.3, 0.42, 0.8];

  /* ---------- shapes: each returns [x, y, z, colour] for one point ---------- */
  function tilt(p, a) { var c = Math.cos(a), s = Math.sin(a), x = p[0]; p[0] = x * c - p[1] * s; p[1] = x * s + p[1] * c; return p; }
  function capsule(k) {
    var L = 0.62 * k, r = 0.4 * k, a = R() * 2 * PI, x, rr;
    if (R() < L / (L + r)) { x = (R() * 2 - 1) * L; rr = r; } else { var u = R() * 2 - 1; x = u * r + (u > 0 ? L : -L); rr = r * Math.sqrt(1 - u * u); }
    return tilt([x, rr * Math.cos(a), rr * Math.sin(a), x > 0 ? GREEN : WHITE], 0.62);
  }
  function strip(k) {
    var p;
    if (R() < 0.86) { // ten tablets
      var n = Math.floor(R() * 10), a = R() * 2 * PI, r = 0.17 * Math.sqrt(R() * 0.75 + 0.25), side = R() < 0.5 ? 1 : -1;
      p = [(n % 2 ? 0.23 : -0.23) + r * Math.cos(a), (Math.floor(n / 2) - 2) * 0.42 + r * Math.sin(a), side * 0.07, n === 3 ? GREEN : WHITE];
    } else { var t = R(), e = Math.floor(R() * 4); p = e < 2 ? [e ? 0.5 : -0.5, (t * 2 - 1) * 1.1, 0, BLUE] : [t - 0.5, e === 2 ? 1.1 : -1.1, 0, BLUE]; }
    return tilt([p[0] * k, p[1] * k, p[2] * k, p[3]], -0.3);
  }
  var bars = [], bx = 0;
  [3, 1, 1, 2, 2, 1, 3, 1, 1, 1, 2, 3, 1, 2, 1, 1, 3, 2, 1, 1, 2, 1, 1, 3, 2, 1, 1, 2, 3, 1, 1, 1, 3, 1, 2].forEach(function (w, i) { if (i % 2 === 0) bars.push([bx, w]); bx += w; });
  var ink = []; bars.forEach(function (b, i) { for (var j = 0; j < b[1]; j++) ink.push(i); });
  function barcode() {
    if (R() < 0.13) return [(R() * 2 - 1) * 1.08, (R() - 0.5) * 0.022, 0.12, RED];
    var b = bars[ink[Math.floor(R() * ink.length)]];
    return [((b[0] + R() * b[1] * 0.86) / bx * 2 - 1) * 0.92, (R() * 2 - 1) * 0.6, (R() - 0.5) * 0.05, WHITE];
  }
  var rows = [[0.98, -0.3, 0.3, 0.07, WHITE, 5], [0.84, -0.2, 0.2, 0.03, BLUE, 2], [0.68, -0.6, 0.6, 0.008, BLUE, 3]];
  [0.5, 0.32, 0.14, -0.04].forEach(function (y, i) { rows.push([y, -0.6, [0.02, -0.1, 0.1, -0.05][i], 0.04, WHITE, 4], [y, 0.32, 0.6, 0.04, WHITE, 2]); });
  rows.push([-0.2, -0.6, 0.6, 0.008, BLUE, 3], [-0.4, -0.62, 0.62, 0.17, GREEN, 15], [-0.66, -0.35, 0.35, 0.03, BLUE, 3]);
  for (var q = 0; q < 14; q++) rows.push([-0.88 - (q % 3) * 0.06, -0.18 + (q * 7 % 11) * 0.035, -0.15 + (q * 7 % 11) * 0.035, 0.03, WHITE, 0.5]);
  var rowSum = rows.reduce(function (n, r) { return n + r[5]; }, 0);
  function receipt() {
    var x, y, c, v = R();
    if (v < 0.2) { var e = R(); c = BLUE; if (e < 0.38) { x = -0.76; y = (R() * 2 - 1) * 1.18; } else if (e < 0.76) { x = 0.76; y = (R() * 2 - 1) * 1.18; } else if (e < 0.88) { x = (R() * 2 - 1) * 0.76; y = 1.18; } else { x = (R() * 2 - 1) * 0.76; y = -1.18 - 0.05 * Math.abs((x * 8) % 2 - 1); } }
    else if (v < 0.28) { x = (R() * 2 - 1) * 0.76; y = (R() * 2 - 1) * 1.18; c = DIM; }
    else { var t = R() * rowSum, i = 0; while ((t -= rows[i][5]) > 0) i++; var r = rows[i]; x = r[1] + R() * (r[2] - r[1]); y = r[0] + (R() - 0.5) * r[3] * 1.4; c = r[4]; }
    return [x * 0.86, y * 0.86 - 0.04, 0.14 * Math.sin(y * 2.2), c];
  }
  function half(y) { return y > 0.1 ? 0.84 : 0.84 * Math.pow(Math.max(0, Math.cos((0.1 - y) / 1.25 * PI / 2)), 0.72); }
  function shield() {
    var v = R(), y, x;
    if (v < 0.42) { // plus sign
      if (R() < 0.5) { x = (R() * 2 - 1) * 0.15; y = (R() * 2 - 1) * 0.46; } else { x = (R() * 2 - 1) * 0.46; y = (R() * 2 - 1) * 0.15; }
      return [x, y + 0.08, R() < 0.5 ? 0.16 : -0.16, GREEN];
    }
    if (v < 0.5) { x = (R() * 2 - 1) * 0.84; return [x, 1 + 0.13 * (1 - Math.abs(x) / 0.84), (R() - 0.5) * 0.2, WHITE]; }
    y = 1 - R() * 2.14; x = half(y);
    if (v < 0.8) return [(R() < 0.5 ? -1 : 1) * x, y, (R() - 0.5) * 0.2, WHITE];
    return [(R() * 2 - 1) * x, y, (R() < 0.5 ? 1 : -1) * 0.08, BLUE];
  }

  /* ---------- engine ---------- */
  var VS = 'attribute vec3 a,b,ca,cb;attribute float r,g;uniform float m,t,asp,sp,sc,px;uniform vec2 rot,off;varying vec4 c;' +
    'void main(){float k=smoothstep(r*.45,r*.45+.55,m);vec3 p=mix(a,b,k);float w=sin(k*3.14159);' +
    'p+=w*.55*vec3(sin(r*91.+t),cos(r*57.+t*.8),sin(r*33.));p+=.007*vec3(sin(t*1.4+r*40.),cos(t*1.1+r*70.),0.);' +
    'float s=abs(g)>.5?1.:(sp>0.?0.:1.);float A=g>.5?(rot.y-.5)*.8-.3:g<-.5?-rot.y:rot.y*s,B=rot.x*s;' +
    'p=vec3(p.x*cos(A)+p.z*sin(A),p.y,p.z*cos(A)-p.x*sin(A));p=vec3(p.x,p.y*cos(B)-p.z*sin(B),p.y*sin(B)+p.z*cos(B));' +
    'float d=4./(4.-p.z);float tw=s<.5?.35+.35*sin(t+r*60.):1.;' +
    'gl_Position=vec4((p.x*d*sc+off.x)/asp+g*sp,p.y*d*sc+off.y,0.,1.);gl_PointSize=px*d*(.75+.7*r);' +
    'float al=clamp(.55+p.z*.6,.16,1.)*tw;c=vec4(mix(ca,cb,k)*al,al);}';
  var FS = 'precision mediump float;varying vec4 c;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=c*smoothstep(.5,.3,d);}';
  function engine(canvas, makers, n) {
    var gl = canvas.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: location.hash !== '#softgl' });
    if (!gl) return null;
    var pr = gl.createProgram();
    [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); gl.attachShader(pr, s); });
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    var buf = function (arr) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW); return b; };
    var rnd = [], grp = [], shapes = makers.map(function (mk, s) {
      var p = [], c = [];
      for (var i = 0; i < n; i++) { var v = mk(i); p.push(v[0], v[1], v[2]); c.push(v[3][0], v[3][1], v[3][2]); if (!s) { rnd.push(R()); grp.push(v[4] || 0); } }
      return { p: buf(p), c: buf(c) };
    });
    var use = function (name, b, size) { var l = gl.getAttribLocation(pr, name); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0); };
    use('r', buf(rnd), 1); use('g', buf(grp), 1);
    var U = {}; ['m', 't', 'asp', 'sp', 'sc', 'px', 'rot', 'off'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    var lost = false; canvas.addEventListener('webglcontextlost', function () { lost = true; });
    return function (o) {
      if (lost) return;
      var dpr = Math.min(devicePixelRatio || 1, 1.75), w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
      if (!w || !h) return;
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT);
      var i = Math.min(shapes.length - 1, Math.floor(o.stage)), j = Math.min(shapes.length - 1, i + 1);
      use('a', shapes[i].p, 3); use('ca', shapes[i].c, 3); use('b', shapes[j].p, 3); use('cb', shapes[j].c, 3);
      gl.uniform1f(U.m, o.stage - i); gl.uniform1f(U.t, o.t); gl.uniform1f(U.asp, w / h); gl.uniform1f(U.sp, o.sp); gl.uniform1f(U.sc, o.sc); gl.uniform1f(U.px, o.px * dpr);
      gl.uniform2f(U.rot, o.rx, o.ry); gl.uniform2f(U.off, o.x, o.y); gl.drawArrays(gl.POINTS, 0, n);
    };
  }
  function loop(node, draw) {
    if (calm) { draw(0); addEventListener('resize', function () { draw(0); }); return; }
    var on = false, raf = 0, tick = function (t) { draw(t / 1000); raf = on ? requestAnimationFrame(tick) : 0; };
    new IntersectionObserver(function (e) { on = e[e.length - 1].isIntersecting; if (on && !raf) raf = requestAnimationFrame(tick); }).observe(node);
  }

  /* ---------- hero ---------- */
  var hero = $('.hero'), mx = 0, my = 0, ex = 0, ey = 0, glass = $('.glass');
  if (!calm && matchMedia('(hover:hover)').matches) addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  var hc = document.createElement('canvas'); hc.setAttribute('aria-hidden', 'true'); hero.insertBefore(hc, hero.firstChild);
  var wide = innerWidth > 1000, stars = wide ? 420 : 200;
  var heroDraw = engine(hc, [function (i) {
    if (i < stars) return [(R() * 2 - 1) * 3, (R() * 2 - 1) * 1.6, -R(), R() < 0.2 ? WHITE : BLUE, 0];
    var left = i % 2, v = left ? capsule(0.62) : strip(0.56); v[4] = left ? -1 : 1; return v;
  }], wide ? 5400 : stars);
  if (!heroDraw) hc.remove();
  loop(hero, function (t) {
    ex += (mx - ex) * 0.06; ey += (my - ey) * 0.06;
    hero.style.setProperty('--hx', ex.toFixed(3)); hero.style.setProperty('--hy', ey.toFixed(3));
    glass.style.setProperty('--ry', (ex * 5 * Math.max(0, 1 - scrollY / 500)).toFixed(2) + 'deg');
    if (heroDraw) heroDraw({ stage: 0, t: t, sp: Math.max(0.6, 0.79 - Math.max(0, 1440 - innerWidth) / 9000), sc: 0.62 * Math.min(1, innerWidth / 1440), px: 2.3, rx: 0.25 - ey * 0.35, ry: 0.5 + Math.sin(t * 0.35) * 0.55 + ex * 0.5, x: 0, y: 0.1 });
  });

  /* ---------- story ---------- */
  var story = $('#story');
  if (story && !calm) {
    var sc = $('canvas', story), items = [].slice.call(story.querySelectorAll('li')), rail = [].slice.call(story.querySelectorAll('.rail i'));
    var draw = engine(sc, [function () { return capsule(1.05); }, barcode, receipt, shield], small ? 5200 : 11000), at = 0;
    if (draw) {
      story.classList.add('live3d');
      var goal = function () { var r = story.getBoundingClientRect(); return Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - innerHeight))); };
      var words = function () {
        var p = goal(), now = Math.min(3, Math.floor(p * 4));
        items.forEach(function (li, i) { li.classList.toggle('now', i === now); li.classList.toggle('past', i < now); });
        rail.forEach(function (x, i) { x.style.setProperty('--f', Math.max(0, Math.min(1, p * 4 - i)).toFixed(3)); });
      };
      addEventListener('scroll', words, { passive: true }); addEventListener('resize', words); words();
      loop(story, function (t) {
        // each shape rests for a while, then turns into the next one
        var p = goal() * 4 - 0.5, i = Math.max(0, Math.min(2, Math.floor(p))), f = Math.max(0, Math.min(1, (p - i - 0.22) / 0.56)), want = p < 0 ? 0 : i + f;
        at += (want - at) * 0.12;
        var narrow = innerWidth < 861, a = innerWidth / innerHeight;
        draw({ stage: Math.max(0, Math.min(2.9999, at)), t: t, sp: 0, sc: narrow ? Math.min(0.4, a * 0.72) : Math.min(0.66, a * 0.42), px: narrow ? 2 : 2.5,
          rx: 0.1 - ey * 0.15, ry: Math.sin(t * 0.5) * 0.42 + ex * 0.35, x: narrow ? 0 : a * 0.42, y: narrow ? 0.3 : -0.04 });
        ex += (mx - ex) * 0.04; ey += (my - ey) * 0.04;
      });
    }
  }

  /* ---------- scan a box in the demo ---------- */
  var T = window.hiraTill, play = $('#play');
  if (T && play) {
    var holder = document.createElement('div'), btn = document.createElement('button'), busy = false, turn = 0, audio;
    btn.type = 'button'; btn.textContent = 'Scan a box'; play.parentNode.insertBefore(holder, play); holder.appendChild(btn); holder.appendChild(play);
    var beep = function () {
      try {
        audio = audio || new (window.AudioContext || window.webkitAudioContext)();
        var o = audio.createOscillator(), g = audio.createGain(); o.type = 'square'; o.frequency.value = 2100; g.gain.value = 0.04;
        o.connect(g); g.connect(audio.destination); o.start(); o.stop(audio.currentTime + 0.09);
      } catch (e) { /* no sound on this device */ }
    };
    btn.onclick = function () {
      if (busy) return;
      T.take(); busy = true;
      var meds = T.meds.filter(function (m) { return m.stock; }), m = meds[(turn++ * 3 + 1) % meds.length];
      var o = document.createElement('div'), box = document.createElement('div'), s = document.createElement('small'), svg = '';
      o.className = 'scan'; box.className = 'box'; box.textContent = m.name; s.textContent = m.salt; box.appendChild(s);
      bars.forEach(function (b) { svg += '<rect x="' + b[0] + '" width="' + b[1] + '" height="20"/>'; });
      box.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 ' + bx + ' 20" preserveAspectRatio="none" aria-hidden="true">' + svg + '</svg>');
      o.appendChild(box); $('.till-in .pane').appendChild(o);
      setTimeout(function () { beep(); o.remove(); T.put(m); busy = false; }, calm ? 500 : 1150);
    };
  }
})();

/* Hero tour: plays muted on its own while in view; the button starts it again from the top with sound. */
(function () {
  var box = document.querySelector('.tour'); if (!box) return;
  var v = box.querySelector('video'), b = box.querySelector('.hear'), loud = false;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.connection && navigator.connection.saveData) || !('IntersectionObserver' in window);
  v.controls = false; b.hidden = false;
  function quiet() { var p = v.play(); if (p) p.catch(function () { v.controls = true; }); }
  b.addEventListener('click', function () { loud = true; v.loop = false; v.muted = false; v.volume = 1; v.currentTime = 0; v.controls = true; b.hidden = true; box.classList.add('on'); v.play(); v.focus(); });
  v.addEventListener('ended', function () { loud = false; v.controls = false; box.classList.remove('on'); b.querySelector('span').textContent = 'Watch again'; b.hidden = false; });
  if (!still) new IntersectionObserver(function (e) { if (loud) return; if (e[0].isIntersecting) { if (!v.ended) quiet(); } else v.pause(); }, { threshold: 0.25 }).observe(v);
})();
