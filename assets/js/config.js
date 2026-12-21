/* ==========================================================
   Total Support · configuración del sitio
   Es lo ÚNICO que IT necesita tocar para conectar piezas.
   Se carga en el <head> de todas las páginas.
   ========================================================== */
window.TS_CONFIG = {

  /* true  = muestra las marcas de maqueta (testimonios de ejemplo, mapa
             simulado, aviso del formulario y del chat).
     false = las oculta. Dejar en false al publicar. */
  maqueta: true,

  /* OPCIONAL. La landing de Vektor ya está en este sitio (cobranza-con-ia.html).
     Completar solo si vive en otra URL (ej. 'https://agentico.totalsupport.com.ar/').
     Vacío = se usan los vínculos que ya trae el HTML. */
  agenticoUrl: '',

  /* Formulario de contacto de empresas: URL que recibe un POST en JSON
     con los campos nombre, empresa y email. Vacío = modo demostración
     (no envía nada). */
  contactEndpoint: '',

  /* Link de WhatsApp para personas con saldo pendiente
     (ej. 'https://wa.me/549XXXXXXXXXX'). Vacío = se oculta el botón. */
  whatsappUrl: '',

  /* Chat de autogestión real (ej. 'https://totalsupport.com.ar/chat').
     Vacío = el chat Salva funciona como maqueta. Con valor, abre ese
     sitio en otra pestaña. No se envían datos del cliente por la URL. */
  chatUrl: '',

  /* Casilla que recibe los CV (sección "Sumate al equipo"). */
  cvEmail: 'servicios@totalsupport.com.ar'
};

(function () {
  var d = document.documentElement;
  d.classList.add('js');
  if (window.TS_CONFIG.maqueta) d.setAttribute('data-maqueta', 'si');
})();
