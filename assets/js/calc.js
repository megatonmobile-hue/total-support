/* ==========================================================
   Total Support · calculadora de cobranza por tramo de mora
   Todo se calcula en el navegador: no envía ni guarda datos.
   cobrado = casos x deuda promedio x % que paga
   costo   = cobrado x comisión del tramo (más IVA)
   ========================================================== */
(function () {
  'use strict';
  var LIM = { casos: [1, 1000000], saldo: [1, 1000000000], tasa: [1, 100] };
  function num(s) { return parseInt(String(s).replace(/[^0-9]/g, ''), 10) || 0; }
  function miles(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function plata(n) {
    if (n >= 999950) return '$ ' + (n / 1e6 >= 1000 ? miles(n / 1e6) : (n / 1e6).toFixed(1).replace('.', ',')) + ' M';
    return '$ ' + miles(n);
  }
  function pct(n) { return String(n).replace('.', ',') + '%'; }
  Array.prototype.forEach.call(document.querySelectorAll('[data-calc]'), function (box) {
    var q = function (s) { return box.querySelector(s); };
    var radios = Array.prototype.slice.call(box.querySelectorAll('[name="calc-tramo"]'));
    var v = {}, propia = {};                                   // propia: tasa que el visitante ya ajustó, por tramo
    ['casos', 'saldo', 'tasa'].forEach(function (k) { v[k] = num(q('[data-k="' + k + '"]').value); });
    function tramo() { return radios.filter(function (r) { return r.checked; })[0]; }
    function out(k, t) { var e = q('[data-o="' + k + '"]'); if (e && e.textContent !== t) e.textContent = t; }
    function ranges() { ['casos', 'saldo', 'tasa'].forEach(function (k) {
      var r = q('[data-r="' + k + '"]'); r.value = v[k]; r.style.setProperty('--v', ((r.value - r.min) / (r.max - r.min) * 100) + '%'); }); }
    function paint() {
      var t = tramo(), p = parseFloat(t.getAttribute('data-pct'));
      var cob = v.casos * v.saldo * v.tasa / 100, cos = cob * p / 100;
      out('cobrado', plata(cob)); out('costo', plata(cos)); out('neto', plata(cob - cos)); out('pct', pct(p)); out('nom', t.getAttribute('data-n'));
      var ex = Math.ceil(v.casos * v.tasa / 100 * p / 100 * 1.21 - 1e-9);   // pagos de más que cubren comisión + IVA
      out('extra', miles(ex) + (ex === 1 ? ' pago' : ' pagos'));
      q('[data-o="barra"]').style.width = (100 - p) + '%';
      var a = q('[data-o="cta"]'); a.setAttribute('href', a.getAttribute('href').replace(/tramo=[a-z]+/, 'tramo=' + t.value));
      ranges();
    }
    function set(k, n) { v[k] = Math.min(LIM[k][1], Math.max(LIM[k][0], n)); if (k === 'tasa') propia[tramo().value] = v.tasa; }
    ['casos', 'saldo', 'tasa'].forEach(function (k) {
      var i = q('[data-k="' + k + '"]'), r = q('[data-r="' + k + '"]');
      i.addEventListener('input', function () { var n = num(i.value); if (n) { set(k, n); paint(); } });
      i.addEventListener('blur', function () { i.value = miles(v[k]); });
      r.addEventListener('input', function () { set(k, num(r.value)); i.value = miles(v[k]); paint(); });
    });
    radios.forEach(function (r) { r.addEventListener('change', function () {
      v.tasa = propia[r.value] || num(r.getAttribute('data-tasa'));
      q('[data-k="tasa"]').value = v.tasa; paint();
    }); });
    paint();
    /* en el celular, el botón flotante de WhatsApp no tapa los controles mientras se usan */
    var wa = document.querySelector('.wa-f');
    if (wa && 'IntersectionObserver' in window) new IntersectionObserver(function (es) {
      wa.classList.toggle('off', es[0].isIntersecting && window.innerWidth <= 640);
    }, { rootMargin: '-60% 0px 0px 0px' }).observe(q('.calc-g'));
  });
})();
