#!/usr/bin/env python3
"""Compila las plantillas Jinja a HTML estático en ../site/ (sin dependencias en runtime)."""
import math
import sys, pathlib
from jinja2 import Environment, FileSystemLoader, StrictUndefined
import unicodedata
from tribunales import PUNTOS, PROXIMAMENTE, ZONAS
from icons import sprite
from guias import GUIAS, FECHA as G_FECHA, FECHA_T as G_FECHA_T
from rubros import IVA, equilibrio, RUBROS, TRAMOS, FAQ_VEKTOR, FAQ_CALC, FAQ_PERSONAS
import json, re, urllib.parse, hashlib, datetime

ROOT = pathlib.Path(__file__).parent
import os
VARIANT = os.environ.get('VARIANT', '')
OUT = ROOT.parent / ('site-' + VARIANT if VARIANT else 'site')
AGN = 'Vektor' if VARIANT == 'vektor' else 'Agentico'          # "Agentico" o "Agéntico": se cambia acá y se recompila
SITE = 'https://www.totalsupport.com.ar/'   # dominio definitivo: canonical, Open Graph, datos estructurados y sitemap salen de acá
WA = 'https://wa.me/5491159079552'
WA_EMP = WA + '?text=' + urllib.parse.quote('Hola, soy de una empresa y quiero información sobre ' + AGN + '.')
WA_PER = WA + '?text=' + urllib.parse.quote('Hola, me contactaron por una deuda y quiero consultarla.')
def wa_txt(t): return WA + '?text=' + urllib.parse.quote(t)
DEF = 'Total Support es una empresa argentina de gestión de cobranzas: extrajudicial, judicial y con IA.'   # definición única: footer, datos estructurados y llms.txt
# Página "¿Te contactó Total Support?": (ancla, ícono, título, qué hacer, texto del link, link). A validar con Operaciones y Legales.
MAIL_D = 'mailto:mideuda@totalsupport.com.ar?subject='
CASOS = [
 ('ya-pague', 'badge', 'Ya pagué', 'Mandanos el comprobante y tu DNI para registrarlo.', 'Enviar comprobante', wa_txt('Hola, ya pagué una deuda y quiero enviar el comprobante.')),
 ('libre-deuda', 'file', 'Necesito el libre deuda', 'Pedilo con tu DNI y el comprobante del último pago.', 'Pedirlo por email', MAIL_D + urllib.parse.quote('Pedido de libre deuda')),
 ('no-es-mia', 'search', 'No reconozco la deuda', 'Pedinos el detalle. Lo revisamos con la empresa que la encargó.', 'Pedir el detalle', MAIL_D + urllib.parse.quote('No reconozco esta deuda')),
 ('otra-persona', 'user', 'Buscan a otra persona', 'Avisanos desde el número que recibió el mensaje, así lo damos de baja.', 'Avisar por WhatsApp', wa_txt('Hola, me escribieron por una deuda de otra persona. Este número no es suyo.')),
 ('en-cuotas', 'card', 'Quiero pagar en cuotas', 'Consultá tu saldo con tu DNI y elegí el plan.', 'Ver mi saldo', 'autogestion.html'),
 ('otro-canal', 'phone', 'Prefiero otro canal u horario', 'Decinos por dónde y cuándo te queda mejor.', 'Decirlo por WhatsApp', wa_txt('Hola, quiero cambiar el canal o el horario en que me contactan.')),
]
FAQ_CONTACTO = [
 ('¿Qué es Total Support?', DEF + ' Tiene su oficina en Cayetano Santi 1045, Rafaela, Santa Fe, y un sistema de gestión de calidad certificado ISO 9001.'),
 ('¿Es una estafa?', 'Total Support es una empresa real, pero otros pueden usar su nombre. Si dudás de un mensaje, no pagues ni pases datos: llamá al 0810-444-0116 y confirmalo.'),
 ('¿Por qué me contactan si mi deuda es con otra empresa?', 'Porque esa empresa nos encargó gestionarla. Al consultar con tu DNI ves con qué empresa es y cuánto es.'),
 ('¿A quién le pago?', 'Pagá solo desde el link que ves al consultar con tu DNI en este sitio, o por los medios de la empresa con la que tenés la deuda.'),
 ('¿Puedo pagar en cuotas?', 'Sí, según los planes que la empresa ofrezca para tu caso.'),
]
AG = 'cobranza-con-ia.html'   # la landing de Agentico vive en cobranza-con-ia.html; config.js puede pisarla con una URL externa

# Logos de clientes del sitio anterior: (n.º de archivo, nombre para el texto alternativo)
CLIENTES = [
 (1,'Banco Comafi'),(2,'Creditia'),(4,'Banco del Sol'),(5,'Rebanking'),(6,'CMF Banco Corporativo'),(7,'El Norte Compañía de Seguros'),
 (8,'Megatone.net'),(9,'Ahora Cash'),(10,'Megacash'),(11,'Transfery'),(12,'Transatlántica Compañía Financiera'),(13,'Iptel'),
 (14,'Cobro Express'),(15,'Credexar'),(16,'Worklift'),(19,'Atlético de Rafaela'),(20,'AGL Capital'),(21,'Paktar'),
 (22,'RdA Recupero de Activos'),(23,'Efectivo Sí'),(24,'Asociación Mutual de Protección Familiar'),(25,'Credicuotas'),(26,'AgilCred'),(27,'Aginco'),
 (28,'Alfa'),(29,'Banco Coinag'),(30,'Credipaz'),(31,'Directo'),(32,'Exi Group'),(33,'Gestión'),
 (34,'Empresa cliente'),(35,'Agroads'),(36,'Cuotitas Digital'),(37,'Gestión, potenciando experiencias'),(38,'Flexfintech'),(41,'Tarjeta Plata'),
 (39,'Banco Columbia'),(40,'Grupo BIA'),(42,'Dar Préstamos'),(43,'Prendo'),(44,'Sucrédito'),(45,'Bind Banco Industrial'),
 (46,'Prendo'),(47,'Prevención ART'),(48,'Yolo'),(49,'Yolo Cash'),
]

PAGES = {
 'index.html': dict(active='home', title='Cobranza con IA para empresas · Total Support',
   desc='Cobrá tus cuotas impagas con IA. Para mutuales, cooperativas, tarjetas regionales, financieras y comercios. Pagás solo un porcentaje de lo que cobrás.'),
 'cobranza-con-ia.html': dict(active='ia', b2b=True, faq=FAQ_VEKTOR, faq_t='Todo lo que hay que saber de ' + AGN + '.', title=AGN + ': cobranza con IA por WhatsApp y llamadas · Total Support',
   desc=AGN + ' decide cada caso, contacta por email, WhatsApp y llamadas, y arma el plan de pago. Sin cargo fijo: de 2,5% a 10% de lo cobrado, según la mora.', servicio='Cobranza con IA'),
 'mora-extrajudicial.html': dict(active='extra', title='Cobranza extrajudicial en Argentina · Total Support',
   desc='Más de 5,5 millones de clientes gestionados por año, 160 posiciones de contact center, voicebots, agentes y canales digitales.', servicio='Cobranza extrajudicial'),
 'mora-judicial.html': dict(active='judicial', title='Cobranza judicial en todo el país · Total Support',
   desc='108.000 juicios activos y US$ 102,1 M recuperados en tribunales de todo el país, con sistema propio de seguimiento de expedientes.', servicio='Cobranza judicial'),
 'audiencias.html': dict(active='audiencias', title='Audiencias de Derecho de Consumo · Total Support',
   desc='Representación en audiencias administrativas y judiciales por reclamos de Derecho de Consumo: +3.500 audiencias y 98,75% de éxito.', servicio='Representación en audiencias de Derecho de Consumo'),
 'cobertura.html': dict(active='cobertura', title='Cobertura: 115 tribunales en 19 provincias · Total Support',
   desc='115 tribunales, más de 300 juzgados y 19 provincias: cobertura nacional en gestión extrajudicial y judicial.'),
 'nosotros.html': dict(active='nosotros', title='Quiénes somos: cobranzas desde 2001 · Total Support',
   desc='Total Support: gestión de cobranzas desde Rafaela para todo el país, con un sistema de gestión de calidad certificado ISO 9001.'),
 'contacto.html': dict(active='contacto', title='Contacto para empresas y personas · Total Support',
   desc='¿Sos empresa? Hablá con un asesor sobre tu cartera. ¿Te contactamos por una deuda? Consultala, pagala en cuotas o hablá con una persona.'),
 'autogestion.html': dict(active='autogestion', faq=FAQ_PERSONAS, title='Pagar mi deuda: verificala y pagala en cuotas · Total Support',
   desc='¿Te escribimos por una deuda? Verificala con tu DNI o CUIT, mirá con qué empresa es y cuánto es, y pagala en cuotas o hablá con una persona.', body_attrs='data-no-teaser'),
 'servicios.html': dict(active='servicios', title='Soluciones de cobranza para cada etapa · Total Support',
   desc='Cobranza con IA, mora extrajudicial, mora judicial, audiencias y atención al cliente: todo el ciclo de la mora con un solo equipo.'),
 'atencion-al-cliente.html': dict(active='atencion', title='Contact center y atención al cliente · Total Support',
   desc='Contact center de 160 posiciones para acompañar a tus clientes en la venta y la postventa, con comunicación clara y respuesta inmediata.', servicio='Contact center y atención al cliente'),
 'clientes.html': dict(active='clientes', title='Clientes: bancos, financieras y mutuales · Total Support',
   desc='Bancos, financieras, mutuales y aseguradoras que confían en Total Support para gestionar su cartera.'),
 'sumate.html': dict(active='sumate', title='Trabajá con nosotros · Total Support',
   desc='Sumate al equipo de Total Support, empresa de gestión de cobranzas con oficina en Rafaela, Santa Fe. Mirá los requisitos y mandanos tu CV por email.'),
 'empezar.html': dict(active='portal', b2b=True, title='Crear cuenta en ' + AGN + ': alta en 4 pasos · Total Support',
   desc='Creá tu cuenta, firmá el contrato online y subí tu base por Excel o API: tu cartera en gestión en 4 pasos, sin cargo fijo.', body_attrs='data-no-teaser'),
 'calculadora-de-cobranza.html': dict(active='calculadora', b2b=True, tpl='calculadora.html', faq=FAQ_CALC, title='Calculadora de cobranza por tramo de mora · Total Support',
   desc='Simulá cuánto podrías cobrar de tu cartera vencida y cuánto te costaría, según los días de mora. Gratis y sin dejar tus datos.'),
 'te-contacto-total-support.html': dict(active='verificar', faq=FAQ_CONTACTO, title='¿Te contactó Total Support? Verificá el mensaje · Total Support',
   desc='Cómo saber si el mensaje es de Total Support, cuáles son los canales oficiales y qué hacer si ya pagaste, necesitás el libre deuda o no reconocés la deuda.'),
 'guias.html': dict(active='guias', b2b=True, title='Guías de cobranza para empresas · Total Support',
   desc='Guías cortas para cobrar mejor: cuánto cuesta, extrajudicial o judicial, qué hacer a los 30, 60 y 90 días de mora y cómo usar WhatsApp.'),
 '404.html': dict(active='', title='Página no encontrada · Total Support', desc='La página que buscás no existe.'),
}
for _r in RUBROS:
    PAGES[_r['slug']] = dict(active=_r['slug'], b2b=True, tpl='rubro.html', r=_r, faq=_r['faq'], title=_r['title'], desc=_r['desc'],
                             servicio='Cobranza con IA para ' + _r['n'].lower())

for _g in GUIAS:
    PAGES[_g['slug']] = dict(active='guias', b2b=True, tpl='guia.html', g=_g, faq=_g['faq'], title=_g['title'], desc=_g['desc'])

NOMBRES = {'te-contacto-total-support.html': '¿Te contactó Total Support?', 'guias.html': 'Guías', 'cobranza-con-ia.html': 'Cobranza con IA', 'mora-extrajudicial.html': 'Mora Extrajudicial', 'mora-judicial.html': 'Mora Judicial', 'audiencias.html': 'Audiencias',
 'cobertura.html': 'Cobertura', 'nosotros.html': 'Nosotros', 'contacto.html': 'Contacto', 'autogestion.html': 'Pagar mi deuda', 'servicios.html': 'Soluciones',
 'atencion-al-cliente.html': 'Atención al cliente', 'clientes.html': 'Clientes', 'sumate.html': 'Sumate al equipo', 'empezar.html': 'Empezar', 'calculadora-de-cobranza.html': 'Calculadora'}

# ---------- formato de números para la calculadora (igual que calc.js) ----------
def miles(n): return f'{round(n):,}'.replace(',', '.')
def plata(n):
    if n >= 999950:
        m = n / 1e6
        return '$ ' + (miles(m) if m >= 1000 else f'{m:.1f}'.replace('.', ',')) + ' M'
    return '$ ' + miles(n)
def extra(casos, p):
    n = math.ceil(casos * p / 100 * IVA - 1e-9)
    return miles(n) + (' pago' if n == 1 else ' pagos')
def pct(n): return (f'{n:.1f}'.rstrip('0').rstrip('.')).replace('.', ',') + '%'

# ---------- direcciones y datos estructurados (schema.org) ----------
# Regla: acá solo va lo que se ve en la página. Nada de puntajes, reseñas ni precios inventados.
def url(name): return SITE + ('' if name == 'index.html' else name)
LINKEDIN = 'https://www.linkedin.com/company/total-support-s-a'   # la otra página parecida (total-support-s.a, con punto) no es la de Rafaela
def ld(name, ctx):
    u, org = url(name), SITE + '#organizacion'
    g = [{'@type': 'Organization', '@id': org, 'name': 'Total Support', 'url': SITE, 'logo': SITE + 'assets/img/marca/logo-total-support.png',
          'description': DEF, 'foundingDate': '2001', 'sameAs': [LINKEDIN],
          'email': 'servicios@totalsupport.com.ar', 'areaServed': {'@type': 'Country', 'name': 'Argentina'},
          'address': {'@type': 'PostalAddress', 'streetAddress': 'Cayetano Santi 1045', 'addressLocality': 'Rafaela', 'addressRegion': 'Santa Fe', 'addressCountry': 'AR'},
          'contactPoint': {'@type': 'ContactPoint', 'contactType': 'sales', 'telephone': '+54 9 11 5907-9552', 'email': 'servicios@totalsupport.com.ar', 'availableLanguage': 'es'}},
         {'@type': 'WebSite', '@id': SITE + '#sitio', 'url': SITE, 'name': 'Total Support', 'inLanguage': 'es-AR', 'publisher': {'@id': org}}]
    page = {'@type': 'WebPage', '@id': u + '#pagina', 'url': u, 'name': ctx['title'], 'description': ctx['desc'], 'inLanguage': 'es-AR', 'isPartOf': {'@id': SITE + '#sitio'}, 'about': {'@id': org}}
    if name != 'index.html':
        tr = [('Inicio', SITE)]
        if 'g' in ctx: tr.append(('Guías', url('guias.html')))
        elif ctx.get('tpl'): tr.append(('Cobranza con IA', url('cobranza-con-ia.html')))
        tr.append((ctx['r']['n'] if 'r' in ctx else ctx['g']['n'] if 'g' in ctx else NOMBRES[name], u))
        page['breadcrumb'] = {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': h} for i, (n, h) in enumerate(tr)]}
    g.append(page)
    if 'g' in ctx:
        g.append({'@type': 'Article', '@id': u + '#guia', 'headline': ctx['g']['n'], 'description': ctx['g']['desc'], 'inLanguage': 'es-AR', 'datePublished': G_FECHA, 'dateModified': G_FECHA,
                  'author': {'@id': org}, 'publisher': {'@id': org}, 'mainEntityOfPage': {'@id': u + '#pagina'}, 'image': SITE + 'assets/img/marca/og-total-support.jpg'})
    if ctx.get('servicio'):
        sv = {'@type': 'Service', '@id': u + '#servicio', 'name': (AGN + ' · ' if ctx['active'] == 'ia' or 'r' in ctx else '') + ctx['servicio'], 'serviceType': ctx['servicio'], 'description': ctx['desc'],
              'provider': {'@id': org}, 'areaServed': {'@type': 'Country', 'name': 'Argentina'}, 'url': u}
        if 'r' in ctx: sv['audience'] = {'@type': 'BusinessAudience', 'audienceType': ctx['r']['n']}
        if ctx['active'] == 'ia':
            sv['hasOfferCatalog'] = {'@type': 'OfferCatalog', 'name': 'Planes por días de mora', 'itemListElement': [
                {'@type': 'Offer', 'name': t['n'], 'description': f"{t['d']} de mora: {pct(t['pct'])} de lo cobrado, más IVA. Sin cargo fijo."} for t in TRAMOS]}
        g.append(sv)
    if name == 'cobranza-con-ia.html' and VARIANT == 'vektor':
        g.append({'@type': 'VideoObject', '@id': u + '#video', 'name': 'Vektor: más cobranza, mejor cobranza', 'inLanguage': 'es-AR', 'uploadDate': '2026-12-28T10:00:00-03:00', 'duration': 'PT3M1S',
                  'description': 'Cómo Vektor, la IA de Total Support, mejora la cantidad y la calidad de la cobranza: analiza cada caso, elige el canal y el momento, y acompaña cuota por cuota.',
                  'thumbnailUrl': SITE + 'assets/img/ia/vektor-video-portada.jpg', 'contentUrl': SITE + 'assets/video/vektor-cobranza.mp4', 'publisher': {'@id': org}})
    if ctx.get('faq'):
        g.append({'@type': 'FAQPage', '@id': u + '#preguntas', 'inLanguage': 'es-AR', 'mainEntity': [
            {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in ctx['faq']]})
    return json.dumps({'@context': 'https://schema.org', '@graph': g}, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')

_ord = lambda s: unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower()
# provincias en orden alfabético: (nombre, [(tribunal, es_proximamente)])
MAPA = {'zonas': [(z, n, sum(len(PUNTOS.get(p, [])) + len(PROXIMAMENTE.get(p, [])) for p in l)) for z, n, l in ZONAS],
        'provs': [(p, [(t[0], 0) for t in PUNTOS.get(p, [])] + [(t[0], 1) for t in PROXIMAMENTE.get(p, [])]) for p in sorted(set(PUNTOS) | set(PROXIMAMENTE), key=_ord)]}

def fechas(pub):
    """Fecha del último cambio real de cada página (para el sitemap): cambia solo si cambió su contenido, no el menú ni el footer."""
    f = ROOT / 'lastmod.json'; todo = json.loads(f.read_text()) if f.exists() else {}
    mio = todo.setdefault(VARIANT or 'agentico', {}); hoy = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).date().isoformat()
    for n in pub:
        h = (OUT / n).read_text(encoding='utf-8')
        k = hashlib.sha256((PAGES[n]['title'] + PAGES[n]['desc'] + re.search(r'<main.*</main>', h, re.S).group(0)).encode()).hexdigest()[:16]
        if mio.get(n, {}).get('h') != k: mio[n] = {'h': k, 'd': hoy}
    f.write_text(json.dumps(todo, indent=1, ensure_ascii=False))
    return {n: mio[n]['d'] for n in pub}

def extras():
    """sitemap.xml, robots.txt y llms.txt (resumen del sitio para buscadores con IA)."""
    pub = [n for n in PAGES if n != '404.html']
    fe = fechas(pub)
    (OUT / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + ''.join(f'  <url><loc>{url(n)}</loc><lastmod>{fe[n]}</lastmod></url>\n' for n in pub) + '</urlset>\n', encoding='utf-8')
    (OUT / 'robots.txt').write_text('# Buscadores y asistentes de IA: pueden leer todo el sitio\nUser-agent: *\nAllow: /\n\nSitemap: ' + SITE + 'sitemap.xml\n', encoding='utf-8')
    li = lambda n, t: f'- [{t}]({url(n)}): {PAGES[n]["desc"]}'
    L = ['# Total Support', '', '> ' + DEF + ' ' + AGN + ' es su plataforma de cobranza con IA para empresas: se paga un porcentaje de lo cobrado, sin cargo fijo.', '',
         '## Planes de ' + AGN, ''] + [f"- {t['n']} ({t['d']} de mora): {pct(t['pct'])} de lo cobrado, más IVA" for t in TRAMOS] + \
        ['- Más de 90 días de mora o grandes carteras: propuesta a medida', '', '## ' + AGN + ' para empresas', '', li('cobranza-con-ia.html', AGN)] + \
        [li(r['slug'], 'Cobranza para ' + r['n'].lower()) for r in RUBROS] + [li('calculadora-de-cobranza.html', 'Calculadora de cobranza'), li('empezar.html', 'Crear cuenta'), '',
         '## Otras soluciones', ''] + [li(n, NOMBRES[n]) for n in ('servicios.html', 'mora-extrajudicial.html', 'mora-judicial.html', 'audiencias.html', 'atencion-al-cliente.html', 'cobertura.html')] + \
        ['', '## Guías', ''] + [li(g['slug'], g['n']) for g in GUIAS] + ['', '## Personas con una deuda', '', li('te-contacto-total-support.html', '¿Te contactó Total Support?'), li('autogestion.html', 'Pagar mi deuda'), '', '## Preguntas frecuentes sobre ' + AGN, ''] + \
        [x for q, a in FAQ_VEKTOR for x in ('### ' + q, a, '')]
    (OUT / 'llms.txt').write_text('\n'.join(L), encoding='utf-8')

def mapa_datos():
    """assets/js/mapa-datos.js: puntos (tribunales.py) y base liviana de provincias (geo-argentina.json, Natural Earth, dominio público)."""
    provs = [p for p, *_ in MAPA['provs']]; zona = {p: z for z, _, l in ZONAS for p in l}; pts = []
    for src, prox in ((PUNTOS, 0), (PROXIMAMENTE, 1)):
        for p, l in src.items(): pts += [[n, la, lo, provs.index(p), zona[p], prox] for n, la, lo in l]
    d = {'provs': provs, 'puntos': pts, 'geo': json.loads((ROOT / 'geo-argentina.json').read_text(encoding='utf-8'))}
    (OUT / 'assets/js').mkdir(parents=True, exist_ok=True)
    (OUT / 'assets/js/mapa-datos.js').write_text('/* Generado por build.py desde tribunales.py: no editar a mano. */\nwindow.TS_MAPA=' + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')

def main():
    env = Environment(loader=FileSystemLoader(ROOT / 'templates'), undefined=StrictUndefined, autoescape=False,
                      trim_blocks=False, lstrip_blocks=False)
    env.filters.update(equilibrio=equilibrio, extra=extra, miles=miles, plata=plata, pct=pct)
    env.globals.update(VK=(VARIANT == 'vektor'), AG=AG, AGN=AGN, SPRITE=sprite(), CLIENTES=CLIENTES, SITE=SITE, LINKEDIN=LINKEDIN, WA_EMP=WA_EMP, WA_PER=WA_PER,
                       GUIAS=GUIAS, G_FECHA=G_FECHA, G_FECHA_T=G_FECHA_T, CASOS=CASOS, DEF=DEF, RUBROS=RUBROS, TRAMOS=TRAMOS, MAPA=MAPA, RUB_ACT=[r['slug'] for r in RUBROS] + ['calculadora'])
    for name, ctx in PAGES.items():
        t = env.get_template(ctx.get('tpl', name))
        real = name != '404.html'
        c = dict(body_attrs='', b2b=False, faq=[], **{'canonical': url(name) if real else '', 'ld': ld(name, ctx) if real else ''})
        c.update({k: v for k, v in ctx.items() if k not in ('tpl', 'servicio')})
        html = t.render(**c)
        (OUT / name).write_text(html, encoding='utf-8')
        print('ok', name, len(html))
    extras()
    mapa_datos()

if __name__ == '__main__':
    main()
