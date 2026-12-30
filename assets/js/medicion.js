/* ==========================================================
   Total Support · medición de eventos (Google Analytics 4 o Tag Manager)
   Se conecta en config.js → medicion. Sin ID no carga nada ni envía datos.
   Nunca se envía lo que la persona escribe: ni DNI, ni nombre, ni email, ni teléfono.
   Para ver los eventos en vivo, abrir cualquier página con ?medicion=ver
   Uso desde otros scripts: window.TS_MEDIR && TS_MEDIR('nombre', { parametro: valor })
   ========================================================== */
(function () {
  'use strict';
  var d = document, w = window, C = (w.TS_CONFIG || {}).medicion || {};
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var ses = { get: function (k) { try { return w.sessionStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { w.sessionStorage.setItem(k, v); } catch (e) { /* sin storage */ } } };
  var arch = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '') || 'index';

  /* ---------- contexto: viaja con todos los eventos ---------- */
  var TIPO = { index: 'home', 'cobranza-con-ia': 'vektor', 'calculadora-de-cobranza': 'calculadora', empezar: 'alta', autogestion: 'deudor', contacto: 'contacto', nosotros: 'institucional', clientes: 'institucional', cobertura: 'institucional', sumate: 'empleo', 'te-contacto-total-support': 'deudor', guias: 'guia', '404': 'error' };
  var rubro = (arch.match(/^cobranza-para-(.+)$/) || [])[1] || '';
  function tramoDe(n, l) { var r = l[0]; l.forEach(function (x) { if (n >= x) r = x; }); return r; }
  function pantalla() { var n = w.innerWidth; return n <= 640 ? 'celular' : n <= 1060 ? 'tablet' : 'escritorio-' + tramoDe(n, [1061, 1280, 1366, 1440, 1536, 1680, 1920, 2560]); }
  var ctx = {
    tipo_pagina: d.querySelector('[data-404]') ? 'error' : rubro ? 'rubro' : d.querySelector('.g-g') ? 'guia' : TIPO[arch] || 'servicio',
    publico: TIPO[arch] === 'deudor' ? 'deudor' : arch === 'sumate' ? 'postulante' : 'empresa',
    pantalla: pantalla(),
    alto_ventana: 'desde-' + tramoDe(w.innerHeight, [0, 600, 700, 800, 900, 1100, 1300])
  };
  if (rubro) ctx.rubro = rubro;
  /* visita que llega desde un asistente de IA */
  var IA = [[/chatgpt\.com|chat\.openai\.com/, 'chatgpt'], [/perplexity\.ai/, 'perplexity'], [/gemini\.google\.com/, 'gemini'], [/copilot\.microsoft\.com/, 'copilot'], [/claude\.ai/, 'claude']];
  var ref = d.referrer || '', utm = (location.search.match(/[?&]utm_source=([^&]+)/) || [])[1] || '', deIA = ses.get('ts_ia') || '', nuevaIA = false;
  IA.forEach(function (x) { if (!deIA && (x[0].test(ref) || x[0].test(utm))) { deIA = x[1]; nuevaIA = true; ses.set('ts_ia', deIA); } });
  if (deIA) ctx.asistente_ia = deIA;

  /* ---------- limpieza: nada que identifique a una persona ---------- */
  function limpio(v) {
    if (typeof v === 'number' || typeof v === 'boolean') return v;
    return String(v == null ? '' : v).replace(/\s+/g, ' ').trim().replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, '[email]').replace(/\d{7,}/g, '[número]').slice(0, 100);
  }
  function direccion() {
    var q = location.search.replace(/^\?/, '').split('&').filter(function (p) { return /^(utm_[a-z_]+|gclid|gbraid|wbraid|tramo)=/.test(p); });
    return location.origin + location.pathname + (q.length ? '?' + q.join('&') : '');
  }

  /* ---------- conexión ---------- */
  var ver = /[?&]medicion=ver/.test(location.search) || ses.get('ts_ver') === '1';
  if (/[?&]medicion=ver/.test(location.search)) ses.set('ts_ver', '1');
  var enSitio = (C.dominios || []).some(function (h) { return location.hostname === h || location.hostname.slice(-h.length - 1) === '.' + h; });
  var modo = !enSitio ? '' : C.gtmId ? 'gtm' : C.ga4Id ? 'ga4' : '';
  var dl = w.dataLayer = w.dataLayer || [];
  function gtag() { dl.push(arguments); }
  function cargar(src) { var s = d.createElement('script'); s.async = true; s.src = src; d.head.appendChild(s); }
  if (modo) {
    gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: C.pedirPermiso ? 'denied' : 'granted' });
    if (modo === 'ga4') {
      gtag('js', new Date()); gtag('set', ctx);
      if ((C.otrosDominios || []).length) gtag('set', 'linker', { domains: C.otrosDominios });
      gtag('config', C.ga4Id, { page_location: direccion(), allow_google_signals: false, allow_ad_personalization_signals: false });
      cargar('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(C.ga4Id));
    } else {
      dl.push(ctx); dl.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      cargar('https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(C.gtmId));
    }
  }

  var log = [], alVer = null;
  function medir(nombre, p) {
    var o = {}; Object.keys(p || {}).forEach(function (k) { if (p[k] !== '' && p[k] != null) o[k] = limpio(p[k]); });
    log.push({ evento: nombre, datos: o });
    if (modo === 'ga4') gtag('event', nombre, o);
    else if (modo === 'gtm') { var g = { event: nombre }; Object.keys(o).forEach(function (k) { g[k] = o[k]; }); dl.push(g); }
    if (alVer) alVer(nombre, o);
  }
  medir.log = log; medir.contexto = ctx;
  medir.permitir = function (si) { if (modo) gtag('consent', 'update', { analytics_storage: si ? 'granted' : 'denied' }); };
  w.TS_MEDIR = medir;

  /* ---------- secciones ---------- */
  function corto(t) { return (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40); }
  var secs = $$('main > section, main > .ia-page > section, main > .ia-page > * > section, footer.site-f').filter(function (s, i, l) { return l.indexOf(s) === i; });
  secs.forEach(function (s, i) {
    var h = s.querySelector('h1,h2,h3');
    s._m = s.getAttribute('data-m') || (s.matches('footer') ? 'footer' : i === 0 ? 'portada' : s.id || corto(h && h.textContent) || 'seccion-' + (i + 1)); s._n = i + 1;
  });
  function sec(el) {
    var s = el.closest && el.closest('section,footer'); while (s && !s._m) s = s.parentNode.closest && s.parentNode.closest('section,footer');
    return s ? s._m : el.closest('.site-h') ? 'header' : el.closest('.deu') ? 'franja-deudor' : el.closest('.salva') ? 'chat' : el.closest('.wa-f') ? 'boton-flotante' : 'otra';
  }

  /* ---------- clics ---------- */
  function destino(a) {
    var h = a.getAttribute('href') || '', f = (h.split('/').pop() || '').split(/[?#]/)[0], anc = (h.split('#')[1] || '');
    if (/wa\.me|whatsapp/.test(h)) return ['contacto', 'whatsapp'];
    if (/^tel:/.test(h)) return ['contacto', 'telefono'];
    if (/^mailto:/.test(h)) return ['contacto', a.hasAttribute('data-cv') ? 'cv' : 'email'];
    if (/linkedin\.com/.test(h)) return ['contacto', 'linkedin'];
    if (a.hasAttribute('data-portal') || anc === 'ingresar') return ['cta', 'ingresar'];
    if (a.hasAttribute('data-portal-alta') || f === 'empezar.html') return ['cta', 'alta'];
    if (anc === 'precios') return ['cta', 'planes'];
    if (anc === 'demo') return ['cta', 'demo'];
    if (anc === 'calculadora' || f === 'calculadora-de-cobranza.html') return ['cta', 'calculadora'];
    if (f === 'autogestion.html') return ['cta', 'pagar-deuda'];
    if (f === 'contacto.html' || anc === 'contacto') return ['cta', 'contacto'];
    if (f === 'cobranza-con-ia.html') return ['cta', 'vektor'];
    if (/^https?:/.test(h) && a.hostname !== location.hostname) return ['externo', a.hostname];
    return ['', ''];
  }
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var t = destino(a), texto = a.innerText || a.getAttribute('aria-label') || '', s = sec(a), h = a.getAttribute('href') || '';
    if (t[0] === 'contacto') { medir('contacto_click', { canal: t[1], para: a.getAttribute('data-wa') || (/0810/.test(h) || ctx.publico === 'deudor' ? 'persona' : 'empresa'), seccion: s }); return; }
    if (t[0] === 'externo') { medir('enlace_externo', { sitio: t[1], seccion: s }); return; }
    var rb = (h.match(/cobranza-para-([a-z-]+)\.html/) || [])[1];
    if (rb) { medir('rubro_elegido', { rubro_destino: rb, seccion: s }); return; }
    var tr = (h.match(/tramo=([a-z]+)/) || [])[1];
    if (tr) medir('plan_elegido', { tramo: tr, seccion: s });
    if (s === 'header' || s === 'footer') { medir('menu_click', { opcion: texto, ubicacion: s, destino: t[1] || h }); if (!/^(alta|ingresar|demo|pagar-deuda|planes)$/.test(t[1])) return; }
    if (t[1] || a.classList.contains('btn')) medir('cta_click', { boton: texto, destino: t[1] || h, seccion: s });
    else if (s !== 'header' && s !== 'footer') medir('enlace_click', { enlace: texto, destino: h, seccion: s });
  }, true);
  $$('.dd-b').forEach(function (b) { var dd = b.parentNode, ya = 0; function ab() { if (Date.now() - ya > 4000) { ya = Date.now(); medir('menu_abrir', { opcion: b.innerText }); } } b.addEventListener('click', ab); var t; dd.addEventListener('mouseenter', function () { t = setTimeout(ab, 350); }); dd.addEventListener('mouseleave', function () { clearTimeout(t); }); });
  var bur = d.querySelector('.burger'); if (bur) bur.addEventListener('click', function () { if (d.body.classList.contains('menu-open')) medir('menu_abrir', { opcion: 'menu-celular' }); });
  /* clics repetidos en el mismo lugar: señal de algo que parece un botón y no lo es, o que no responde */
  var ult = [], rab = 0;
  d.addEventListener('click', function (e) {
    var n = Date.now(); ult = ult.filter(function (c) { return n - c.t < 1200 && Math.abs(c.x - e.clientX) < 30 && Math.abs(c.y - e.clientY) < 30; }); ult.push({ t: n, x: e.clientX, y: e.clientY });
    if (ult.length >= 4 && n - rab > 5000 && !e.target.closest('.maplibregl-ctrl,input,[data-next],[data-prev]')) { rab = n; medir('clics_repetidos', { seccion: sec(e.target), elemento: (e.target.closest('a,button') || e.target).innerText || e.target.tagName }); }
  }, true);

  /* ---------- lectura: secciones vistas, profundidad y salida ---------- */
  var vistas = [], ultima = '', maxS = 0, hitos = [25, 50, 75, 100], t0 = Date.now(), activo = 0, desde = d.hidden ? 0 : Date.now();
  if ('IntersectionObserver' in w) {
    var esp = new Map(), io = new IntersectionObserver(function (es) {
      es.forEach(function (x) {
        var s = x.target, ok = x.isIntersecting && (x.intersectionRatio >= .5 || x.intersectionRect.height >= w.innerHeight * .5);
        if (ok) { ultima = s._m; if (vistas.indexOf(s._m) < 0 && !esp.has(s)) esp.set(s, setTimeout(function () { esp.delete(s); if (vistas.indexOf(s._m) < 0) { vistas.push(s._m); medir('seccion_vista', { seccion: s._m, orden: s._n }); } }, 1000)); }
        else if (esp.has(s)) { clearTimeout(esp.get(s)); esp.delete(s); }
      });
    }, { threshold: [0, .1, .2, .3, .4, .5, .6, .8, 1] });
    secs.forEach(function (s) { io.observe(s); });
  }
  function scroll() {
    var alto = d.documentElement.scrollHeight - w.innerHeight, p = alto <= 0 ? 100 : Math.round((w.pageYOffset / alto) * 100); maxS = Math.max(maxS, p);
    while (hitos.length && maxS >= hitos[0] - (hitos[0] === 100 ? 1 : 0)) medir('scroll_profundidad', { porcentaje: hitos.shift() });
  }
  var tk = 0; w.addEventListener('scroll', function () { if (!tk) tk = setTimeout(function () { tk = 0; scroll(); }, 250); }, { passive: true });
  var salio = false;
  function salida() { if (desde) { activo += Date.now() - desde; desde = 0; } if (salio) return; salio = true; medir('pagina_salida', { segundos: Math.round(activo / 1000), scroll_maximo: Math.min(100, maxS), ultima_seccion: ultima, secciones_vistas: vistas.length, secciones_total: secs.length }); }
  d.addEventListener('visibilitychange', function () { if (d.hidden) { if (desde) { activo += Date.now() - desde; desde = 0; } } else desde = Date.now(); });
  w.addEventListener('pagehide', salida);

  /* ---------- formularios: inicio, campo, error, envío y abandono (solo el nombre del campo) ---------- */
  $$('main form, #alta-w').filter(function (f) { return f.id === 'alta-w' || !f.closest('#alta-w'); }).forEach(function (f, i) {
    var id = f.getAttribute('data-m') || (f.id === 'alta-w' ? 'alta' : f.hasAttribute('data-dni') ? 'consulta-deuda' : sec(f) === 'demo' ? 'demo' : f.hasAttribute('data-contact') ? 'contacto' : f.id || 'form-' + (i + 1)), hechos = [], ini = false, fin = false;
    f._m = id;
    f.addEventListener('focusin', function (e) { if (!ini && e.target.name !== 'web' && e.target.matches('input:not([type=radio]):not([type=checkbox]),select,textarea')) { ini = true; medir('form_inicio', { formulario: id, campo: e.target.name || e.target.id }); } });
    f.addEventListener('change', function (e) { var n = e.target.name || e.target.id; if (n && hechos.indexOf(n) < 0 && e.target.value) { hechos.push(n); medir('form_campo', { formulario: id, campo: n, orden: hechos.length }); } });
    f.addEventListener('invalid', function (e) { medir('form_error', { formulario: id, campo: e.target.name || e.target.id }); }, true);
    f.addEventListener('submit', function () { fin = true; medir(f.hasAttribute('data-dni') ? 'deuda_consulta' : 'form_envio', { formulario: id }); });
    if (id === 'alta') d.addEventListener('ts-alta-lista', function () { fin = true; });
    w.addEventListener('pagehide', function () { if (ini && !fin) medir('form_abandono', { formulario: id, ultimo_campo: hechos[hechos.length - 1] || 'ninguno', campos: hechos.length }); });
  });

  /* ---------- contenido interactivo ---------- */
  $$('main details').forEach(function (x, i) { x.addEventListener('toggle', function () { if (x.open && x._t) medir('faq_abierta', { pregunta: x.querySelector('summary').textContent, orden: i + 1 }); }); x._t = 0; setTimeout(function () { x._t = 1; }, 400); });
  d.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('main [role="tab"], main .tgl, main [data-next], main [data-prev], [data-salva], main button'); if (!t) return;
    if (t.matches('[data-salva]')) medir(ctx.publico === 'deudor' ? 'deuda_accion' : 'chat_abrir', { accion: t.getAttribute('data-salva') || t.innerText, seccion: sec(t) });
    else if (t.matches('.tgl')) medir('testimonio_abierto', { autor: (t.closest('.tc').querySelector('.who b') || {}).textContent });
    else if (t.matches('[role="tab"]')) medir('solapa_click', { solapa: t.innerText.split('\n')[0], seccion: sec(t) });
    else if (t.closest('[data-car]') && t.matches('[data-next],[data-prev]')) medir('carrusel_click', { direccion: t.hasAttribute('data-next') ? 'siguiente' : 'anterior', seccion: sec(t) });
    else if (t.closest('#ia-prt')) medir('solapa_click', { solapa: t.innerText.split('\n')[0], seccion: sec(t) });
    else if (!t.closest('.dots,.mapa,[data-mapa-zonas],#ia-vid,.al-nav,.al-steps,form') && t.type !== 'submit') medir('boton_click', { boton: (t.innerText || t.getAttribute('aria-label') || '').split('\n')[0], seccion: sec(t) });
  }, true);
  $$('.salva-btn,.salva-tz-b').forEach(function (b) { b.addEventListener('click', function () { medir('chat_abrir', { accion: b.matches('.salva-btn') ? 'boton' : 'aviso', seccion: 'chat' }); }); });
  var sp = d.querySelector('.salva-b'); if (sp) sp.addEventListener('click', function (e) { var q = e.target.closest('.qchip'); if (q) medir('chat_opcion', { accion: q.textContent }); });
  $$('main video:not([data-bg]):not([data-motion])').forEach(function (v) {
    var nom = v.getAttribute('data-m') || corto(sec(v)), q = [10, 25, 50, 75, 90], vio = false;
    v.addEventListener('play', function () { if (!vio) { vio = true; medir('video_start', { video_title: nom, seccion: sec(v) }); } });
    v.addEventListener('timeupdate', function () { var p = v.duration ? v.currentTime / v.duration * 100 : 0; while (q.length && p >= q[0]) medir('video_progress', { video_title: nom, video_percent: q.shift() }); });
    v.addEventListener('ended', function () { medir('video_complete', { video_title: nom }); });
  });

  /* ---------- salud del sitio: errores y velocidad percibida ---------- */
  var er = 0; w.addEventListener('error', function (e) { if (e.message && er++ < 3) medir('error_sitio', { mensaje: e.message, archivo: (e.filename || '').split('/').pop().split('?')[0] }); });
  if (ctx.tipo_pagina === 'error') medir('pagina_404', { ruta: location.pathname, desde: ref.split('?')[0] });
  if (nuevaIA) medir('visita_asistente_ia', { asistente: deIA });
  try {
    var lcp = 0, cls = 0, inp = 0;
    new PerformanceObserver(function (l) { l.getEntries().forEach(function (x) { lcp = x.startTime; }); }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver(function (l) { l.getEntries().forEach(function (x) { if (!x.hadRecentInput) cls += x.value; }); }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver(function (l) { l.getEntries().forEach(function (x) { if (x.interactionId) inp = Math.max(inp, x.duration); }); }).observe({ type: 'event', buffered: true, durationThreshold: 40 });
    w.addEventListener('pagehide', function () { if (lcp) medir('velocidad', { carga_ms: Math.round(lcp), respuesta_ms: Math.round(inp), saltos: Math.round(cls * 1000) / 1000 }); });
  } catch (e) { /* navegador sin soporte */ }

  /* ---------- panel de control (?medicion=ver): muestra cada evento en el momento ---------- */
  if (ver) {
    var p = d.createElement('aside'); p.setAttribute('aria-label', 'Eventos de medición'); p.style.cssText = 'position:fixed;left:16px;bottom:16px;z-index:9999;width:340px;max-height:46vh;display:flex;flex-direction:column;border-radius:16px;background:#0E1A22;color:#fff;font:500 12px/1.45 var(--font,sans-serif);box-shadow:0 18px 50px rgba(0,0,0,.35);overflow:hidden';
    p.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:12px 14px;background:#127F8B;font-weight:800;font-size:13px"><span>Medición · <b data-c>0</b> eventos</span><button type="button" style="border:0;background:none;color:#fff;font:700 12px var(--font,sans-serif);cursor:pointer">Cerrar</button></div><div style="padding:8px 14px;color:#9FB4BE">' + (modo ? 'Enviando a ' + (modo === 'ga4' ? C.ga4Id : C.gtmId) : 'Sin conectar: no se envía nada') + '<br>' + Object.keys(ctx).map(function (k) { return k + ': ' + ctx[k]; }).join(' · ') + '</div><ol style="list-style:none;margin:0;padding:0 14px 12px;overflow:auto"></ol>';
    d.body.appendChild(p); var ol = p.querySelector('ol'), ct = p.querySelector('[data-c]');
    p.querySelector('button').addEventListener('click', function () { ses.set('ts_ver', ''); alVer = null; p.remove(); });
    alVer = function (n, o) { var li = d.createElement('li'), b = d.createElement('b'), s = d.createElement('span'); li.style.cssText = 'padding:7px 0;border-top:1px solid rgba(255,255,255,.12)'; b.style.color = '#2CD8A3'; b.textContent = n; s.style.cssText = 'display:block;color:#C9D5DB;overflow-wrap:anywhere'; s.textContent = Object.keys(o).map(function (k) { return k + ': ' + o[k]; }).join(' · '); li.append(b, s); ol.prepend(li); ct.textContent = log.length; };
    log.slice().forEach(function (x) { alVer(x.evento, x.datos); });
  }
})();
