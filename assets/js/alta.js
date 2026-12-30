/* ==========================================================
   Total Support · alta de empresas en 4 pasos (empezar.html)
   Recorrido de demostración: no crea cuentas, no envía ni guarda
   datos. Todo queda en memoria y se pierde al recargar la página.
   Cuando el portal real esté publicado, cargar portalLoginUrl y
   portalAltaUrl en config.js: los botones pasan a abrir el portal.
   ========================================================== */
(function () {
  'use strict';
  var CFG = window.TS_CONFIG || {};
  var w = document.getElementById('alta-w'); if (!w) return;
  var $ = function (s, r) { return (r || w).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || w).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var DEMO = 'Demostración: disponible cuando el portal esté conectado.';
  var LABEL = { 1: 'Continuar', 2: 'Continuar', 3: 'Firmar y continuar', 4: 'Subir y empezar' };
  var cur = 1, reached = 1, signed = false, fileName = '', loadMode = 'excel';

  var panels = $$('[data-step]'), steps = $$('.al-steps li');
  var nav = $('.al-nav'), back = $('[data-back]'), next = $('[data-next]'), toast = $('[data-toast]');
  var val = function (n) { var i = $('[name="' + n + '"]'); return i ? i.value.trim() : ''; };
  var put = function (k, t) { $$('[data-s="' + k + '"]', document).forEach(function (e) { e.textContent = t; }); };

  function say(el, text, cls) { if (!el) return; el.textContent = text || ''; el.className = 'form-msg' + (text ? ' ' + (cls || 'demo') : ''); }

  /* ---------- pestañas (cuenta: crear / ingresar · base: Excel / API) ---------- */
  function tab(box, name) {
    $$('[data-tab]', box).forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-tab') === name ? 'true' : 'false'); });
    $$('[data-pane]', box).forEach(function (p) { p.hidden = p.getAttribute('data-pane') !== name; });
    if (box.getAttribute('data-step') === '4') loadMode = name;
    paint();
  }
  $$('[data-tabs]').forEach(function (box) {
    $$('[data-tab]', box).forEach(function (b) { b.addEventListener('click', function () { tab(box, b.getAttribute('data-tab')); }); });
  });
  var loginOpen = function () { var p = $('[data-step="1"] [data-pane="login"]'); return !!p && !p.hidden; };

  /* ---------- resumen ---------- */
  function tramos() {
    return $$('[name="tramo"]').filter(function (i) { return i.checked; }).map(function (i) { return i.value + ' ' + i.getAttribute('data-pct'); });
  }
  function cobro() {
    var propio = ($('[name="cobro"]:checked') || {}).value === 'propio';
    if (propio) return 'Medios de cobro propios';
    var n = $$('[name="cbu"]').filter(function (i) { return i.value.trim(); }).length;
    return 'Agregador de pagos, depósito en 24 hs' + (n > 1 ? ' · ' + n + ' cuentas' : '');
  }
  function sum() {
    var emp = val('empresa') || 'Tu empresa', t = tramos();
    put('empresa', emp + (val('cuit') ? ' · CUIT ' + val('cuit') : ''));
    put('tramos', t.length ? t.join(' · ') : 'Sin tramos elegidos');
    put('cobro', cobro());
    put('cuenta', reached > 1 ? emp : 'Los datos de tu empresa.');
    put('operacion', reached > 2 ? (t.length + (t.length === 1 ? ' tramo' : ' tramos') + ' · ' + (cobro().indexOf('Agregador') === 0 ? 'agregador' : 'medios propios')) : 'Qué mora y dónde recibís lo cobrado.');
    put('contrato', signed ? 'Firmado' : 'Firma online, sin papeles.');
    put('base', reached > 4 ? (loadMode === 'api' ? 'Conectada por API' : (fileName || 'Archivo cargado')) : 'Excel, CSV o API.');
    $$('[data-sum]', document).forEach(function (li) { li.classList.toggle('ok', +li.getAttribute('data-sum') < reached); });
  }

  /* ---------- pasos ---------- */
  function paint() {
    panels.forEach(function (p) { p.hidden = +p.getAttribute('data-step') !== cur; });
    steps.forEach(function (li, i) {
      var n = i + 1;
      li.classList.toggle('on', n === cur);
      li.classList.toggle('done', n < reached && n !== cur);
      var b = li.querySelector('button');
      if (n === cur) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      b.disabled = n > reached || cur === 5;
    });
    nav.hidden = cur === 5 || (cur === 1 && loginOpen());
    back.hidden = cur === 1;
    if (LABEL[cur]) next.querySelector('span').textContent = LABEL[cur];
    sum();
  }
  function go(n, focus) {
    if (n > reached && window.TS_MEDIR) {
      TS_MEDIR('alta_paso', { paso: n - 1, nombre_paso: ['cuenta', 'operacion', 'contrato', 'base'][n - 2] });
      if (n === 5) { TS_MEDIR('sign_up', { method: 'web', tramos: tramos().join(' + '), cobro: cobro().indexOf('Agregador') === 0 ? 'agregador' : 'medios propios', carga: loadMode, demostracion: !CFG.portalAltaUrl }); document.dispatchEvent(new CustomEvent('ts-alta-lista')); }
    }
    cur = n; if (n > reached) reached = n;
    say(toast, ''); paint();
    if (focus === false) return;
    var p = $('[data-step="' + n + '"]'), h = p && p.querySelector('.al-h:not([hidden])');
    var top = w.getBoundingClientRect().top;
    if (top < 0 || top > window.innerHeight * .6) w.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    if (h) { try { h.focus({ preventScroll: true }); } catch (e) { h.focus(); } }
  }

  next.addEventListener('click', function () {
    if (cur === 2 && !tramos().length) { if (window.TS_MEDIR) TS_MEDIR('form_error', { formulario: 'alta', campo: 'tramo' }); say(toast, 'Elegí al menos un tramo de mora.', 'err'); return; }
    if (cur === 3) {
      var ok = $('[name="acepto"]');
      if (!ok.checked) { if (window.TS_MEDIR) TS_MEDIR('form_error', { formulario: 'alta', campo: 'acepto' }); say($('[data-sign-msg]'), 'Marcá la casilla para firmar el contrato.', 'err'); ok.focus(); return; }
      say($('[data-sign-msg]'), ''); signed = true;
    }
    go(cur + 1);
  });
  back.addEventListener('click', function () { if (cur > 1) go(cur - 1); });
  steps.forEach(function (li, i) { li.querySelector('button').addEventListener('click', function () { if (i + 1 <= reached && cur !== 5) go(i + 1); }); });

  /* ---------- operación: cobro y cuentas ---------- */
  $$('[name="cobro"]').forEach(function (r) {
    r.addEventListener('change', function () { $('[data-cuenta]').hidden = $('[name="cobro"]:checked').value !== 'agregador'; sum(); });
  });
  var add = $('[data-add-cuenta]');
  if (add) add.addEventListener('click', function () {
    var box = $('[data-cuentas]'), n = $$('[name="cbu"]').length + 1;
    ['cbu', 'titular'].forEach(function (k) {
      var f = $('[name="' + k + '"]').closest('.fld').cloneNode(true), i = f.querySelector('input'), l = f.querySelector('label');
      i.value = ''; i.id = 'al-' + k + '-' + n; l.setAttribute('for', i.id); l.textContent += ' ' + n;
      box.appendChild(f);
    });
    if (n >= 3) add.disabled = true;
  });
  w.addEventListener('input', sum);
  w.addEventListener('change', sum);

  /* ---------- base: archivo (solo se lee el nombre, nunca se sube) ---------- */
  var drop = $('[data-drop]'), file = $('[data-file]');
  function picked(f) {
    if (!f) return;
    fileName = f.name;
    $('[data-file-name]').textContent = f.name;
    $('[data-file-sub]').textContent = (f.size / 1024 < 1024 ? Math.max(1, Math.round(f.size / 1024)) + ' KB' : (f.size / 1048576).toFixed(1).replace('.', ',') + ' MB') + ' · listo para subir';
    drop.classList.add('has'); sum();
  }
  if (drop && file) {
    file.addEventListener('change', function () { picked(file.files && file.files[0]); });
    ['dragenter', 'dragover'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('over'); }); });
    ['dragleave', 'drop'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('over'); }); });
    drop.addEventListener('drop', function (e) { picked(e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]); });
  }

  /* ---------- ingreso, enlaces de demostración y reinicio ---------- */
  var login = $('[data-login]');
  if (login) login.addEventListener('click', function () {
    if (window.TS_MEDIR) TS_MEDIR('ingreso_click', { seccion: 'alta' });
    if (CFG.portalLoginUrl) { window.location.href = CFG.portalLoginUrl; return; }
    say($('[data-login-msg]'), 'Demostración: el ingreso se habilita cuando el portal esté conectado.');
  });
  w.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-demo]'); if (!a) return;
    if (a.hasAttribute('data-portal') && CFG.portalLoginUrl) return;
    e.preventDefault(); say(toast, DEMO);
  });
  var restart = $('[data-restart]');
  if (restart) restart.addEventListener('click', function () {
    $$('input').forEach(function (i) {
      if (i.type === 'checkbox') i.checked = i.name === 'tramo';
      else if (i.type === 'radio') i.checked = i.value === 'agregador';
      else i.value = '';
    });
    $('[data-cuenta]').hidden = false; signed = false; fileName = ''; reached = 1;
    if (drop) { drop.classList.remove('has'); $('[data-file-name]').textContent = 'Arrastrá tu Excel o CSV'; $('[data-file-sub]').textContent = 'o elegí el archivo'; }
    go(1);
  });

  /* ---------- "Ya tengo cuenta" y "Portal empresas" abren la pestaña Ingresar ---------- */
  function fromHash(scroll) {
    var h = window.location.hash;
    if (h !== '#ingresar' && h !== '#alta') return;
    if (cur === 1 || h === '#ingresar') { cur = 1; tab($('[data-step="1"]'), h === '#ingresar' ? 'login' : 'alta'); }
    if (scroll) document.getElementById('alta').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  window.addEventListener('hashchange', function () { fromHash(true); });

  /* ---------- viene de un plan o de la calculadora: empezar.html?tramo=temprana ---------- */
  (function () {
    var t = (window.location.search.match(/[?&]tramo=([a-z]+)/) || [])[1]; if (!t) return;
    var l = $$('[name="tramo"]'), m = l.filter(function (i) { return i.value.toLowerCase() === t; })[0];
    if (m) l.forEach(function (i) { i.checked = i === m; });
  })();

  paint(); fromHash(false);
})();
