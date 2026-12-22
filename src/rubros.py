"""Contenido de las páginas "Vektor para tu empresa" (una por rubro) y de la calculadora.
   Se edita acá y se recompila: menú, footer, páginas, preguntas frecuentes, datos
   estructurados, sitemap y llms.txt salen de esta lista."""

import math

# (slug, nombre, días, comisión, "de cada 100 pagan" de EJEMPLO para la calculadora)
# OJO: la tasa de pago es un supuesto editable por el visitante, no un resultado medido.
TRAMOS = [
 dict(id='preventiva', n='Preventiva', d='0 a 10 días', pct=2.5, tasa=88),
 dict(id='temprana', n='Temprana', d='11 a 30 días', pct=3.5, tasa=65),
 dict(id='seguimiento', n='Seguimiento', d='31 a 60 días', pct=6.5, tasa=40),
 dict(id='recupero', n='Recupero', d='61 a 90 días', pct=10.0, tasa=22),
]

IVA = 1.21
def equilibrio(pct):
    """Cuánto hay que cobrar para quedar igual que hoy cobrando $ 100, después de pagar comisión + IVA."""
    return math.ceil(100 / (1 - pct / 100 * IVA))

FAQ_COSTO = ('¿Cuánto cuesta?', 'No hay cargo fijo. Pagás un porcentaje de lo que se cobra, según los días de mora: 2,5% de 0 a 10 días, 3,5% de 11 a 30, 6,5% de 31 a 60 y 10% de 61 a 90. Valores más IVA. Si no cobramos, no pagás.')
FAQ_EMPEZAR = ('¿Qué necesito para empezar?', 'Un Excel o una integración por API con documento, nombre, celular, email, deuda, fecha del primer impago y oferta de pago.')
FAQ_90 = ('¿Y la mora de más de 90 días?', 'Se trabaja con una propuesta a medida, que puede sumar gestores, etapa prejudicial y juicio. Se arranca con una demo.')
def faq_conviene(tramo):
    """¿Conviene?: punto de equilibrio del tramo, con IVA. Es aritmética, no un resultado medido."""
    t = next(x for x in TRAMOS if x['id'] == tramo)
    p = (f"{t['pct']:.1f}".rstrip('0').rstrip('.')).replace('.', ',')
    return ('¿Me conviene si hoy ya cobro una parte?', f"La comisión se paga sobre todo lo que se cobra, así que lo que cuenta es cuánto sumás. De {t['d']} de mora la comisión es {p}%: si hoy cobrás $ 100, con $ {equilibrio(t['pct'])} ya la cubriste, IVA incluido. De ahí en más, ganás vos.")
FAQ_PLATA = ('¿Dónde recibo lo cobrado?', 'Con el agregador de pagos, en la cuenta que indiques, en 24 hs. También podés seguir con tus medios de cobro.')
FAQ_MARCA = ('¿La app de pago lleva mi marca?', 'Sí. Tu cliente ve tu logo y tus colores, y solo los planes que vos ofrecés.')

RUBROS = [
 dict(slug='cobranza-para-mutuales.html', n='Mutuales', uno='una mutual', ic='users', menu='Ayudas económicas y cuotas',
  h1='Cobranza <span class="acc">para mutuales</span>', title='Cobranza para mutuales con IA · Total Support',
  desc='Cobrá ayudas económicas y cuotas sin perder al asociado. Vektor contacta, arma el plan y cobra. Sin cargo fijo: pagás un porcentaje de lo cobrado.',
  lead='Vektor le escribe a cada asociado por el canal que usa y le arma un plan que puede pagar. Vos pagás solo un porcentaje de lo que cobrás.',
  chat=['Hola, Ana. Soy Sofi, la asistente virtual de tu mutual. La cuota de tu ayuda económica venció hace 12 días.', 'Este mes no llego', '¿La partimos en dos? La primera es de $ 20.000.', 'Primera parte pagada'], marca='Tu mutual',
  h2='Cobrar sin perder al asociado',
  dolor=[('chat', 'Trato de mutual', 'Primero recuerda, después ofrece un plan. El asociado sigue siendo asociado.'),
         ('refresh', 'Cuando falla el descuento', 'Si el recibo no alcanza o se corta, Vektor retoma la cuota desde el primer impago.'),
         ('users', 'Sin armar un equipo', 'Subís un Excel con la cartera. No hace falta sumar gente ni cambiar de sistema.')],
  gana=dict(h='Más asociados al día.', s='Lo que cobrás de más cubre con creces la comisión. El resto vuelve a la mutual.',
            c='Más asociados al día, menos ayudas atrasadas.'),
  calc=dict(casos=500, saldo=40000, tramo='temprana'),
  faq=[('¿Sirve para ayudas económicas y para cuotas sociales?', 'Sí. Cada concepto se carga como una deuda con su fecha de vencimiento. Cambian el monto y el tramo de mora.'),
       ('¿Qué pasa si el asociado deja de tener descuento por recibo?', 'Cargás la deuda con la fecha del primer impago y Vektor la gestiona en el tramo que corresponde.'), faq_conviene('temprana'), FAQ_COSTO, FAQ_EMPEZAR, FAQ_90]),
 dict(slug='cobranza-para-cooperativas.html', n='Cooperativas', uno='una cooperativa', ic='zap', menu='Servicios, cuotas y créditos',
  h1='Cobranza <span class="acc">para cooperativas</span>', title='Cobranza para cooperativas con IA · Total Support',
  desc='Facturas de servicios, cuotas y créditos vencidos: Vektor recuerda, acuerda y cobra antes de que la deuda crezca. Sin cargo fijo.',
  lead='Facturas de servicios, cuotas o créditos: Vektor recuerda, acuerda y cobra antes de que la deuda crezca.',
  chat=['Hola, Luis. Soy Sofi, la asistente virtual de tu cooperativa. Tenés una factura vencida hace 8 días.', 'Uh, se me pasó', 'Te dejo el link para pagarla ahora.', 'Factura pagada'], marca='Tu cooperativa',
  h2='Cobrar todas las facturas, también las chicas',
  dolor=[('list', 'Muchas deudas chicas', 'Llamar por cada factura no rinde. Con IA, se gestionan todas.'),
         ('clock', 'Antes del corte', 'Avisa y ofrece un plan antes de llegar a la suspensión del servicio.'),
         ('folder', 'Cada cartera con su oferta', 'Energía, agua, internet o préstamos: cada una con sus planes de pago.')],
  gana=dict(h='Que ninguna factura quede sin cobrar.', s='Lo que hoy se pierde en facturas chicas cubre con creces la comisión. El resto vuelve a la cooperativa.',
            c='Menos facturas acumuladas por asociado.'),
  calc=dict(casos=1000, saldo=35000, tramo='preventiva'),
  faq=[('¿Sirve para facturas de servicios públicos?', 'Sí. Cada factura vencida se carga como una deuda, con su monto y su fecha. El asociado recibe el aviso y el link para pagarla.'),
       ('¿Puedo separar servicios de créditos?', 'Sí. Cada cartera se carga con su propia oferta de pago.'), faq_conviene('preventiva'), FAQ_COSTO, FAQ_EMPEZAR, FAQ_PLATA]),
 dict(slug='cobranza-para-tarjetas-regionales.html', n='Tarjetas regionales', uno='una tarjeta de crédito regional', ic='card', menu='Resúmenes y refinanciaciones',
  h1='Cobranza para <span class="acc">tarjetas regionales</span>', title='Cobranza para tarjetas de crédito regionales · Total Support',
  desc='El resumen vence y Vektor ya está trabajando: recuerda, refinancia y cuida la cuenta activa. Pagás solo un porcentaje de lo que cobrás.',
  lead='El resumen vence y Vektor ya está trabajando: recuerda, refinancia y cuida la cuenta activa.',
  chat=['Hola, Carla. Soy Sofi, la asistente virtual de tu tarjeta. Tu resumen venció hace 15 días.', 'Todo junto no puedo', 'Lo podés pasar a 6 cuotas. La primera, hoy.', 'Plan activado'], marca='Tu tarjeta',
  h2='Que la tarjeta se siga usando',
  dolor=[('card', 'La cuenta sigue activa', 'Cobrar en los primeros 30 días ayuda a que el cliente no la deje de usar.'),
         ('calendar', 'Vencen todos juntos', 'Miles de resúmenes el mismo día. La IA los atiende a la vez.'),
         ('phone-mobile', 'Refinanciar sin planilla', 'Cada cliente ve en su app las cuotas que vos ofrecés, y elige.')],
  gana=dict(h='Más resúmenes pagos, más tarjetas en uso.', s='Lo que cobrás de más cubre con creces la comisión. Y tu cliente sigue comprando.',
            c='Más cuentas activas, menos saldo que envejece.'),
  calc=dict(casos=2000, saldo=110000, tramo='temprana'),
  faq=[('¿Qué saldo del resumen se gestiona?', 'El que vos cargues, con la oferta que definas: pago total o plan de cuotas.'),
       ('¿Cuándo conviene empezar?', 'En los primeros 30 días. La comisión es más baja y el cliente todavía usa la tarjeta.'), faq_conviene('temprana'), FAQ_COSTO, FAQ_EMPEZAR, FAQ_MARCA]),
 dict(slug='cobranza-para-financieras.html', n='Financieras', uno='una financiera', ic='landmark', menu='Préstamos personales y digitales',
  h1='Cobranza <span class="acc">para financieras</span>', title='Cobranza para financieras y préstamos · Total Support',
  desc='Préstamos personales, prendarios o digitales: Vektor decide a quién escribir, cuándo y con qué oferta. Sin cargo fijo y con reportes a la vista.',
  lead='Préstamos personales, prendarios o digitales: Vektor decide a quién escribir, cuándo y con qué oferta.',
  chat=['Hola, Diego. Soy Sofi, la asistente virtual de tu financiera. Tenés dos cuotas vencidas.', 'Este mes puedo solo una', 'Dale. Pagás una hoy y la otra el 10.', 'Cuota pagada'], marca='Tu financiera',
  h2='Crecer sin que crezca la mora',
  dolor=[('trend', 'Más cartera, mismo equipo', 'La IA absorbe el volumen. Tu gente queda para los casos que hay que negociar.'),
         ('target', 'Un criterio por cliente', 'Mira el historial y la situación en BCRA, y decide caso por caso.'),
         ('eye', 'Todo a la vista', 'Dashboard y reportes de gestión y de cobranza, en todo momento.')],
  gana=dict(h='Cada cuota que entra se vuelve a prestar.', s='Lo que cobrás de más cubre con creces la comisión. El resto es capital para colocar.',
            c='Más cuotas al día, menos mora que avanza de tramo.'),
  calc=dict(casos=1000, saldo=75000, tramo='seguimiento'),
  faq=[('¿Reemplaza a mi equipo de cobranzas?', 'No hace falta. Puede tomar un tramo completo y dejarle a tu equipo los casos que requieren negociación.'),
       ('¿Se integra con mi sistema de préstamos?', 'Sí, por API. Si todavía no lo tenés integrado, alcanza con subir un Excel.'), faq_conviene('seguimiento'), FAQ_COSTO, FAQ_EMPEZAR, FAQ_90]),
 dict(slug='cobranza-para-fideicomisos.html', n='Fideicomisos', uno='un fideicomiso', ic='folder', menu='Carteras cedidas, con trazabilidad',
  h1='Cobranza <span class="acc">para fideicomisos</span>', title='Cobranza para fideicomisos financieros · Total Support',
  desc='Cobranza trazable para carteras cedidas: cada contacto, cada acuerdo y cada pago, en un reporte. Con IA y sin cargo fijo.',
  lead='Cobranza trazable para carteras cedidas: cada contacto, cada acuerdo y cada pago, en un reporte.',
  chat=['Hola, Paula. Soy Sofi, la asistente virtual del administrador de tu crédito. Tu cuota venció hace 65 días.', '¿Se puede en partes?', 'Sí. Podés cancelarla hoy o armar un plan.', 'Plan activado'], marca='Tu crédito',
  h2='Cobrar y poder rendir cuentas',
  dolor=[('list', 'Rendición clara', 'Reportes de gestión y de cobranza para el fiduciario y los inversores.'),
         ('refresh', 'Bases de distintos orígenes', 'Normaliza la base y la enriquece con Agildata antes de contactar.'),
         ('trend', 'Planes que no se caen', 'Sigue cada acuerdo cuota a cuota, no solo la primera.')],
  gana=dict(h='Más flujo de una cartera que ya tenés.', s='Lo que cobrás de más cubre con creces la comisión. El resto suma al fideicomiso.',
            c='Más créditos en plan de pago, menos atraso.'),
  calc=dict(casos=300, saldo=350000, tramo='recupero'),
  faq=[('¿Puede gestionar varias carteras por separado?', 'Sí. Cada cartera se carga con su propia oferta de pago.'),
       ('¿Qué queda registrado?', 'Los contactos, los acuerdos y los pagos. Se ven en el dashboard y se descargan en reportes.'), faq_conviene('recupero'), FAQ_COSTO, FAQ_EMPEZAR, FAQ_90]),
 dict(slug='cobranza-para-pymes.html', n='Pymes', uno='una pyme', ic='briefcase', menu='Facturas y cuentas corrientes',
  h1='Cobranza <span class="acc">para pymes</span>', title='Cobranza para pymes: facturas vencidas · Total Support',
  desc='Facturas y cuotas vencidas, cobradas sin que tengas que llamar vos. Vektor recuerda, responde y acuerda. Si no cobramos, no pagás.',
  lead='Facturas y cuotas vencidas, cobradas sin que tengas que llamar vos.',
  chat=['Hola, Marcos. Soy Sofi, la asistente virtual de tu proveedor. Tenés una factura vencida hace 20 días.', '¿Me esperás al viernes?', 'Sí. Te anoto para el viernes y te dejo el link.', 'Factura pagada'], marca='Tu empresa',
  h2='Dejar de perseguir pagos',
  dolor=[('clock', 'Tu tiempo, para vender', 'Vektor recuerda, responde y acuerda. Vos seguís con el negocio.'),
         ('chat', 'Reclamar sin incomodar', 'Un mensaje claro y a tiempo cuida la relación con tu cliente.'),
         ('shield', 'Sin riesgo para empezar', 'No hay cargo fijo. Si no cobramos, no pagás.')],
  gana=dict(h='Dejá de financiar a tus clientes.', s='Lo que cobrás de más cubre con creces la comisión. El resto es caja para tu negocio.',
            c='Menos facturas vencidas, más previsión.'),
  calc=dict(casos=100, saldo=150000, tramo='temprana'),
  faq=[('¿Sirve si vendo en cuenta corriente?', 'Sí. Cada factura vencida se carga con su monto y su fecha.'),
       ('¿Necesito un sistema de gestión?', 'No. Alcanza con un Excel. Si tenés sistema, se puede integrar por API.'), faq_conviene('temprana'), FAQ_COSTO, FAQ_EMPEZAR, FAQ_PLATA]),
 dict(slug='cobranza-para-retailers.html', n='Retailers', uno='un comercio con crédito propio', ic='building', menu='Crédito propio y cuotas',
  h1='Cobranza <span class="acc">para retailers</span>', title='Cobranza para retailers con crédito propio · Total Support',
  desc='Crédito propio que vuelve a la caja: Vektor cobra la cuota y el cliente vuelve a comprar. Pagás solo un porcentaje de lo que cobrás.',
  lead='Crédito propio que vuelve a la caja: Vektor cobra la cuota y tu cliente puede volver a comprar.',
  chat=['Hola, Romina. Soy Sofi, la asistente virtual de tu tienda. Tu cuota venció hace 18 días.', '¿La puedo pagar desde acá?', 'Sí. Con QR, tarjeta o transferencia, sin ir a la sucursal.', 'Cuota pagada'], marca='Tu tienda',
  h2='El que se pone al día vuelve a comprar',
  dolor=[('refresh', 'Cliente recuperado', 'Con la cuota al día, puede volver a comprar a crédito.'),
         ('trend', 'Después de cada campaña', 'Suben las ventas y suben las cuotas. La IA escala sin sumar gente.'),
         ('building', 'Sucursales para vender', 'La cobranza sale del mostrador y pasa al celular.')],
  gana=dict(h='La cuota que entra vuelve a vender.', s='Lo que cobrás de más cubre con creces la comisión. Y tu cliente puede volver a comprar.',
            c='Más clientes al día, menos cuentas frenadas.'),
  calc=dict(casos=1500, saldo=50000, tramo='temprana'),
  faq=[('¿Tu cliente puede pagar sin ir a la sucursal?', 'Sí. El link abre la app de pago, con transferencia, débito, crédito o QR.'),
       ('¿Sirve para crédito de la casa?', 'Sí. Cada cuota vencida se carga con su monto y la fecha del primer impago.'), faq_conviene('temprana'), FAQ_COSTO, FAQ_EMPEZAR, FAQ_MARCA]),
]

FAQ_VEKTOR = [
 ('¿Qué es Vektor?', 'Es la plataforma de cobranza con IA de Total Support. Decide a quién contactar, por qué canal y con qué oferta, conversa por email, SMS, WhatsApp y llamadas, y cobra con una app de pago.'),
 ('¿Para qué empresas sirve?', 'Mutuales, cooperativas, tarjetas de crédito regionales, financieras, fideicomisos, pymes y comercios con crédito propio.'),
 FAQ_COSTO, FAQ_EMPEZAR, FAQ_PLATA,
 ('¿Cuándo conviene una demo?', 'Cuando la cartera es grande o la mora supera los 90 días. En ese caso armamos una propuesta a medida. Hasta 90 días podés crear tu cuenta y arrancar por tu cuenta.'),
]

FAQ_CALC = [
 ('¿Cómo se calcula lo que cobraría?', 'Cantidad de casos × deuda promedio × el porcentaje de casos que paga. El porcentaje viene con un valor de ejemplo por tramo: ajustalo a tu historial.'),
 ('¿Cómo se calcula el costo?', 'Lo cobrado × la comisión del tramo: 2,5% de 0 a 10 días de mora, 3,5% de 11 a 30, 6,5% de 31 a 60 y 10% de 61 a 90. Más IVA.'),
 ('¿Cuándo se paga solo?', 'Cuando lo que cobrás de más cubre la comisión. La calculadora te dice cuántos pagos más que hoy hacen falta, IVA incluido.'),
 ('¿Qué no incluye?', 'El IVA y el agregador de pagos, que es opcional.'),
 FAQ_90,
]

FAQ_PERSONAS = [
 ('¿Por qué me contactan?', 'Porque la empresa con la que tenés la deuda nos encargó gestionarla.'),
 ('¿Cómo sé que el mensaje es de Total Support?', 'Llamá al 0810-444-0116 y te lo confirmamos.'),
 ('¿Puedo pagar en cuotas?', 'Sí, según los planes que la empresa ofrezca para tu caso.'),
 ('¿Y si no reconozco la deuda?', 'Elegí «No reconozco esta deuda» o llamá al 0810-444-0116, y lo revisamos con la empresa.'),
]
