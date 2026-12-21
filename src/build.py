#!/usr/bin/env python3
"""Compila las plantillas Jinja a HTML estático en ../site/ (sin dependencias en runtime)."""
import sys, pathlib
from jinja2 import Environment, FileSystemLoader, StrictUndefined
from icons import sprite

ROOT = pathlib.Path(__file__).parent
import os
VARIANT = os.environ.get('VARIANT', '')
OUT = ROOT.parent / ('site-' + VARIANT if VARIANT else 'site')
AGN = 'Vektor' if VARIANT == 'vektor' else 'Agentico'          # "Agentico" o "Agéntico": se cambia acá y se recompila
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
 'index.html': dict(active='home', title='Total Support · Cobranza end-to-end y Cobranza con IA',
   desc='Gestión de cobranzas de punta a punta: Cobranza con IA, mora extrajudicial, mora judicial y audiencias, en todo el país.'),
 'cobranza-con-ia.html': dict(active='ia', title='Cobranza con IA · ' + AGN + ' · Total Support',
   desc='Agentes de IA que deciden cada caso, contactan por email, WhatsApp y llamadas, y cobran sin intervención: 5,4× más pagos por mensaje y 10× más saldo regularizado.'),
 'mora-extrajudicial.html': dict(active='extra', title='Mora Extrajudicial · Total Support',
   desc='Más de 5,5 millones de clientes gestionados por año, 160 posiciones de contact center, voicebots, agentes y canales digitales.'),
 'mora-judicial.html': dict(active='judicial', title='Mora Judicial · Total Support',
   desc='108.000 juicios activos y US$ 102,1 M recuperados en tribunales de todo el país, con sistema propio de seguimiento de expedientes.'),
 'audiencias.html': dict(active='audiencias', title='Audiencias · Total Support',
   desc='Representación en audiencias administrativas y judiciales por reclamos de Derecho de Consumo: +3.500 audiencias y 98,75% de éxito.'),
 'cobertura.html': dict(active='cobertura', title='Cobertura · Total Support',
   desc='115 tribunales, más de 300 juzgados y 19 provincias: cobertura nacional en gestión extrajudicial y judicial.'),
 'nosotros.html': dict(active='nosotros', title='Nosotros · Total Support',
   desc='Total Support: gestión de cobranzas desde Rafaela para todo el país, con un sistema de gestión de calidad certificado ISO 9001.'),
 'contacto.html': dict(active='contacto', title='Contacto · Total Support',
   desc='Hablemos de tu cartera. servicios@totalsupport.com.ar'),
 'autogestion.html': dict(active='autogestion', title='Autogestión · Mirá tu saldo y pagalo en cuotas · Total Support',
   desc='Consultá tu saldo pendiente con tu DNI o CUIT y pagalo en cuotas, o hablá con una persona.', body_attrs='data-no-teaser'),
 'servicios.html': dict(active='servicios', title='Soluciones · Total Support',
   desc='Cobranza con IA, mora extrajudicial, mora judicial, audiencias y atención al cliente: todo el ciclo de la mora con un solo equipo.'),
 'atencion-al-cliente.html': dict(active='atencion', title='Atención al cliente · Contact Center · Total Support',
   desc='Contact center de 160 posiciones para acompañar a tus clientes en la venta y la postventa, con comunicación clara y respuesta inmediata.'),
 'clientes.html': dict(active='clientes', title='Clientes · Total Support',
   desc='Bancos, financieras, mutuales y aseguradoras que confían en Total Support para gestionar su cartera.'),
 'sumate.html': dict(active='sumate', title='Sumate a nuestro equipo · Total Support',
   desc='Trabajá en Total Support. Requisitos y cómo enviar tu CV.'),
 'empezar.html': dict(active='portal', title='Empezar · ' + AGN + ' · Portal de empresas · Total Support',
   desc='Creá tu cuenta, firmá el contrato online y subí tu base por Excel o API: tu cartera en gestión en 4 pasos, sin cargo fijo.', body_attrs='data-no-teaser'),
 '404.html': dict(active='', title='Página no encontrada · Total Support', desc='La página que buscás no existe.'),
}

def main():
    env = Environment(loader=FileSystemLoader(ROOT / 'templates'), undefined=StrictUndefined, autoescape=False,
                      trim_blocks=False, lstrip_blocks=False)
    env.globals.update(VK=(VARIANT == 'vektor'), AG=AG, AGN=AGN, SPRITE=sprite(), CLIENTES=CLIENTES)
    for name, ctx in PAGES.items():
        t = env.get_template(name)
        html = t.render(body_attrs=ctx.get('body_attrs', ''), **{k: v for k, v in ctx.items() if k != 'body_attrs'})
        (OUT / name).write_text(html, encoding='utf-8')
        print('ok', name, len(html))

if __name__ == '__main__':
    main()
