/* Mapa interactivo de cobertura (home y cobertura.html).
   Motor: MapLibre GL JS, incluido en assets/lib/maplibre (código abierto, BSD-3).
   Calles y localidades: OpenFreeMap (código abierto, MIT) con datos de OpenStreetMap. Sin clave ni costo.
   Si ese servicio no responde, el mapa sigue andando con la base propia de provincias.
   Relieve: mapa-relieve.js (Natural Earth / shadedrelief.com, dominio público).
   Los puntos y las provincias salen de mapa-datos.js. Todo se descarga recién cuando el mapa está por verse. */
(function () {
  'use strict';
  var d = document, cajas = [].slice.call(d.querySelectorAll('[data-mapa]'));
  if (!cajas.length) return;
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CALLES = 'https://tiles.openfreemap.org/planet';
  var C = { agua: '#C9E7EE', vecino: '#E3EAEC', tierra: '#EEF4F1', borde: '#A9BEC6', tinta: '#0E1A22', gris: '#5E6E7A', pin: '#2CC7D8' };
  var FUENTE = ['TS Mapa Bold', 'Plus Jakarta Sans'];
  var ES = {
    'AttributionControl.ToggleAttribution': 'Ver créditos del mapa', 'Map.Title': 'Mapa de tribunales', 'NavigationControl.ZoomIn': 'Acercar', 'NavigationControl.ZoomOut': 'Alejar', 'Popup.Close': 'Cerrar',
    'CooperativeGesturesHandler.WindowsHelpText': 'Usá Ctrl + la rueda para acercar el mapa', 'CooperativeGesturesHandler.MacHelpText': 'Usá ⌘ + la rueda para acercar el mapa', 'CooperativeGesturesHandler.MobileHelpText': 'Usá dos dedos para mover el mapa'
  };

  function script(src) { return new Promise(function (ok, no) { var s = d.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; d.head.appendChild(s); }); }
  function imagen(src) { return new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = src; }); }
  var lib;
  function cargar() {
    if (lib) return lib;
    var l = d.createElement('link'); l.rel = 'stylesheet'; l.href = 'assets/lib/maplibre/maplibre-gl.css'; d.head.insertBefore(l, d.head.firstChild);
    lib = Promise.all([script('assets/lib/maplibre/maplibre-gl.js'), script('assets/js/mapa-datos.js'), d.fonts ? d.fonts.load('700 24px "TS Mapa Bold"').catch(function () {}) : 0]);
    return lib;
  }

  /* ---------- datos ---------- */
  function puntos() {
    var M = window.TS_MAPA;
    return { type: 'FeatureCollection', features: M.puntos.map(function (p, i) {
      return { type: 'Feature', id: i, geometry: { type: 'Point', coordinates: [p[2], p[1]] }, properties: { i: i, n: p[0], p: M.provs[p[3]], z: p[4], x: p[5] } };
    }) };
  }
  function limites(fs) {
    var b = [180, 90, -180, -90];
    fs.forEach(function (f) { var c = f.geometry.coordinates; b = [Math.min(b[0], c[0]), Math.min(b[1], c[1]), Math.max(b[2], c[0]), Math.max(b[3], c[1])]; });
    return [[b[0], b[1]], [b[2], b[3]]];
  }

  /* ---------- pin: gota con balanza y sombra (lienzo 48x60, la punta en y=52) ---------- */
  function pin(fondo, dibujo, borde, grosor) {
    var k = 3, c = d.createElement('canvas'); c.width = 48 * k; c.height = 60 * k;
    var x = c.getContext('2d'); x.scale(k, k); x.lineJoin = x.lineCap = 'round';
    x.fillStyle = 'rgba(14,26,34,.62)'; x.beginPath(); x.ellipse(24, 52.6, 9.5, 4, 0, 0, 7); x.fill();
    x.beginPath(); x.arc(24, 21, 16, Math.PI * .86, Math.PI * .14); x.bezierCurveTo(35.5, 35.5, 28.5, 43, 24, 52); x.bezierCurveTo(19.5, 43, 12.5, 35.5, 9.4, 27.8); x.closePath();
    x.fillStyle = fondo; x.fill(); x.lineWidth = grosor; x.strokeStyle = borde; x.stroke();
    var t = 21 / 24; x.translate(24 - 12 * t, 21 - 12.4 * t); x.scale(t, t); x.fillStyle = x.strokeStyle = dibujo; x.lineWidth = 1.15;
    x.fill(new Path2D('M12 2.6a1.5 1.5 0 0 1 1.45 1.9h6.35a.95.95 0 0 1 0 1.9H13v11.4c2.3.25 4.1 1.05 4.4 3.2H6.6c.3-2.15 2.1-2.95 4.4-3.2V6.4H4.2a.95.95 0 0 1 0-1.9h6.35A1.5 1.5 0 0 1 12 2.6Z'));
    x.stroke(new Path2D('M5 6 1.9 13M5 6l3.1 7M19 6l-3.1 7M19 6l3.1 7'));
    x.fill(new Path2D('M1 12.7h8a4 3.6 0 0 1-8 0ZM15 12.7h8a4 3.6 0 0 1-8 0Z'));
    return { data: x.getImageData(0, 0, c.width, c.height), o: { pixelRatio: k } };
  }

  /* ---------- estilo base (sin terceros) ---------- */
  function estilo(P) {
    var K = window.innerWidth < 600 ? .86 : 1; /* pines apenas más chicos en celular */
    var G = window.TS_MAPA.geo, fc = function (l) { return { type: 'geojson', data: { type: 'FeatureCollection', features: l } }; };
    return { version: 8, sources: { vec: fc(G.vec), prov: fc(G.prov), pts: { type: 'geojson', data: P } }, layers: [
      { id: 'fondo', type: 'background', paint: { 'background-color': C.agua } },
      { id: 'vecinos', type: 'fill', source: 'vec', paint: { 'fill-color': C.vecino } },
      { id: 'vecinos-b', type: 'line', source: 'vec', paint: { 'line-color': '#D5E0E5', 'line-width': 1 } },
      { id: 'argentina', type: 'fill', source: 'prov', paint: { 'fill-color': C.tierra } },
      { id: 'velo', type: 'fill', source: 'vec', paint: { 'fill-color': C.vecino, 'fill-opacity': .5 } },
      { id: 'provincias', type: 'line', source: 'prov', layout: { 'line-join': 'round' }, paint: { 'line-color': ['interpolate', ['linear'], ['zoom'], 5, C.borde, 6.5, '#A3B7C1'], 'line-width': ['interpolate', ['linear'], ['zoom'], 3, .8, 7, 1.8] } },
      { id: 'nombres', type: 'symbol', source: 'pts', minzoom: 5.6, layout: {
        'text-field': ['get', 'n'], 'text-font': FUENTE, 'text-size': ['interpolate', ['linear'], ['zoom'], 6, 12, 10, 15], 'text-variable-anchor': ['top', 'left', 'right'], 'text-radial-offset': 1.3, 'text-justify': 'auto', 'text-max-width': 9, 'text-padding': 1 },
        paint: { 'text-color': C.tinta, 'text-halo-color': '#fff', 'text-halo-width': 1.8 } },
      { id: 'pins', type: 'symbol', source: 'pts', layout: {
        'icon-image': 'pin', 'icon-anchor': 'bottom', 'icon-allow-overlap': true,
        'icon-offset': [0, 8], 'icon-padding': 0, 'icon-size': ['interpolate', ['linear'], ['zoom'], 3, .5 * K, 4, .8 * K, 4.6, K, 5.2, 1.2 * K, 7, 1.36 * K, 9, 1.5 * K] } },
      { id: 'pin-on', type: 'symbol', source: 'pts', filter: ['==', ['get', 'i'], -1], layout: { 'icon-image': 'pin-on', 'icon-anchor': 'bottom', 'icon-offset': [0, 8], 'icon-allow-overlap': true, 'icon-size': 1.7 } }
    ] };
  }

  /* ---------- relieve atenuado ---------- */
  function sombra(map) { /* llega después del mapa, sin demorarlo */
    script('assets/js/mapa-relieve.js').then(function () { return imagen(window.TS_RELIEVE); }).then(function (i) { if (i) ponerRelieve(map, i); }).catch(function () {});
  }
  function ponerRelieve(map, relieve) {
    var c = d.createElement('canvas'); c.width = relieve.naturalWidth; c.height = relieve.naturalHeight; c.getContext('2d').drawImage(relieve, 0, 0);
    try { c.getContext('2d').getImageData(0, 0, 1, 1); } catch (e) { return; }
    map.addSource('relieve', { type: 'canvas', canvas: c, animate: false, coordinates: [[-79, -12], [-33, -12], [-33, -56.5], [-79, -56.5]] });
    map.addLayer({ id: 'relieve', type: 'raster', source: 'relieve', maxzoom: 10, paint: { 'raster-opacity': ['interpolate', ['linear'], ['zoom'], 5.8, .82, 7.5, .4, 9.5, 0], 'raster-fade-duration': 0 } }, 'velo');
  }

  /* ---------- calles y localidades (OpenFreeMap) ---------- */
  function calles(map, P) {
    map.addSource('ofm', { type: 'vector', url: CALLES });
    var nom = ['coalesce', ['get', 'name:es'], ['get', 'name']], z = function () { return ['interpolate', ['linear'], ['zoom']].concat([].slice.call(arguments)); };
    var propios = P.features.map(function (f) { return f.properties.n; });
    var cl = function () { return ['in', ['get', 'class'], ['literal', [].slice.call(arguments)]]; };
    var via = function (id, f, min, color, ancho) { return { id: id, type: 'line', 'source-layer': 'transportation', minzoom: min, filter: f, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': color, 'line-width': ancho } }; };
    var txt = function (id, f, min, tam, color) { return { id: id, type: 'symbol', 'source-layer': 'place', minzoom: min, filter: ['all', f, ['!', ['in', nom, ['literal', propios]]]],
      layout: { 'text-field': nom, 'text-font': FUENTE, 'text-size': tam, 'text-max-width': 8, 'text-padding': 6 }, paint: { 'text-color': color, 'text-halo-color': '#fff', 'text-halo-width': 1.4 } }; };
    [
      { id: 'c-verde', type: 'fill', 'source-layer': 'landcover', minzoom: 7, filter: cl('wood', 'grass'), paint: { 'fill-color': '#CFE6D8', 'fill-opacity': .55 } },
      { id: 'c-parque', type: 'fill', 'source-layer': 'park', minzoom: 9, paint: { 'fill-color': '#C8E6D4', 'fill-opacity': .6 } },
      { id: 'c-urbano', type: 'fill', 'source-layer': 'landuse', minzoom: 8, filter: cl('residential', 'suburb', 'neighbourhood', 'commercial', 'industrial'), paint: { 'fill-color': '#E2E9EB', 'fill-opacity': .9 } },
      { id: 'c-agua', type: 'fill', 'source-layer': 'water', filter: ['!=', ['get', 'brunnel'], 'tunnel'], paint: { 'fill-color': C.agua } },
      { id: 'c-rios', type: 'line', 'source-layer': 'waterway', minzoom: 7, paint: { 'line-color': '#B5DDE5', 'line-width': z(7, .6, 14, 2.4) } },
      { id: 'c-edif', type: 'fill', 'source-layer': 'building', minzoom: 14, paint: { 'fill-color': '#D5DEE2' } },
      via('v-menor-b', cl('minor', 'service', 'track'), 13, '#D3DEE3', z(13, 1.2, 17, 13)), via('v-menor', cl('minor', 'service', 'track'), 13, '#FFFFFF', z(13, .6, 17, 10.5)),
      via('v-media-b', cl('secondary', 'tertiary'), 8.5, '#C6D4DB', z(9, 1, 13, 5, 17, 18)), via('v-media', cl('secondary', 'tertiary'), 11, '#FFFFFF', z(11, .8, 13, 3.4, 17, 15)),
      via('v-ppal-b', cl('primary', 'trunk', 'motorway'), 5.5, z(6, '#C9D9DD', 8, '#B7CCD3', 10, '#A2BCC6'), z(5, .8, 9, 2.4, 13, 7, 17, 22)), via('v-ppal', cl('primary', 'trunk', 'motorway'), 9, '#E4F4F6', z(9, 1, 13, 4.8, 17, 18)),
      { id: 'c-limite', type: 'line', 'source-layer': 'boundary', minzoom: 8, filter: ['all', ['<=', ['get', 'admin_level'], 4], ['!=', ['get', 'maritime'], 1]], paint: { 'line-color': '#9FB4BE', 'line-width': 1.4, 'line-dasharray': [3, 2] } }
    ].forEach(function (l) { l.source = 'ofm'; map.addLayer(l, 'provincias'); });
    [
      { id: 't-calles', type: 'symbol', 'source-layer': 'transportation_name', minzoom: 13, layout: { 'symbol-placement': 'line', 'text-field': nom, 'text-font': FUENTE, 'text-size': z(13, 10.5, 17, 14) }, paint: { 'text-color': C.gris, 'text-halo-color': '#fff', 'text-halo-width': 1.4 } },
      txt('t-barrio', cl('suburb', 'neighbourhood', 'quarter', 'hamlet'), 11.5, 12, C.gris), txt('t-pueblo', cl('village'), 9.5, 12, C.gris), txt('t-ciudad2', cl('town'), 7.5, z(8, 11.5, 12, 15), '#3C4B56'),
      txt('t-ciudad', cl('city'), 4.6, z(5, 11.5, 10, 17), '#3C4B56')
    ].forEach(function (l) { l.source = 'ofm'; map.addLayer(l, 'nombres'); });
    /* con las calles cargadas, la base propia (de menos detalle) se desvanece al acercarse */
    var listo = false;
    map.on('sourcedata', function (e) {
      if (listo || e.sourceId !== 'ofm' || !e.tile || e.tile.state !== 'loaded') return; listo = true;
      map.setMaxZoom(17.5);
      map.setPaintProperty('fondo', 'background-color', '#EBF2F0'); map.setPaintProperty('velo', 'fill-opacity', ['interpolate', ['linear'], ['zoom'], 6, .5, 8, 0]);
      map.setPaintProperty('vecinos', 'fill-opacity', ['interpolate', ['linear'], ['zoom'], 6, 1, 8, 0]); map.setPaintProperty('vecinos-b', 'line-opacity', ['interpolate', ['linear'], ['zoom'], 6, 1, 7.5, 0]);
      map.setPaintProperty('argentina', 'fill-opacity', ['interpolate', ['linear'], ['zoom'], 6, 1, 8, 0]); map.setPaintProperty('provincias', 'line-opacity', ['interpolate', ['linear'], ['zoom'], 7, 1, 8.5, 0]);
    });
  }

  /* ---------- un mapa ---------- */
  function montar(caja) {
    var ML = window.maplibregl, P = puntos(), todos = limites(P.features), pop;
    var panel = caja.hasAttribute('data-panel') && caja.parentNode.querySelector('.cov-p');
    var margen = function () { var w = caja.clientWidth;
      if (panel) return w > 900 ? { top: 56, bottom: 30, left: panel.getBoundingClientRect().right - caja.getBoundingClientRect().left + 44, right: 84 } : { top: 62, bottom: 62, left: 18, right: 62 };
      return { top: w < 480 ? 40 : 56, bottom: w < 480 ? 22 : 30, left: w < 480 ? 18 : 34, right: w < 480 ? 74 : 60 }; };
    /* vista de entrada: data-ini (escritorio) y data-ini-m (celular); sin eso, el país entero */
    var entrada = function () { var v = caja.getAttribute(caja.clientWidth > 900 ? 'data-ini' : 'data-ini-m'); if (!v) return todos; v = v.split(',').map(Number); return [[v[0], v[1]], [v[2], v[3]]]; };
    var map = new ML.Map({ container: caja.querySelector('.mapa-gl'), style: estilo(P), bounds: entrada(), fitBoundsOptions: { padding: margen() }, minZoom: 2.6, maxZoom: 8.5, maxBounds: [[-125, -62], [-15, -5]],
      renderWorldCopies: false, dragRotate: false, pitchWithRotate: false, touchPitch: false, cooperativeGestures: true, attributionControl: false, locale: ES, fadeDuration: RM ? 0 : 200 });
    map.touchZoomRotate.disableRotation(); map.keyboard.disableRotation();
    map.on('error', function () {}); /* sin conexión a las calles, queda la base propia */
    [['pin', pin(C.pin, '#fff', '#fff', 1)], ['pin-on', pin(C.tinta, '#2CD8A3', '#fff', 1)]].forEach(function (x) { map.addImage(x[0], x[1].data, x[1].o); });
    map.addControl(new ML.NavigationControl({ showCompass: false }), 'top-right');
    map.addControl({ onAdd: function () {
      var g = d.createElement('div'); g.className = 'maplibregl-ctrl maplibregl-ctrl-group';
      g.innerHTML = '<button type="button" class="mapa-todo" aria-label="Ver todo el país" title="Ver todo el país"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/></svg></button>';
      g.firstChild.addEventListener('click', function () { zona(''); }); return g;
    }, onRemove: function () {} }, 'top-right');
    map.addControl(new ML.AttributionControl({ compact: true }), 'bottom-right');

    function ir(b, max) { map.fitBounds(b, { padding: margen(), maxZoom: max || 9, duration: RM ? 0 : 1100 }); }
    function cerrar() { if (pop) { pop.remove(); pop = null; } map.setFilter('pin-on', ['==', ['get', 'i'], -1]); }
    function abrir(f) {
      cerrar(); var p = f.properties, e = d.createElement('div'), b = d.createElement('b'), s = d.createElement('span');
      b.textContent = p.n; s.textContent = 'Poder Judicial' + (p.p === p.n ? '' : ' · ' + p.p); e.appendChild(b); e.appendChild(s);
      if (p.x) { var m = d.createElement('em'); m.textContent = 'Próximamente'; e.appendChild(m); }
      map.setFilter('pin-on', ['==', ['get', 'i'], p.i]);
      pop = new ML.Popup({ offset: { bottom: [0, -87], 'bottom-left': [0, -87], 'bottom-right': [0, -87], top: [0, 12], 'top-left': [0, 12], 'top-right': [0, 12], left: [32, -48], right: [-32, -48], center: [0, 0] }, maxWidth: '260px', focusAfterOpen: false }).setLngLat(f.geometry.coordinates).setDOMContent(e).addTo(map);
      pop.on('close', function () { map.setFilter('pin-on', ['==', ['get', 'i'], -1]); });
      if (panel && caja.clientWidth > 900) { /* que la ficha no quede debajo del panel ni cortada */
        var q = map.project(f.geometry.coordinates), izq = margen().left + 96, dx = q.x < izq ? q.x - izq : Math.max(0, q.x - (caja.clientWidth - 150)), dy = Math.min(0, q.y - 200);
        if (dx || dy) map.panBy([dx, dy], { duration: RM ? 0 : 500 });
      }
    }
    function atenuar(f) { ['pins'].forEach(function (l) { map.setPaintProperty(l, 'icon-opacity', f ? ['case', f, 1, .28] : 1); }); map.setPaintProperty('nombres', 'text-opacity', f ? ['case', f, 1, .35] : 1); }
    function zona(z) {
      cerrar(); var fs = z ? P.features.filter(function (f) { return f.properties.z === z; }) : P.features;
      atenuar(z ? ['==', ['get', 'z'], z] : null); ir(fs.length > 1 ? limites(fs) : todos);
      [].forEach.call(d.querySelectorAll('[data-mapa-zonas] [data-z]'), function (b) { var on = b.getAttribute('data-z') === z; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    }

    map.on('click', function (e) { /* área de toque generosa: el pin más cercano */
      var r = 12, l = map.queryRenderedFeatures([[e.point.x - r, e.point.y - r], [e.point.x + r, e.point.y + r + 30]], { layers: ['pins', 'nombres'] }); if (!l.length) return;
      var q = function (f) { var p = map.project(f.geometry.coordinates); return Math.pow(p.x - e.point.x, 2) + Math.pow(p.y - 26 - e.point.y, 2); };
      l.sort(function (a, b) { return q(a) - q(b); }); abrir(P.features[l[0].properties.i]);
    });
    ['pins', 'nombres'].forEach(function (l) { map.on('mouseenter', l, function () { map.getCanvas().style.cursor = 'pointer'; }); map.on('mouseleave', l, function () { map.getCanvas().style.cursor = ''; }); });
    map.once('load', function () { sombra(map); caja.classList.add('listo'); calles(map, P); });
    return { zona: zona, map: map };
  }

  /* ---------- arranque diferido ---------- */
  var caja = cajas[0], mapa;
  function listo() { return cargar().then(function () { if (!mapa) { mapa = montar(caja); caja.mapa = mapa; } return mapa; }); }
  function silencioso(p) { p.catch(function () {}); } /* sin WebGL o sin conexión: queda la imagen fija */
  if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (e) { if (e.some(function (x) { return x.isIntersecting; })) { io.disconnect(); silencioso(listo()); } }, { rootMargin: '500px 0px' }); io.observe(caja); } else silencioso(listo());

  function conMapa(fn) { silencioso(listo().then(function (m) { if (m.map.loaded() || caja.classList.contains('listo')) fn(m); else m.map.once('load', function () { fn(m); }); })); }
  function traer() { if (window.innerWidth <= 900) { var r = caja.getBoundingClientRect(); if (r.top < 40 || r.bottom > innerHeight + 60) window.scrollTo({ top: r.top + pageYOffset - 84, behavior: RM ? 'auto' : 'smooth' }); } }
  d.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-mapa-zonas] [data-z]'); if (!t) return;
    traer(); conMapa(function (m) { m.zona(t.getAttribute('data-z')); });
  });
})();
