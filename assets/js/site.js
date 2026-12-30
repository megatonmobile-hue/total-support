/* ==========================================================
   Total Support · comportamiento del sitio (sin dependencias)
   ========================================================== */
(function () {
  'use strict';
  var CFG = window.TS_CONFIG || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var store = {
    get: function (k) { try { return window.sessionStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.sessionStorage.setItem(k, v); } catch (e) { /* sin storage */ } }
  };

  /* ---------- celulares en segundo plano: la imagen se mueve a otra velocidad que la página, sin mostrar sus bordes ---------- */
  (function () {
    var band = $('.mom'), v = $('.mom-v'), g = $('.mom-img'); if (!band || !v || !g || reduce) return;
    var tick = false;
    function upd() {
      tick = false;
      var r = band.getBoundingClientRect(), vh = window.innerHeight;
      if (r.bottom < -200 || r.top > vh + 200) return;
      var p = (vh - r.top) / (vh + r.height) - .5;
      var travel = Math.max(0, (g.offsetHeight - v.offsetHeight) / 2 - 4);
      g.style.setProperty('--py', (-p * 2 * travel).toFixed(1) + 'px');
    }
    window.addEventListener('scroll', function () { if (!tick) { tick = true; window.requestAnimationFrame(upd); } }, { passive: true });
    window.addEventListener('resize', upd); g.addEventListener('load', upd); upd();
  })();

  /* ---------- portal de empresas (alta e ingreso) ---------- */
  $$('[data-portal]').forEach(function (a) { if (CFG.portalLoginUrl) a.setAttribute('href', CFG.portalLoginUrl); });
  $$('[data-portal-alta]').forEach(function (a) {
    if (!CFG.portalAltaUrl) return;
    var q = (a.getAttribute('href').match(/\?[^#]*/) || [''])[0];              // conserva ?tramo=…
    a.setAttribute('href', CFG.portalAltaUrl + q);
  });

  /* ---------- enlaces configurables ---------- */
  $$('[data-agentico]').forEach(function (a) {
    if (CFG.agenticoUrl) a.setAttribute('href', CFG.agenticoUrl.replace(/#.*$/, '') + (a.getAttribute('data-hash') || ''));
  });
  $$('[data-wa]').forEach(function (a) {
    if (!CFG.whatsappUrl) { a.hidden = true; return; }
    var q = (a.getAttribute('href').match(/\?.*$/) || [''])[0];                 // conserva el mensaje ya escrito
    a.setAttribute('href', CFG.whatsappUrl + q); a.hidden = false;
  });
  $$('[data-cv]').forEach(function (a) {
    if (CFG.cvEmail) a.setAttribute('href', 'mailto:' + CFG.cvEmail + '?subject=' + encodeURIComponent('Quiero sumarme al equipo'));
  });
  $$('[data-year]').forEach(function (n) { n.textContent = new Date().getFullYear(); });

  /* ---------- header: menú móvil y desplegable ---------- */
  var body = document.body;
  var burger = $('.burger');
  var nav = $('#nav');
  var head = $('.site-h');
  /* el menú móvil se abre pegado al header, aunque arriba esté la franja de la home */
  function setTopbarH() {
    var h = head ? Math.max(0, head.getBoundingClientRect().top) : 0;
    document.documentElement.style.setProperty('--topbar-h', h + 'px');
  }
  window.addEventListener('resize', setTopbarH);

  function menu(open) {
    if (open) setTopbarH();
    body.classList.toggle('menu-open', open);
    if (burger) {
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      var u = burger.querySelector('use');
      if (u) u.setAttribute('href', open ? '#i-x' : '#i-menu');
    }
  }
  if (burger) burger.addEventListener('click', function () { menu(!body.classList.contains('menu-open')); });
  $$('.dd').forEach(function (dd) {
    var b = $('.dd-b', dd);
    b.addEventListener('click', function () {
      var o = !dd.classList.contains('open');
      dd.classList.toggle('open', o);
      b.setAttribute('aria-expanded', o ? 'true' : 'false');
    });
    dd.addEventListener('mouseenter', function () { if (window.innerWidth > 1060) b.setAttribute('aria-expanded', 'true'); });
    dd.addEventListener('mouseleave', function () { if (window.innerWidth > 1060) { b.setAttribute('aria-expanded', 'false'); dd.classList.remove('open'); } });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    menu(false);
    $$('.dd.open').forEach(function (dd) { dd.classList.remove('open'); $('.dd-b', dd).setAttribute('aria-expanded', 'false'); });
    var s = $('.salva');
    if (s && s.classList.contains('open')) salvaClose();
  });
  $$('.nav a').forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });

  /* ---------- aparición al hacer scroll ---------- */
  var rv = $$('[data-rv]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .15, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (n) { io.observe(n); });
  } else rv.forEach(function (n) { n.classList.add('in'); });

  /* ---------- video del hero: ahorrar datos / movimiento reducido ---------- */
  var conn = navigator.connection || {};
  $$('video[data-bg]').forEach(function (v) {
    if (reduce || conn.saveData) { v.removeAttribute('autoplay'); v.pause && v.pause(); v.style.display = 'none'; }
  });
  $$('video[data-motion]').forEach(function (v) {
    if (reduce || conn.saveData) { v.removeAttribute('autoplay'); v.pause && v.pause(); }
  });

  /* ---------- chips del hero (tres áreas) ---------- */
  $$('[data-chips]').forEach(function (g) {
    var tabs = $$('[role="tab"]', g);
    var panels = $$('[role="tabpanel"]', g);
    function sel(i, focus) {
      tabs.forEach(function (t, k) {
        t.setAttribute('aria-selected', k === i ? 'true' : 'false');
        t.tabIndex = k === i ? 0 : -1;
        panels[k].classList.toggle('on', k === i);
        panels[k].hidden = k !== i;
      });
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { sel(i); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { e.preventDefault(); sel((i + 1) % tabs.length, true); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); sel((i - 1 + tabs.length) % tabs.length, true); }
      });
    });
    sel(0);
  });

  /* ---------- carruseles (testimonios) ---------- */
  $$('[data-car]').forEach(function (car) {
    var tr = $('.tr', car);
    var cards = $$('.tc', tr);
    var prev = $('[data-prev]', car), next = $('[data-next]', car), dotsBox = $('.dots', car);
    function step() { return cards[0] ? cards[0].offsetWidth + 20 : 300; }
    function per() { return Math.max(1, Math.round(tr.clientWidth / step())); }
    function pages() { return Math.max(1, Math.ceil(cards.length / per())); }
    function build() {
      if (!dotsBox) return;
      dotsBox.innerHTML = '';
      for (var i = 0; i < pages(); i++) {
        (function (i) {
          var b = document.createElement('button');
          b.type = 'button';
          b.setAttribute('aria-label', 'Ir a la página ' + (i + 1));
          b.addEventListener('click', function () { tr.scrollTo({ left: i * per() * step(), behavior: reduce ? 'auto' : 'smooth' }); });
          dotsBox.appendChild(b);
        })(i);
      }
      upd();
    }
    function upd() {
      var max = tr.scrollWidth - tr.clientWidth - 2;
      if (prev) prev.disabled = tr.scrollLeft <= 2;
      if (next) next.disabled = tr.scrollLeft >= max;
      if (dotsBox) {
        var p = Math.min(pages() - 1, Math.round(tr.scrollLeft / (per() * step())));
        if (tr.scrollLeft >= max) p = pages() - 1;
        $$('button', dotsBox).forEach(function (b, k) { b.setAttribute('aria-current', k === p ? 'true' : 'false'); });
      }
    }
    if (prev) prev.addEventListener('click', function () { tr.scrollBy({ left: -step() * per(), behavior: reduce ? 'auto' : 'smooth' }); });
    if (next) next.addEventListener('click', function () { tr.scrollBy({ left: step() * per(), behavior: reduce ? 'auto' : 'smooth' }); });
    tr.addEventListener('scroll', function () { window.requestAnimationFrame(upd); }, { passive: true });
    window.addEventListener('resize', build);
    build();
  });
  $$('.tc .tgl').forEach(function (b) {
    b.addEventListener('click', function () {
      var p = b.parentNode.querySelector('p');
      var cut = p.classList.toggle('cut');
      b.textContent = cut ? 'Leer completo' : 'Ver menos';
      b.setAttribute('aria-expanded', cut ? 'false' : 'true');
    });
  });

  /* ---------- formulario de contacto (empresas) ---------- */
  $$('form[data-contact]').forEach(function (f) {
    var msg = $('.form-msg', f);
    function show(cls, t) { msg.className = 'form-msg ' + cls; msg.textContent = t; msg.setAttribute('role', 'status'); }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if ($('.hp input', f) && $('.hp input', f).value) return;          // trampa para bots
      if (!f.checkValidity()) { f.reportValidity(); return; }
      if (!CFG.contactEndpoint) {
        if (window.TS_MEDIR) TS_MEDIR('form_demostracion', { formulario: f._m });
        show('demo', 'Formulario de demostración: todavía no envía mensajes. Escribinos a servicios@totalsupport.com.ar.');
        return;
      }
      var btn = $('button[type="submit"]', f);
      btn.disabled = true;
      var data = {};
      new FormData(f).forEach(function (v, k) { if (k !== 'web') data[k] = v; });
      fetch(CFG.contactEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { if (!r.ok) throw new Error(r.status); f.reset(); if (window.TS_MEDIR) TS_MEDIR('generate_lead', { tipo_lead: f._m, metodo: 'formulario' }); show('ok', 'Recibimos tu consulta. Te escribimos a la brevedad.'); })
        .catch(function () { if (window.TS_MEDIR) TS_MEDIR('form_fallo', { formulario: f._m }); show('err', 'No pudimos enviar el mensaje. Probá de nuevo o escribinos a servicios@totalsupport.com.ar.'); })
        .then(function () { btn.disabled = false; });
    });
  });

  /* ---------- redes del footer (config.js) ---------- */
  $$('[data-red]').forEach(function (a) {
    var k = a.getAttribute('data-red'), u = (CFG.redes || {})[k];
    if (!u) return;
    a.href = u; a.target = '_blank'; a.rel = 'noopener';
    if (a.hasAttribute('aria-disabled')) {
      a.removeAttribute('aria-disabled'); a.removeAttribute('role'); a.removeAttribute('title');
      a.setAttribute('aria-label', k.charAt(0).toUpperCase() + k.slice(1));
      a.parentNode.classList.remove('maq');
    }
  });

  /* ---------- chat Salva (maqueta) ---------- */
  var salva = $('.salva');
  var salvaBody = salva && $('.salva-b', salva);
  var launcher = salva && $('.salva-btn', salva);
  var teaser = salva && $('.salva-tz', salva);
  var input = salva && $('.salva-f input', salva);
  var lastFocus = null;

  function add(cls, text) {
    var d = document.createElement('div');
    d.className = 'msg ' + cls;
    d.textContent = text;
    salvaBody.appendChild(d);
    salvaBody.scrollTop = salvaBody.scrollHeight;
    return d;
  }
  function chips(list) {
    var box = document.createElement('div');
    box.className = 'qchips';
    list.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'qchip'; b.textContent = c;
      b.addEventListener('click', function () { intent(c); });
      box.appendChild(b);
    });
    salvaBody.appendChild(box);
    salvaBody.scrollTop = salvaBody.scrollHeight;
  }
  var started = false, wanted = '';
  function greet() {
    if (started) return;
    started = true;
    add('bot', 'Hola, soy Salva. Te ayudo con tu saldo pendiente: lo mirás, lo pagás en cuotas o te contactamos.');
    chips(['Ver mi saldo', 'Pagar en cuotas', 'Ya pagué', 'Hablar con una persona']);
  }
  function intent(c) {
    if (CFG.chatUrl) { window.open(CFG.chatUrl, '_blank', 'noopener'); return; }
    wanted = c;
    add('me', c);
    if (c === 'Hablar con una persona') {
      add('bot', 'Claro. Podés llamar al 0810-444-0116 o dejarnos tu DNI o CUIT y te contactamos.');
    } else {
      add('bot', 'Perfecto. Pasame tu DNI o CUIT para continuar.');
    }
    if (input) input.focus();
  }
  function submitDoc(raw) {
    var digits = String(raw || '').replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 11) {
      add('bot', 'Revisá el número: el DNI tiene 7 u 8 dígitos y el CUIT 11.');
      return;
    }
    if (CFG.chatUrl) { window.open(CFG.chatUrl, '_blank', 'noopener'); return; }
    add('me', 'DNI/CUIT terminado en ' + digits.slice(-3));
    if (CFG.maqueta) {
      add('bot maq', 'Maqueta: acá se conecta el chat real para ' + (wanted ? wanted.toLowerCase() : 'consultar tu saldo') + '. Este número no se guarda ni se envía.');
    } else {
      add('bot', 'Para ' + (wanted ? wanted.toLowerCase() : 'consultar tu saldo') + ' llamá al 0810-444-0116 o escribinos por WhatsApp.');
    }
  }
  function salvaOpen(opts) {
    if (!salva) return;
    lastFocus = document.activeElement;
    salva.classList.add('open');
    store.set('salva_seen', '1');
    greet();
    if (opts && opts.intent) intent(opts.intent);
    if (opts && opts.doc) submitDoc(opts.doc);
    setTimeout(function () { if (input) input.focus(); }, 60);
  }
  function salvaClose() {
    salva.classList.remove('open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  if (salva) {
    launcher.addEventListener('click', function () { if (CFG.chatUrl) window.open(CFG.chatUrl, '_blank', 'noopener'); else salvaOpen(); });
    $('.salva-tz-b', teaser).addEventListener('click', function () { if (CFG.chatUrl) window.open(CFG.chatUrl, '_blank', 'noopener'); else salvaOpen(); });
    $('.salva-x', teaser).addEventListener('click', function () { teaser.classList.remove('on'); store.set('salva_seen', '1'); });
    $('.salva-close', salva).addEventListener('click', salvaClose);
    $('.salva-f', salva).addEventListener('submit', function (e) {
      e.preventDefault();
      var v = input.value; input.value = '';
      if (v) submitDoc(v);
    });
    if (!store.get('salva_seen') && !document.body.hasAttribute('data-no-teaser')) {
      setTimeout(function () { if (!salva.classList.contains('open')) teaser.classList.add('on'); }, 9000);
    }
  }
  $$('[data-salva]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      if (CFG.chatUrl) return;
      e.preventDefault();
      salvaOpen({ intent: b.getAttribute('data-salva') || '' });
    });
  });
  $$('form[data-dni]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var i = $('input', f);
      var v = i.value; i.value = '';
      if (CFG.chatUrl) { window.open(CFG.chatUrl, '_blank', 'noopener'); return; }
      salvaOpen({ doc: v });
    });
  });
  if (location.hash === '#chat') salvaOpen();

  /* ---------- tarjeta "mock" de Agentico: corre al entrar en pantalla, espera 2 s y vuelve a correr ---------- */
  $$('.mock').forEach(function (m) {
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var timer = null;
    function run() {
      m.classList.remove('in'); void m.offsetWidth; m.classList.add('in');
      if (!still) timer = setTimeout(run, 2900 + 2000);   // 2,9 s de animación + 2 s de pausa
    }
    if ('IntersectionObserver' in window && !still) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          clearTimeout(timer);
          if (e.isIntersecting) run();
        });
      }, { threshold: .4 }).observe(m);
    } else m.classList.add('in');
  });
  /* ---------- cifras: conteo al entrar en pantalla ---------- */
  (function () {
    var els = $$('[data-n]');
    if (!els.length || !('IntersectionObserver' in window)) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    function fmt(v, dec) { return v.toLocaleString('es-AR', { minimumFractionDigits: dec, maximumFractionDigits: dec }); }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var el = e.target, end = parseFloat(el.getAttribute('data-n')), dec = Number(el.getAttribute('data-dec') || 0), t0 = null, D = 1500;
        function step(ts) {
          if (!t0) t0 = ts;
          var k = Math.min(1, (ts - t0) / D), ease = 1 - Math.pow(1 - k, 3);
          el.textContent = fmt(end * ease, dec);
          if (k < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }, { threshold: .6 });
    els.forEach(function (el) { io.observe(el); });
  })();

  /* ---------- botón flotante de WhatsApp: con texto al llegar, solo el ícono al bajar ---------- */
  (function () {
    var b = $('.wa-f'); if (!b) return;
    var solo = !!$('.al-hero, .rb-calc, .g-h');   // donde el primer bloque ya usa toda la pantalla
    var f = function () { b.classList.toggle('mini', solo || window.pageYOffset > 120); };
    window.addEventListener('scroll', f, { passive: true }); f();
  })();
})();
