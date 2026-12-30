/* ==========================================================
   Total Support · configuración del sitio
   Es lo ÚNICO que IT necesita tocar para conectar piezas.
   Se carga en el <head> de todas las páginas.
   ========================================================== */
window.TS_CONFIG = {

  /* true  = muestra las marcas de maqueta (testimonios de ejemplo, aviso del formulario y del chat).
     false = las oculta. Dejar en false al publicar. */
  maqueta: true,

  /* OPCIONAL. La landing de Vektor ya está en este sitio (cobranza-con-ia.html).
     Completar solo si vive en otra URL (ej. 'https://agentico.totalsupport.com.ar/').
     Vacío = se usan los vínculos que ya trae el HTML. */
  agenticoUrl: '',

  /* Portal de empresas (autogestión de clientes: alta, ingreso y carga
     de bases). Completar cuando el portal real esté publicado:
     portalLoginUrl = pantalla de ingreso (ej. 'https://portal.totalsupport.com.ar/')
     portalAltaUrl  = pantalla de alta de una empresa nueva
     Vacío = "Ingresar" y "Crear mi cuenta" abren empezar.html, donde
     el alta funciona como demostración (no crea cuentas ni envía datos). */
  portalLoginUrl: '',
  portalAltaUrl: '',

  /* Formulario de contacto de empresas: URL que recibe un POST en JSON
     con los campos nombre, empresa y email. Vacío = modo demostración
     (no envía nada). */
  contactEndpoint: '',

  /* Link de WhatsApp de contacto (011-5907-9552).
     Vacío = se ocultan los botones de WhatsApp. */
  whatsappUrl: 'https://wa.me/5491159079552',

  /* Chat de autogestión real (ej. 'https://totalsupport.com.ar/chat').
     Vacío = el chat Salva funciona como maqueta. Con valor, abre ese
     sitio en otra pestaña. No se envían datos del cliente por la URL. */
  chatUrl: '',

  /* Redes oficiales (footer). Vacío = el ícono queda de muestra, sin link, y se
     oculta con maqueta: false. Pegar la dirección completa del perfil. */
  redes: {
    linkedin: 'https://www.linkedin.com/company/total-support-s-a',
    instagram: '',
    facebook: ''
  },

  /* Medición (Google Analytics 4 o Tag Manager). Sin ID no se carga ni se envía nada.
     ga4Id         = ID de medición, ej. 'G-XXXXXXXXXX'. Con esto solo ya funciona.
     gtmId         = contenedor de Tag Manager, ej. 'GTM-XXXXXXX'. Si está, tiene prioridad
                     y los eventos salen por dataLayer (hay que crear las etiquetas allá).
     dominios      = solo se mide en estos sitios; así las pruebas no ensucian los datos.
     otrosDominios = portal y app de pago, para seguir a la misma visita entre sitios.
     pedirPermiso  = true: no guarda cookies de medición hasta llamar a TS_MEDIR.permitir(true).
     Para ver los eventos en vivo: agregar ?medicion=ver a cualquier página. */
  medicion: {
    ga4Id: '',
    gtmId: '',
    dominios: ['totalsupport.com.ar'],
    otrosDominios: [],
    pedirPermiso: false
  },

  /* Casilla que recibe los CV (sección "Sumate al equipo"). */
  cvEmail: 'servicios@totalsupport.com.ar'
};

(function () {
  var d = document.documentElement;
  d.classList.add('js');
  if (window.TS_CONFIG.maqueta) d.setAttribute('data-maqueta', 'si');
})();
