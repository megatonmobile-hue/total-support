"""Guías para empresas. Se editan acá y se recompila: páginas, índice, sitemap, llms.txt y datos estructurados salen de esta lista.
   Bloques: ('tabla', título, bajada, [columnas], [filas]) · ('nums', título, bajada, [(número, texto)]) · ('lista', título, bajada, [(título, texto)])
            ('evitar', ídem lista, con cruz) · ('pasos', ídem lista, numerada) · ('msj', título, bajada, [(etiqueta, mensaje)]) · ('nota', título, texto)
   Los montos y porcentajes salen de los planes vigentes (rubros.py). Las normas citadas llevan su enlace: revisarlas con Legales antes de publicar."""
from rubros import TRAMOS, IVA, equilibrio, FAQ_90

def _p(x): return (f'{x:.1f}'.rstrip('0').rstrip('.')).replace('.', ',') + '%'
def _m(x): return '$ ' + f'{round(x):,}'.replace(',', '.')
FECHA = '2026-12-30'; FECHA_T = '30 de diciembre de 2026'
L_WA = 'https://business.whatsapp.com/policy'
L_7012 = 'https://boletinoficial.buenosaires.gob.ar/normativaba/norma/890668'
L_8BIS = 'https://www4.diputados.gov.ar/dependencias/dsecretaria/Leyes/26361.pdf'
A = lambda u, t: f'<a href="{u}" target="_blank" rel="noopener">{t}</a>'
CALC = ('calculadora-de-cobranza.html', 'Calculalo con tu cartera', 'Abrir la calculadora')
ALTA = ('empezar.html#alta', 'Hasta 90 días de mora, arrancás solo', 'Crear mi cuenta')
ASES = ('contacto.html', '¿Cartera judicial o de más de 90 días?', 'Hablar con un asesor')

GUIAS = [
 dict(slug='cuanto-cuesta-cobrar-una-cuota-vencida.html', ic='card', n='Cuánto cuesta cobrar una cuota vencida', k='Costos',
  h1='Cuánto cuesta cobrar <span class="acc">una cuota vencida</span>', title='Cuánto cuesta cobrar una cuota vencida · Total Support',
  desc='El costo de cobrar según los días de mora: de 2,5% a 10% de lo cobrado, más IVA. Tabla por tramo, punto de equilibrio y un ejemplo con números.',
  corta=f'Con Vektor, de 2,5% a 10% de lo que se cobra, más IVA. Cada $ 100.000 cobrados cuestan entre {_m(100000*.025*IVA)} y {_m(100000*.10*IVA)}. Cuanto antes se gestiona, menos cuesta.',
  b=[('tabla', 'El costo, tramo por tramo', 'Por cada $ 100.000 cobrados, con IVA incluido.', ['Días de mora', 'Comisión', 'Cuesta', 'Te queda'],
      [[t['d'], _p(t['pct']), _m(100000*t['pct']/100*IVA), _m(100000 - 100000*t['pct']/100*IVA)] for t in TRAMOS]),
     ('nums', 'Cuándo se paga solo', 'La comisión se paga sobre todo lo que se cobra. Si hoy cobrás $ 100, la cubrís cuando llegás a:',
      [('$ ' + str(equilibrio(t['pct'])), t['d']) for t in TRAMOS]),
     ('evitar', 'Lo que cuesta no cobrar', '', [('La cuota la financiás vos', 'Es plata que ya entregaste y no volvió a la caja.'), ('El tiempo de tu equipo', 'Llamar por cada cuota chica no siempre rinde.'), ('El cliente se enfría', 'Con los meses cuesta más ubicarlo y acordar.')]),
     ('nota', 'Un ejemplo', '500 cuotas de $ 40.000, con 11 a 30 días de mora. Si paga el 65%, cobrás $ 13.000.000. La gestión cuesta $ 455.000 más IVA: $ 550.550. Te quedan $ 12.449.450. El 65% es un supuesto: usá el de tu historial.')],
  faq=[('¿Hay cargo fijo?', 'No. Se paga un porcentaje de lo que se cobra. Si no se cobra, no se paga.'), ('¿Qué no está incluido?', 'El agregador de pagos, que es opcional.'), FAQ_90], cta=CALC),

 dict(slug='cobranza-extrajudicial-o-judicial.html', ic='scale', n='Cobranza extrajudicial o judicial: cuál conviene', k='Estrategia',
  h1='Extrajudicial o judicial: <span class="acc">cuál conviene</span>', title='Cobranza extrajudicial o judicial: cuál conviene · Total Support',
  desc='Diferencias entre cobranza extrajudicial y judicial, cinco preguntas antes de iniciar un juicio y por qué conviene llevar las dos en paralelo.',
  corta='Primero, la extrajudicial: es más rápida, cuesta menos y cuida al cliente. El juicio conviene cuando el monto lo justifica, la documentación está completa y hay de dónde cobrar.',
  b=[('tabla', 'Las dos, lado a lado', '', ['', 'Extrajudicial', 'Judicial'],
      [['Qué es', 'Acordar el pago sin ir a la Justicia', 'Reclamar la deuda ante un juez'], ['Cuándo', 'Desde el primer día de mora', 'Cuando el acuerdo no llegó'],
       ['Quién la lleva', 'IA, gestores y contact center', 'Abogados y procuradores'], ['Qué cuesta', 'De 2,5% a 10% de lo cobrado hasta 90 días. Después, a medida', 'Gastos de inicio y honorarios'],
       ['Qué necesitás', 'Datos de contacto y detalle de la deuda', 'Documentación que pruebe la deuda']]),
     ('pasos', 'Cinco preguntas antes de ir a juicio', '', [('¿El monto justifica los gastos de inicio?', ''), ('¿Tenés la documentación firmada?', 'Contrato, pagaré o resumen, según el caso.'), ('¿Hay de dónde cobrar?', 'Domicilio, ingresos o bienes conocidos.'),
       ('¿La deuda sigue vigente?', 'Los plazos de prescripción cambian según el tipo de deuda. Que lo revise un abogado.'), ('¿Ya ofreciste un acuerdo?', '')]),
     ('nums', 'No hace falta elegir una sola', 'Mientras avanza el expediente, la gestión extrajudicial sigue y se acortan los plazos. Así trabajamos en Total Support:', [('108.000', 'juicios activos'), ('US$ 102,1 M', 'recuperados por vía judicial'), ('6 meses', 'en promedio, para recuperar los gastos de inicio')]),
     ('nota', 'Lo que no se puede hacer', 'Un reclamo extrajudicial no puede parecer judicial. Lo prohíbe el artículo 8 bis de la ' + A(L_8BIS, 'Ley de Defensa del Consumidor') + '.')],
  faq=[('¿Se puede acordar con el juicio iniciado?', 'Sí. El juicio no impide llegar a un acuerdo de pago.'), ('¿Quién decide si conviene iniciar juicio?', 'En Total Support, el departamento de inicio de juicios analiza cada crédito antes de demandar.')], cta=ASES, legal=True),

 dict(slug='que-hacer-a-30-60-y-90-dias-de-mora.html', ic='calendar', n='Qué hacer a los 30, 60 y 90 días de mora', k='Paso a paso',
  h1='Qué hacer a los 30, 60 <span class="acc">y 90 días de mora</span>', title='Qué hacer a los 30, 60 y 90 días de mora · Total Support',
  desc='Qué ofrecer, por qué canal contactar y cuánto cuesta cobrar en cada etapa de la mora, con mensajes de ejemplo y los errores que la encarecen.',
  corta='Hasta 30 días, recordá y pedí una fecha. Hasta 60, ofrecé cuotas. Hasta 90, ofrecé cancelar o un plan más largo. Después, sumá gestores y etapa prejudicial.',
  b=[('tabla', 'Cada etapa, con su oferta', '', ['Días de mora', 'Qué ofrecer', 'Cómo contactar', 'Costo con Vektor'],
      [['0 a 10', 'Pagar la cuota', 'Email, SMS o WhatsApp', '2,5%'], ['11 a 30', 'Pagar o comprometer una fecha', 'WhatsApp y llamada de IA', '3,5%'], ['31 a 60', 'Cuotas a medida', 'Se suma la llamada humana', '6,5%'],
       ['61 a 90', 'Cancelación o plan', 'Todos los canales', '10%'], ['Más de 90', 'Propuesta caso por caso', 'Gestores y estudio jurídico', 'A medida']]),
     ('msj', 'Qué decir', 'Una sola idea por mensaje, y una pregunta fácil de contestar.', [('30 días', 'Hola, Ana. Tu cuota de $ 40.000 venció el 5. ¿La pagás ahora o agendamos una fecha?'), ('60 días', 'Podemos partir lo que debés en dos cuotas de $ 40.000. ¿Te sirve?'), ('90 días', 'Hoy podés cancelar todo o empezar con una cuota más chica. ¿Qué preferís?')]),
     ('evitar', 'Cuatro errores que encarecen la mora', '', [('Esperar', 'Cobrar a los 30 días cuesta 3,5%. A los 60, 6,5%.'), ('Mandar lo mismo a todos', 'Quien se olvidó no necesita lo mismo que quien no llega.'), ('Ofrecer la quita de entrada', 'Deja sin margen las etapas que siguen.'), ('No anotar la promesa', 'Sin fecha registrada no hay seguimiento.')]),
     ('nota', 'Qué datos necesitás para arrancar', 'Documento, nombre, celular, email, deuda, fecha del primer impago y oferta de pago. Con eso alcanza un Excel.')],
  faq=[('¿Desde cuándo se cuentan los días de mora?', 'En nuestra gestión, desde la fecha del primer impago, no desde la última cuota vencida.'), FAQ_90], cta=ALTA),

 dict(slug='cobranza-por-whatsapp.html', ic='chat', n='Cobranza por WhatsApp: cómo hacerla bien', k='Canales',
  h1='Cobranza por WhatsApp: <span class="acc">cómo hacerla bien</span>', title='Cobranza por WhatsApp: cómo hacerla bien · Total Support',
  desc='Permisos, horarios, topes de contacto y un mensaje modelo para cobrar por WhatsApp sin quemar la línea ni al cliente. Incluye la Ley 7012 de CABA.',
  corta='Un mensaje claro, a la persona correcta y en el momento justo. En nuestra operación, con criterio se logran 14 pagos cada 100 mensajes. Con envío masivo, 2,6.',
  b=[('lista', 'Antes de escribir', '', [('Leé la política de WhatsApp', 'Pide permiso previo del destinatario y plantillas aprobadas para iniciar la charla, y ' + A(L_WA, 'restringe algunos temas') + ', entre ellos la cobranza de deudas. Definí con tu proveedor y tus abogados qué aplica a tu caso.'),
       ('Decí quién sos', 'Nombre de la empresa, motivo y una forma de verificarlo.'), ('Respetá la baja', 'Si alguien pide no recibir más mensajes, se cumple.')]),
     ('tabla', 'Horarios y topes', 'En la Ciudad de Buenos Aires los fija la ' + A(L_7012, 'Ley 7012') + ' para deudas de consumo. Se publicó el 10 de diciembre de 2026 y rige a los 90 días hábiles.', ['', 'Qué dice'],
      [['Tope', 'Un contacto por día y dos por semana, por la misma deuda'], ['Horario', 'Lunes a viernes de 8 a 20 y sábados de 8 a 12. Domingos y feriados, no'], ['Si escribe una IA', 'Avisarlo al inicio y ofrecer el pase a una persona'], ['Terceros', 'No contactar a familiares, empleadores ni compañeros de trabajo'], ['A quién alcanza', 'A quien le cobra a personas que viven en la Ciudad, escriba desde donde escriba']]),
     ('msj', 'Un mensaje modelo', 'Tres partes, en este orden.', [('Quién sos', 'Hola, Ana. Soy Sofi, asistente virtual de Mutual Ejemplo.'), ('Qué pasó', 'Tu cuota de $ 40.000 venció el 5.'), ('Una pregunta fácil', '¿La pagás hoy o la partimos en dos?')]),
     ('evitar', 'Nunca', '', [('Pedir claves, códigos o datos de tarjeta', ''), ('Usar sellos o palabras que parezcan de un juzgado', 'Lo prohíbe el artículo 8 bis de la ' + A(L_8BIS, 'Ley de Defensa del Consumidor') + '.'), ('Escribir a grupos o a contactos del cliente', '')])],
  faq=[('¿Por qué se bloquea una línea?', 'Por enviar muchos mensajes que la gente ignora, bloquea o denuncia. Escribir menos y mejor cuida la línea.'), ('¿Puede responder una IA?', 'Sí, si avisa que lo es y permite hablar con una persona.')], cta=ALTA, legal=True),
]
