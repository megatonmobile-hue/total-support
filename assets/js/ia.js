/* ==========================================================
   Total Support · Cobranza con IA (Agentico)
   Animaciones de cobranza-con-ia.html. JS sin dependencias.
   - Respeta prefers-reduced-motion (muestra estados finales fijos).
   - Cada animación se pausa cuando su sección no está en pantalla.
   ========================================================== */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (RM) root.classList.add('ia-rm');

  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return [].slice.call((c || d).querySelectorAll(s)); }
  function ic(n) { return '<svg class="ico" aria-hidden="true" focusable="false"><use href="#i-' + n + '"/></svg>'; }
  function reflow(el) { void el.offsetWidth; }
  function watch(el, thr, fn) {
    if (!el) return;
    if (!('IntersectionObserver' in window)) { fn(true); return; }
    new IntersectionObserver(function (es) { fn(es[es.length - 1].isIntersecting); }, { threshold: thr }).observe(el);
  }

  /* ---------------------------------------------------------
     1 · Fondo de ondas (canvas)
     --------------------------------------------------------- */
  function wave() {
    var c = $('.ia-wavebg'); if (!c || !c.getContext) return;
    var ctx = c.getContext('2d'), W = 0, H = 0, raf = 0, t0 = performance.now(), vis = false;
    function size() {
      var r = c.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width; H = r.height; if (!W || !H) return;
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (RM) draw(t0 + 4000);
    }
    function draw(now) {
      if (!W) return;
      var t = (now - t0) / 1000 * 0.55, hz = H * 0.46, NI = 78, NJ = 34;
      ctx.clearRect(0, 0, W, H);
      for (var j = 0; j < NJ; j++) {
        var z = j / (NJ - 1), p = Math.pow(z, 1.7), y0 = hz + (H - hz) * p * 1.05, sc = 0.25 + p * 1.9;
        for (var i = 0; i < NI; i++) {
          var u = i / (NI - 1) - 0.5, x = W * 0.5 + u * W * sc * 1.25;
          if (x < -8 || x > W + 8) continue;
          var w = Math.sin(u * 9 + t * 2 + j * 0.35) + Math.sin(u * 5 - t * 1.3 + j * 0.2) * 0.6;
          var b = (w + 1.6) / 3.2, y = y0 - w * (6 + p * 34);
          var al = (0.1 + p * 0.55) * (0.4 + b * 0.6);
          ctx.fillStyle = 'rgba(' + Math.round(40 + (1 - b) * 10) + ',' + Math.round(150 + b * 70) + ',' + Math.round(222 - b * 50) + ',' + al.toFixed(3) + ')';
          var r = 0.6 + p * 1.9 * (0.5 + b * 0.5);
          ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
        }
      }
    }
    function frame(now) { if (!vis) return; if (!d.hidden) draw(now); raf = requestAnimationFrame(frame); }
    size();
    if ('ResizeObserver' in window) new ResizeObserver(size).observe(c); else window.addEventListener('resize', size);
    if (RM) return;
    watch($('.ia-hero'), 0.05, function (v) {
      vis = v; cancelAnimationFrame(raf);
      if (v) raf = requestAnimationFrame(frame);
    });
  }

  /* ---------------------------------------------------------
     2 · Esfera del agente
     --------------------------------------------------------- */
  var CASES = [
    { n: 'Martín', id: '48.213', seg: 'ALTO', p: '0,14', pv: 0.62, cell: 23,
      steps: ['cartera', 'score', 'chat', 'bcra', 'decide', 'call', 'send', 'happy', 'done'],
      chat: '¿Cuánto debo?', bcra: [1, 1, 5], ins: 'Paga a otros, no a nosotros',
      dec: { t: 'Llamar', bg: '#2CC7D8', fg: '#0E1A22', hc: '#2CC7D8' },
      call: ['Martín, hoy tenés 40% OFF.', '¡Dale, mandame el link!'], send: 'Tu link con 40% OFF, como hablamos.' },
    { n: 'Laura', id: '51.907', seg: 'MEDIO', p: '0,03', pv: 0.22, cell: 41,
      steps: ['cartera', 'score', 'chat', 'decide', 'wait', 'done'],
      chat: 'Sin respuesta hace 2 días',
      dec: { t: 'Esperar', bg: '#FFFFFF', fg: '#0C4572', hc: '#BFD3DD' }, wait: '26 oct' },
    { n: 'Diego', id: '62.018', seg: 'BAJO', p: '0,02', pv: 0.14, cell: 12,
      steps: ['cartera', 'score', 'chat', 'bcra', 'decide', 'lineas', 'send', 'done'],
      chat: 'Estoy complicado este mes', bcra: [5, 4, 5], ins: 'Complicado en todo el sistema',
      dec: { t: 'Enviar', bg: '#2CC7D8', fg: '#0E1A22', hc: '#2CC7D8' }, send: 'Empezá con $38.900 por mes.' },
    { n: 'Sergio', id: '39.554', seg: 'TOP', p: '0,22', pv: 0.8, cell: 52,
      steps: ['cartera', 'score', 'chat', 'decide', 'esc', 'done'],
      chat: 'Yo ya pagué con un tercero',
      dec: { t: 'Escalar', bg: '#F7B37A', fg: '#0E1A22', hc: '#F7B37A' } }
  ];
  var DUR = { happy: 3, cartera: 2, score: 2, chat: 2, bcra: 2, portal: 2, decide: 2, call: 3, lineas: 2, send: 2, wait: 2, esc: 2, done: 1 };
  var TITLES = {
    happy: function (c) { return c.n + ' se puso al día'; },
    cartera: function (c) { return 'Abre el caso ' + c.id; },
    score: 'Calcula el scoring', chat: 'Lee WhatsApp', bcra: 'Consulta el BCRA', portal: 'Mira el portal', decide: 'Decide',
    call: function (c) { return 'Llama a ' + c.n; },
    lineas: 'Elige una línea sana', send: 'Envía por WhatsApp', wait: 'Espera', esc: 'Pasa a una especialista', done: 'Resuelto'
  };
  var TOOLOF = { score: 'datos', chat: 'wa', send: 'wa', lineas: 'wa', bcra: 'bank', portal: 'portal', call: 'call', decide: 'brain', cartera: 'brain', esc: 'mail', done: 'mail', happy: 'mail', wait: 'brain' };
  var TOOLS = [['brain', -128, 56], ['wa', -90, 64], ['mail', -52, 56], ['portal', -14, 56], ['call', 24, 56], ['bank', 62, 56], ['datos', 100, 56]];
  var DBL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12.5l4.5 4.5L15 8.5"/><path d="M9.5 15.5L11 17l8.5-9"/></svg>';

  function content(c, s, t) {
    var T = TITLES[s]; T = typeof T === 'function' ? T(c) : T;
    var h = '<div class="ia-ttl">' + T + '</div>', i;
    switch (s) {
      case 'cartera':
        h += '<div class="ia-grid" aria-hidden="true">';
        for (i = 0; i < 60; i++) h += '<i' + (i === c.cell ? ' class="on"' : '') + '></i>';
        h += '</div>'; break;
      case 'score':
        h += '<div class="ia-gw"><svg viewBox="0 0 220 128" aria-hidden="true"><path d="M20 112A90 90 0 0 1 200 112" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="14" stroke-linecap="round"/><path class="ia-gauge" d="M20 112A90 90 0 0 1 200 112" fill="none" stroke="#2CC7D8" stroke-width="14" stroke-linecap="round" stroke-dasharray="282.74" style="--L:282.74;stroke-dashoffset:' + (282.74 * (1 - c.pv)).toFixed(1) + '"/></svg><b>' + c.p + '</b></div><span class="ia-chip soft">Segmento ' + c.seg + '</span>'; break;
      case 'chat':
        h += '<div class="ia-chat"><span class="w">' + ic('chat') + '</span><div class="b">' + c.chat + '</div></div>'; break;
      case 'bcra':
        var lab = ['Banco', 'Tarjeta', 'Nosotros'], col = { 1: '#2CD8A3', 4: '#F2994A', 5: '#E5675A' };
        h += '<div class="ia-bcra">' + c.bcra.map(function (n, k) { return '<div><b style="background:' + col[n] + ';color:#0E1A22">' + n + '</b><span>' + lab[k] + '</span></div>'; }).join('') + '</div><span class="ia-chip soft">' + c.ins + '</span>'; break;
      case 'portal':
        h += '<div class="ia-por"><div><b>4</b><span>entradas</span></div><svg viewBox="0 0 160 70" aria-hidden="true"><path d="M0 60C20 58 30 20 55 24S90 56 110 30 140 8 160 10" fill="none" stroke="#2CC7D8" stroke-width="3" stroke-linecap="round"/></svg></div>'; break;
      case 'decide':
        h += '<img class="ia-core" src="assets/img/ia/orbe.webp" alt="" width="104" height="91"><span class="ia-chip big" style="background:' + c.dec.bg + ';color:' + c.dec.fg + '">' + c.dec.t + '</span>'; break;
      case 'call':
        var bars = ''; for (i = 0; i < 11; i++) bars += '<i style="animation-delay:-' + (i * 0.09).toFixed(2) + 's"></i>';
        h += '<div class="ia-call"><i></i><i></i><b>' + c.n.charAt(0) + '</b></div><div class="ia-bars" aria-hidden="true">' + bars + '</div><div class="ia-cl">' + c.call[Math.min(t, 1)] + '</div>'; break;
      case 'lineas':
        h += '<div class="ia-lin"><div class="on" style="color:#2CD8A3">' + ic('phone-mobile') + '</div><div class="off" style="color:#F2994A">' + ic('phone-mobile') + '</div><div class="off" style="color:#E5675A">' + ic('phone-mobile') + '</div></div><span class="ia-chip ok">' + ic('check') + 'Calidad alta · plantilla aprobada</span>'; break;
      case 'send':
        h += '<div class="ia-snd">' + c.send + '<small>entregado ' + DBL + '</small></div>'; break;
      case 'wait':
        h += '<img class="ia-wt" src="assets/img/ia/reloj.webp" alt="" width="65" height="110"><div class="ia-sub">vuelve el ' + c.wait + '</div>'; break;
      case 'esc':
        h += '<img class="ia-es" src="assets/img/ia/auriculares.webp" alt="" width="81" height="110"><div class="ia-sub">con el caso ya resumido</div>'; break;
      case 'happy':
        h += '<div class="ia-hp"><img src="assets/img/ia/cliente.webp" alt="" width="196" height="196"><i></i></div><span class="ia-chip ok">' + ic('check') + 'Pagó la primera cuota</span>'; break;
      case 'done':
        h += '<div class="ia-okc">' + ic('check') + '</div>'; break;
    }
    return h;
  }
  function colorFor(c, s) {
    if (s === 'happy' || s === 'done') return '#2CD8A3';
    var i = c.steps.indexOf(s), di = c.steps.indexOf('decide');
    return (di >= 0 && i >= di) ? c.dec.hc : '#2CC7D8';
  }
  function expand(ci) {
    var c = CASES[ci], out = [];
    c.steps.forEach(function (s, si) { for (var t = 0; t < DUR[s]; t++) out.push({ c: ci, s: s, t: t, si: si }); });
    return out;
  }

  function orb() {
    var box = $('#ia-orb'); if (!box) return;
    var tilt = $('.ia-tilt', box), huec = $('.ia-huec', box), ctr = $('#ia-ctr'), prog = $('#ia-prog'), fin = $('#ia-fin'),
        ring = $('#ia-ring1'), spin = $('#ia-spin'), syn = $('#ia-syn'), spec = $('#ia-spec'), pts = $('.ia-pts', box), hero = $('.ia-hero');
    var NS = 'http://www.w3.org/2000/svg', i;

    function fit() { box.style.setProperty('--k', (box.clientWidth / 560).toFixed(4)); }
    fit();
    if ('ResizeObserver' in window) new ResizeObserver(fit).observe(box); else window.addEventListener('resize', fit);

    for (i = 0; i < 15; i++) {
      var p = d.createElement('i'); p.className = 'ia-pt';
      p.style.setProperty('--a', (i * 24) + 'deg'); p.style.animationDelay = (-i * 0.24).toFixed(2) + 's';
      pts.appendChild(p);
    }

    // herramientas que giran alrededor de la esfera
    var toolEl = {}, toolAng = {}, spinT0 = performance.now();
    TOOLS.forEach(function (t, k) {
      var a = t[1] * Math.PI / 180, w = d.createElement('div'), im = d.createElement('img');
      w.className = 'ia-tlw'; w.style.setProperty('--i', k);
      w.style.left = (280 + 292 * Math.cos(a)).toFixed(1) + 'px'; w.style.top = (280 + 292 * Math.sin(a)).toFixed(1) + 'px';
      im.className = 'ia-tl'; im.alt = ''; im.width = t[2]; im.height = t[2]; im.decoding = 'async';
      im.src = t[0] === 'wa' ? 'assets/img/ia/whatsapp.webp' : 'assets/img/ia/tool-' + t[0] + '.svg';
      im.style.setProperty('--sc', 1); im.style.opacity = 0.62;
      w.appendChild(im); spin.appendChild(w); toolEl[t[0]] = im; toolAng[t[0]] = t[1];
    });
    function setTool(name) {
      Object.keys(toolEl).forEach(function (k) {
        var on = k === name, im = toolEl[k];
        im.style.setProperty('--sc', on ? 1.32 : 1); im.style.opacity = on ? 1 : 0.62;
        im.style.filter = on ? 'drop-shadow(0 0 16px #2CC7D8)' : 'none';
      });
    }

    // sinapsis dentro de la esfera
    syn.setAttribute('viewBox', '0 0 408 408');
    var nodes = [], links = [], gL = d.createElementNS(NS, 'g'), gN = d.createElementNS(NS, 'g'), core = d.createElementNS(NS, 'circle');
    for (i = 0; i < 28; i++) {
      var r = Math.sqrt(125 * 125 + (190 * 190 - 125 * 125) * (i + 0.5) / 28), th = i * 2.39996;
      nodes.push({ x: 204 + r * Math.cos(th), y: 204 + r * Math.sin(th), a: th * 180 / Math.PI });
    }
    var seen = {};
    nodes.forEach(function (n, a) {
      var near = nodes.map(function (m, b) { return { b: b, dd: (m.x - n.x) * (m.x - n.x) + (m.y - n.y) * (m.y - n.y) }; })
        .filter(function (o) { return o.b !== a; }).sort(function (x, y) { return x.dd - y.dd; }).slice(0, 2);
      near.forEach(function (o) {
        var key = a < o.b ? a + '-' + o.b : o.b + '-' + a; if (seen[key]) return; seen[key] = 1;
        var l = d.createElementNS(NS, 'line');
        l.setAttribute('x1', n.x.toFixed(1)); l.setAttribute('y1', n.y.toFixed(1)); l.setAttribute('x2', nodes[o.b].x.toFixed(1)); l.setAttribute('y2', nodes[o.b].y.toFixed(1));
        gL.appendChild(l); links.push({ el: l, a: a, b: o.b });
      });
      var l2 = d.createElementNS(NS, 'line');
      l2.setAttribute('x1', n.x.toFixed(1)); l2.setAttribute('y1', n.y.toFixed(1)); l2.setAttribute('x2', 204); l2.setAttribute('y2', 204);
      gL.appendChild(l2); links.push({ el: l2, a: a, b: -1 });
      var c = d.createElementNS(NS, 'circle'); c.setAttribute('cx', n.x.toFixed(1)); c.setAttribute('cy', n.y.toFixed(1));
      gN.appendChild(c); n.el = c;
    });
    core.setAttribute('cx', 204); core.setAttribute('cy', 204);
    syn.appendChild(gL); syn.appendChild(gN); syn.appendChild(core);
    function rot() { return ((performance.now() - spinT0) / 150000 * 360) % 360; }
    function setSyn(ang) {
      nodes.forEach(function (n) {
        n.on = ang !== null && Math.abs(((n.a - ang) % 360 + 540) % 360 - 180) < 40;
        n.el.setAttribute('r', n.on ? 4.2 : 2.2); n.el.setAttribute('fill', n.on ? '#BFF7FC' : 'rgba(44,199,216,.38)');
      });
      links.forEach(function (l) {
        var on = nodes[l.a].on && (l.b < 0 || nodes[l.b].on);
        var sp = l.b < 0; l.el.setAttribute('stroke', on ? (sp ? 'rgba(191,247,252,.28)' : 'rgba(191,247,252,.75)') : (sp ? 'rgba(44,199,216,.05)' : 'rgba(44,199,216,.15)')); l.el.setAttribute('stroke-width', on ? 1.5 : 1);
      });
      core.setAttribute('r', ang !== null ? 10 : 6); core.setAttribute('fill', ang !== null ? 'rgba(191,247,252,.55)' : 'rgba(44,199,216,.4)');
    }
    setSyn(null);

    // pintar un cuadro de la secuencia
    var curKey = '';
    function paint(f, fast) {
      var c = CASES[f.c], key = f.c + ':' + f.s;
      if (key !== curKey) {
        curKey = key;
        ctr.innerHTML = content(c, f.s, f.t);
        if (!fast) [].forEach.call(ctr.children, function (n) { n.classList.add('ia-in'); });
        prog.innerHTML = c.steps.map(function (s, k) { return '<i class="' + (k < f.si ? 'd' : k === f.si ? 'c' : '') + '"></i>'; }).join('');
        var tool = TOOLOF[f.s]; setTool(tool); setSyn(tool ? toolAng[tool] + rot() : null);
        tilt.style.setProperty('--hc', colorFor(c, f.s));
        huec.classList.remove('ia-dec');
        if (f.s === 'decide') { reflow(huec); huec.classList.add('ia-dec'); }
        ring.classList.remove('beat'); reflow(ring); ring.classList.add('beat');
      } else if (f.s === 'call') {
        var cl = $('.ia-cl', ctr); if (cl) cl.textContent = c.call[Math.min(f.t, 1)];
      }
      ctr.classList.toggle('ia-fastblur', fast);
      prog.style.opacity = fast ? 0 : 1;
    }

    // inclinación con el mouse
    if (!RM && window.matchMedia && matchMedia('(hover:hover)').matches && hero) {
      hero.addEventListener('mousemove', function (e) {
        var r = box.getBoundingClientRect();
        var dx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / r.width));
        var dy = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / r.height));
        tilt.style.transform = 'perspective(1100px) rotateX(' + (-dy * 9).toFixed(2) + 'deg) rotateY(' + (dx * 11).toFixed(2) + 'deg)';
        spec.style.left = (140 + dx * 50).toFixed(0) + 'px'; spec.style.top = (122 + dy * 36).toFixed(0) + 'px';
      });
      hero.addEventListener('mouseleave', function () { tilt.style.transform = ''; spec.style.left = ''; spec.style.top = ''; });
    }

    // estado final fijo (movimiento reducido)
    if (RM) { paint({ c: 0, s: 'decide', t: 0, si: 4 }, false); return; }

    // secuencia
    var SLOW = 480, BLUR = 120, frames = expand(0), F = frames.length, k = 0, phase = 'boot', timer = 0, running = false;
    [1, 2, 3, 0, 1, 2].forEach(function (ci) { frames = frames.concat(expand(ci)); });
    frames = frames.slice(0, F + 75);
    function tick() {
      if (!running) return;
      if (d.hidden) { timer = setTimeout(tick, 500); return; }
      var f = frames[k];
      if (!f) { toFin(); return; }
      var slow = k < F, delay = slow ? SLOW : Math.max(32, SLOW * Math.pow(0.84, k - F));
      paint(f, delay < BLUR);
      if (!slow) huec.style.filter = 'hue-rotate(' + Math.min(40, (k - F) * 4) + 'deg)';
      k++; timer = setTimeout(tick, delay);
    }
    function toFin() { phase = 'fin'; ctr.innerHTML = ''; prog.innerHTML = ''; setTool(null); setSyn(null); curKey = ''; fin.classList.add('on'); timer = setTimeout(toOff, 2300); }
    function toOff() { phase = 'off'; huec.classList.add('ia-off'); timer = setTimeout(toBoot, 1200); }
    function toBoot() {
      phase = 'boot'; huec.classList.remove('ia-off'); fin.classList.remove('on'); huec.style.filter = '';
      tilt.style.setProperty('--hc', '#2CC7D8'); tilt.classList.add('ia-boot'); timer = setTimeout(toRun, 1500);
    }
    function toRun() { phase = 'run'; tilt.classList.remove('ia-boot'); k = 0; tick(); }
    function resume() { ({ run: tick, fin: toFin, off: toOff, boot: toBoot })[phase](); }
    tilt.classList.add('ia-boot');
    watch(hero, 0.12, function (v) {
      if (v && !running) { running = true; resume(); }
      else if (!v && running) { running = false; clearTimeout(timer); }
    });
  }

  /* ---------------------------------------------------------
     3 · Carrera de pagos (5,4×)
     --------------------------------------------------------- */
  function race() {
    var sec = $('.ia-crit'); if (!sec) return;
    var cM = $('#cM'), cA = $('#cA'), timer = 0, raf = 0, on = false;
    function fmt(v) { return v.toFixed(1).replace('.', ','); }
    if (RM) { cM.textContent = '2,6'; cA.textContent = '14,0'; return; }
    function run() {
      if (!on) return;
      sec.classList.remove('go'); cM.textContent = '0,0'; cA.textContent = '0,0'; reflow(sec); sec.classList.add('go');
      var st = performance.now() + 300;
      (function step(now) {
        var p = Math.min(1, Math.max(0, (now - st) / 2200)), e = 1 - Math.pow(1 - p, 3);
        cM.textContent = fmt(2.6 * e); cA.textContent = fmt(14 * e);
        if (p < 1 && on) raf = requestAnimationFrame(step);
      })(performance.now());
      timer = setTimeout(function () { sec.classList.remove('go'); timer = setTimeout(run, 500); }, 7000);
    }
    watch(sec, 0.4, function (v) {
      on = v; clearTimeout(timer); cancelAnimationFrame(raf);
      if (v) run();
    });
  }

  /* ---------------------------------------------------------
     4 · Línea de tiempo del cliente
     --------------------------------------------------------- */
  function monitor() {
    var sec = $('.ia-mon'); if (!sec || RM) return;
    var timer = 0, on = false;
    function run() {
      if (!on) return;
      sec.classList.add('go');
      timer = setTimeout(function () { sec.classList.remove('go'); timer = setTimeout(run, 500); }, 13500);
    }
    watch(sec, 0.35, function (v) {
      on = v; clearTimeout(timer);
      if (v) { sec.classList.remove('go'); reflow(sec); run(); }
    });
  }

  /* ---------------------------------------------------------
     5 · Quién cobra: la IA asigna cada caso
     --------------------------------------------------------- */
  function agents() {
    var asg = $('#ia-asg'), tx = $('#ia-asg-t'), sec = $('.ia-ags'); if (!asg || !sec) return;
    var T = ['Caso 48.213 · intención alta → Sofi le escribe ahora', 'Caso 70.442 · pidió hablar → Tomás lo llama en 5 min', 'Caso 39.554 · dice que ya pagó → pasa a una especialista'];
    var n = 0, iv = 0;
    function set(i) {
      n = i; asg.setAttribute('data-i', i); tx.textContent = T[i];
      if (!RM) { tx.classList.remove('ia-in'); reflow(tx); tx.classList.add('ia-in'); }
    }
    if (RM) return;
    watch(sec, 0.25, function (v) {
      clearInterval(iv);
      if (v) iv = setInterval(function () { if (!d.hidden) set((n + 1) % 3); }, 4600);
    });
  }

  /* ---------------------------------------------------------
     6 · Experiencia del cliente (celular + la IA mirando)
     --------------------------------------------------------- */
  var WA = [
    'Hola Martín, te dejo el link para que veas tu saldo y las opciones disponibles para regularizarlo. Es rápido y sin compromiso.',
    'Hola Martín, si 12 cuotas no te alcanzan, podemos extender el plan. Tenés hasta 36 cuotas disponibles (con un pequeño interés a partir de la cuota 13). Pensado para que la cuota mensual te quede cómoda.',
    'Hola Martín, Soy del equipo de Tu empresa. Vi que tenés un saldo pendiente y quiero ayudarte a regularizarlo de la forma que mejor te quede. Tenemos opciones flexibles según tu situación.'
  ];
  var L_COMMON = [[1, 'Envió la plantilla por WhatsApp', 'envio'], [3, 'Leyó el mensaje', 'leido'], [5, 'Tocó «Simular planes»', 'click']];
  var PF = [
    { max: 26, msg: 0, title: 'hoy podés ponerte al día.', scr: [['wa', 0], ['home', 6], ['spin', 15], ['ok', 18]], okT: 'Listo, Martín.<br>Ya estás al día.', okSub: 'Pagaste todo con 50% OFF',
      fing: [[3, 5, 4, '.wa-btn'], [11, 14, 12, '.ta-door.dark']],
      logs: L_COMMON.concat([[14, 'Eligió pagar todo · 50% OFF', 'eligio'], [15, 'Abrió el pago seguro', 'pagar'], [18, 'Pago registrado', 'pago'], [21, 'Agradece y cierra el caso', 'agente']]) },
    { max: 28, msg: 1, title: 'elegí la cuota que te quede cómoda.', scr: [['wa', 0], ['home', 6], ['slider', 14], ['spin', 20], ['ok', 22]], n: 36, amt: '69.028', ticks: [36, 24, 18, 12], okT: 'Tu plan ya está en\u00a0marcha.', okSub: 'Primera cuota de 36 pagada',
      fing: [[3, 5, 4, '.wa-btn'], [11, 13, 12, '.ta-door.dark'], [16, 19, 17, '.ta-btn']],
      logs: L_COMMON.concat([[13, 'Vio las cuotas', 'vio_cuotas'], [19, 'Eligió 36 cuotas', 'eligio'], [20, 'Abrió el pago seguro', 'pagar'], [22, 'Pago registrado', 'pago'], [25, 'Agenda el aviso de la próxima cuota', 'agente']]) },
    { max: 28, msg: 2, title: 'queremos ayudarte. Empezá con lo que puedas.', scr: [['wa', 0], ['home', 6], ['slider', 14], ['spin', 19], ['ok', 21]], n: 48, amt: '57.689', ticks: [48, 36, 24, 18, 12], okT: 'Gracias, Martín.<br>Te acompañamos cuota\u00a0a\u00a0cuota.', okSub: 'Primera cuota de 48 pagada',
      fing: [[3, 5, 4, '.wa-btn'], [11, 13, 12, '.ta-door.dark'], [15, 18, 16, '.ta-btn']],
      logs: L_COMMON.concat([[13, 'Vio las cuotas', 'vio_cuotas'], [18, 'Eligió 48 cuotas', 'eligio'], [19, 'Abrió el pago seguro', 'pagar'], [21, 'Pago registrado', 'pago'], [24, 'Lo acompaña cuota a cuota', 'agente']]) }
  ];
  var TAGC = { envio: '#2CC7D8', leido: '#2CC7D8', click: '#F7B37A', vio_cuotas: '#2CC7D8', eligio: '#F7B37A', pagar: '#2CC7D8', pago: '#2CD8A3', agente: '#2CD8A3' };
  var S_TAG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1"/></svg>';
  var S_CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var S_LOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
  var S_ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14L4 9l5-5"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/></svg>';
  var S_BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  var S_MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  var S_VIDEO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6" width="14" height="12" rx="2"/><path d="M22 8l-6 4 6 4z"/></svg>';
  var S_PHONE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.9.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>';

  function brand() { return '<div class="ta-top"><span class="ta-brand"><span class="ta-ts">Ts</span>Total Support</span><span class="ta-with">junto a <b>Tu empresa</b></span></div>'; }
  function sWA(P) {
    return '<div class="wa-app"><div class="wa-h">' + S_BACK + '<span class="wa-av">T</span><div style="flex:1"><div class="wa-n">Tu empresa <span class="wa-ok">' + S_CHECK + '</span></div><div class="wa-s">Cuenta de empresa</div></div>' + S_VIDEO + S_PHONE + '</div>' +
      '<div class="wa-c"><div class="wa-day">HOY</div><div class="wa-sys">Esta empresa usa un servicio seguro de Meta para administrar este chat.</div>' +
      '<div class="wa-b"><div class="wa-tx">' + WA[P.msg] + '<span class="wa-tm">09:41</span></div><div class="wa-btn">' + S_ARROW + 'Simular planes</div><div class="wa-btn">' + S_ARROW + 'No me interesa</div></div></div>' +
      '<div class="wa-in"><span>Mensaje</span><span class="wa-mic">' + S_MIC + '</span></div></div>';
  }
  function doors(i) {
    var all = '<div class="ta-door dark ta-fade d1"><div class="k row"><span>Pagá todo hoy</span><span class="ta-chip">' + S_TAG + '50% OFF · hasta el 31/10</span></div><div class="big">$ 809.885</div><div class="was">en vez de <s>$ 1.619.772</s></div></div>' +
      '<div class="ta-door light ta-fade d2"><div class="k">Pagá en cuotas</div><div class="big">$ 142.727<small>por mes</small></div><div class="was" style="font-size:14px">hasta 12 cuotas</div></div>';
    if (i === 0) return all;
    var cuo = function (amt, n, cls, dl) { return '<div class="ta-door ' + cls + ' ta-fade ' + dl + '"><div class="k">Pagá en cuotas</div><div class="big">$ ' + amt + '<small>por mes</small></div><div class="was" style="font-size:14px">hasta ' + n + ' cuotas</div></div>'; };
    if (i === 1) return cuo('69.028', 36, 'dark', 'd1') + '<div class="ta-door light ta-fade d2"><div class="k row"><span>Pagá todo hoy</span><span class="ta-chip">' + S_TAG + '50% OFF</span></div><div class="big">$ 809.885</div></div>';
    return cuo('57.689', 48, 'dark', 'd1');
  }
  function sHome(P, i) {
    return '<div class="ta-view">' + brand() + '<div class="ta-steps"><i class="on"></i><i></i><i></i></div>' +
      '<h2 class="ta-hi big"><span class="ta-name">MARTÍN,</span> ' + P.title + '</h2>' +
      '<div class="ta-doors" hidden>' + doors(i) + '<div class="ta-links ta-fade d3"><span>Ver más opciones</span></div>' +
      (i < 2 ? '<div class="ta-links ta-fade d3"><span>Hoy no puedo, elijo una fecha</span></div>' : '') +
      '<div class="ta-links ta-fade d3"><span>Esto no es mío</span><span>Hablar con una persona</span></div></div>' +
      '<span class="ta-g"></span><div class="ta-legit">Gestión autorizada por Tu empresa · DNI terminado en 4821</div></div>';
  }
  function sSlider(P) {
    var t = P.ticks.map(function (n, k) { return '<span class="' + (k === 0 ? 'on' : '') + '"><b>' + n + '</b>cuotas</span>'; }).join('') + '<span><b>Todo</b>1 pago<em>50% OFF</em></span>';
    return '<div class="ta-view">' + '<div class="ta-top"><span class="ta-back">' + S_BACK.replace('<svg ', '<svg width="18" height="18" ') + '</span><span class="ta-brand"><span class="ta-ts">Ts</span>Total Support</span></div>' +
      '<div class="ta-steps"><i class="ok"></i><i class="on"></i><i></i></div><h2 class="ta-hi">Elegí cuánto podés</h2>' +
      '<div class="ta-card"><div class="ta-sec">Por mes</div><div class="ta-amt">$ ' + P.amt + '</div><div class="ta-rng"><span class="ta-knob"></span></div><div class="ta-ticks">' + t + '</div></div>' +
      '<div class="ta-pl"><b>' + P.n + '</b> cuotas de <b>$ ' + P.amt + '</b></div><span class="ta-g"></span>' +
      '<div class="ta-btn">Pagar la primera cuota · $ ' + P.amt + '</div><div class="ta-safe">' + S_LOCK + 'Pago seguro · Visa, Mastercard, Maestro, Cabal</div></div>';
  }
  function sSpin() {
    return '<div class="ta-view" style="align-items:center;justify-content:center;text-align:center"><div class="ta-spin"></div><h2 class="ta-hi" style="margin-top:14px;font-size:24px">Abriendo el pago seguro</h2><p class="ta-tag">No cierres esta pantalla</p></div>';
  }
  function sOk(P) {
    var cf = '', cols = ['#2CC7D8', '#2CD8A3', '#F7B37A', '#0C4572', '#BFF7FC'], i;
    for (i = 0; i < 22; i++) cf += '<i style="left:' + ((i * 37) % 100) + '%;background:' + cols[i % 5] + ';animation-delay:' + ((i % 7) * 0.12).toFixed(2) + 's"></i>';
    return '<div class="ta-view" style="align-items:center;text-align:center"><div class="ta-conf">' + cf + '</div><span class="ta-g"></span><div class="ta-check">' + S_CHECK + '</div>' +
      '<h2 class="ta-hi" style="margin-top:10px">' + P.okT + '</h2><p class="ta-ph">' + P.okSub + '</p><span class="ta-g"></span></div>';
  }

  function experience() {
    var sec = $('.ia-exp'); if (!sec) return;
    var screen = $('#ta-screen'), finger = $('#ta-finger'), ta = $('.ta', sec), log = $('#ia-log'), flash = $('#ia-flash'), pulse = $('#ia-pulse');
    var btns = $$('.ia-perf', sec), perf = 0, ph = 0, curKey = '', iv = 0, vis = false;

    function addLog(l) {
      log.innerHTML = '<div class="ia-row ia-in"><span class="dt" style="background:' + TAGC[l[2]] + '"></span><span class="t">' + l[1] + '</span><span class="tg">' + l[2] + '</span></div>';
      if (!RM && flash.animate) {
        flash.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: 'ease-out' });
        pulse.animate([{ top: '-6px', opacity: 1 }, { top: '18px', opacity: 0 }], { duration: 600, easing: 'ease-in' });
      }
    }
    function render(name, P) {
      if (name === 'wa') return sWA(P);
      if (name === 'home') return sHome(P, perf);
      if (name === 'slider') return sSlider(P);
      if (name === 'spin') return sSpin();
      return sOk(P);
    }
    function update() {
      var P = PF[perf], si = 0;
      P.scr.forEach(function (s, i) { if (ph >= s[1]) si = i; });
      var name = P.scr[si][0], start = P.scr[si][1], key = perf + ':' + name;
      if (key !== curKey) { curKey = key; screen.innerHTML = render(name, P); }
      if (name === 'home') {
        var big = (ph - start) < 3, hi = $('.ta-hi', screen), dr = $('.ta-doors', screen);
        if (hi && hi.classList.contains('big') !== big) hi.classList.toggle('big', big);
        if (dr && dr.hidden !== big) dr.hidden = big;
      }
      var fd = null;
      P.fing.forEach(function (f) { if (ph >= f[0] && ph <= f[1]) fd = f; });
      var tg = fd && !RM ? $(fd[3], screen) : null;
      if (tg) {
        var tr = ta.getBoundingClientRect(), r = tg.getBoundingClientRect(), sc = tr.width / 375 || 0.65;
        finger.style.left = ((r.left + r.width / 2 - tr.left) / sc).toFixed(0) + 'px';
        finger.style.top = ((r.top + r.height * 0.55 - tr.top) / sc).toFixed(0) + 'px';
        finger.style.opacity = 1; finger.classList.toggle('tap', ph === fd[2]);
      } else { finger.style.opacity = 0; finger.classList.remove('tap'); }
      P.logs.forEach(function (l) { if (l[0] === ph) addLog(l); });
      btns.forEach(function (b, i) { var bar = $('.bar', b); if (bar) bar.style.width = (i === perf && !RM ? Math.min(100, ph / P.max * 100) : 0) + '%'; });
    }
    function setPerf(n) {
      perf = n; ph = RM ? 12 : 0; curKey = ''; log.innerHTML = '';
      btns.forEach(function (b, i) { b.setAttribute('aria-pressed', i === n ? 'true' : 'false'); });
      update();
      if (RM) { var last = null; PF[perf].logs.forEach(function (l) { if (l[0] <= ph) last = l; }); if (last) addLog(last); }
    }
    function loop() {
      clearInterval(iv);
      if (!vis || RM) return;
      iv = setInterval(function () {
        if (d.hidden) return;
        ph++;
        if (ph > PF[perf].max) setPerf((perf + 1) % 3); else update();
      }, 500);
    }
    btns.forEach(function (b, i) { b.addEventListener('click', function () { setPerf(i); }); });
    setPerf(0);
    if (RM) return;
    watch(sec, 0.3, function (v) { vis = v; if (v) setPerf(perf); loop(); });
  }

  /* ---------------------------------------------------------
     7 · Planes por etapa
     --------------------------------------------------------- */
  function pricing() {
    var tabs = $$('#ia-prt button'), panels = $$('[data-p]'), tag = $('#ia-prtag'), g = $('#ia-prg');
    if (!tabs.length) return;
    var TAGS = { ia: 'Pagás solo un porcentaje de lo que cobramos.', pre: 'Última oportunidad antes del juicio.', jud: 'Cuando lo extrajudicial no alcanza, vamos a juicio.' };
    var l = $('.ia-prar.l'), r = $('.ia-prar.r');
    function upd() {
      if (!g || !l || !r) return;
      l.disabled = g.scrollLeft < 4; r.disabled = g.scrollLeft + g.clientWidth >= g.scrollWidth - 4;
    }
    tabs.forEach(function (b) {
      b.addEventListener('click', function () {
        var t = b.getAttribute('data-t');
        tabs.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        panels.forEach(function (p) { p.hidden = p.getAttribute('data-p') !== t; });
        tag.textContent = TAGS[t];
        if (t === 'ia') { g.scrollLeft = 0; upd(); }
      });
    });
    [l, r].forEach(function (b) {
      if (!b) return;
      b.addEventListener('click', function () {
        var c = $('.ia-prc', g), step = c ? c.getBoundingClientRect().width + 20 : 300;
        g.scrollBy({ left: Number(b.getAttribute('data-dir')) * step, behavior: RM ? 'auto' : 'smooth' });
      });
    });
    if (g) { g.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); upd(); }
  }

  /* ---------- video de Vektor: se descarga recién al tocar "Ver el video" ---------- */
  function video() {
    var f = $('#ia-vid'); if (!f) return;
    var v = $('video', f), b = $('button', f);
    v.controls = false; b.hidden = false;
    b.addEventListener('click', function () {
      b.hidden = true; v.controls = true; v.focus();
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    });
    v.addEventListener('ended', function () { v.controls = false; v.load(); b.hidden = false; });
  }

  function init() { video(); wave(); orb(); race(); monitor(); agents(); experience(); pricing(); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init); else init();
})();
