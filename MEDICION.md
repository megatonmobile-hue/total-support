# Medición del sitio · Total Support

Todo el sitio ya emite eventos. Para encenderlos en producción alcanza con cargar el ID en
`assets/js/config.js` → `medicion.ga4Id` (por ejemplo `G-XXXXXXXXXX`). Mientras esté vacío
no se carga nada de Google ni se envía ningún dato.

- Ver los eventos en vivo: abrir cualquier página con `?medicion=ver`.
- Solo se mide en `totalsupport.com.ar` (y sus subdominios): las pruebas no ensucian los datos.
- Si se prefiere Tag Manager, cargar `gtmId`: los eventos salen por `dataLayer` con el mismo nombre.
- Nunca se envía lo que la persona escribe. Los correos y los números largos se reemplazan antes de enviar.
- Señales de Google y publicidad personalizada: apagadas, porque el sitio también recibe a personas con deudas.

## Datos que viajan con todos los eventos
| Dato | Qué dice |
|---|---|
| tipo_pagina | home, vektor, rubro, calculadora, alta, servicio, institucional, contacto, deudor, guia, empleo |
| rubro | mutuales, cooperativas, pymes… (solo en páginas de rubro) |
| publico | empresa, deudor o postulante |
| pantalla / alto_ventana | escritorio-1366, celular… y alto real disponible |
| asistente_ia | chatgpt, perplexity, gemini, copilot o claude, si la visita vino de ahí |

## Eventos
| Evento | Cuándo | Datos |
|---|---|---|
| **generate_lead** (clave) | El formulario se envió bien | tipo_lead, metodo |
| **sign_up** (clave) | Terminó el alta de Vektor | tramos, cobro, carga |
| **contacto_click** (clave) | WhatsApp, teléfono, email, LinkedIn, CV | canal, para, seccion |
| **deuda_consulta** (clave) | Una persona consultó su deuda | formulario |
| plan_elegido | Tocó un plan o "Empezar con…" | tramo, seccion |
| cta_click | Botón principal | boton, destino, seccion |
| alta_paso | Completó un paso del alta | paso, nombre_paso |
| ingreso_click | Quiso ingresar al portal | seccion |
| calculadora_uso | Movió la calculadora (en rangos) | tramo, casos, deuda_promedio, cobraria |
| rubro_elegido | Eligió un tipo de empresa | rubro_destino, seccion |
| menu_abrir / menu_click | Menú, header y footer | opcion, ubicacion, destino |
| enlace_click / enlace_externo / boton_click | Otros enlaces y botones | enlace o sitio, seccion |
| seccion_vista | Vio una sección al menos 1 segundo | seccion, orden |
| scroll_profundidad | 25, 50, 75 y 100% | porcentaje |
| pagina_salida | Se fue de la página | segundos, scroll_maximo, ultima_seccion |
| form_inicio / form_campo / form_error / form_envio / form_abandono / form_fallo | Recorrido del formulario (nombre del campo, nunca el contenido) | formulario, campo |
| video_start / video_progress / video_complete | Video de Vektor | video_title, video_percent |
| faq_abierta | Abrió una pregunta | pregunta, orden |
| solapa_click / carrusel_click / testimonio_abierto | Contenido interactivo | solapa, direccion, autor |
| mapa_zona / mapa_punto / mapa_zoom | Mapa de cobertura | zona, tribunal, provincia |
| chat_abrir / chat_opcion / deuda_accion | Salva y página de deudores | accion |
| visita_asistente_ia | Llegó desde un asistente de IA | asistente |
| clics_repetidos | Insistió 4 veces en el mismo lugar | seccion, elemento |
| velocidad | Carga, respuesta y saltos de la página | carga_ms, respuesta_ms, saltos |
| error_sitio / pagina_404 | Algo falló | mensaje, ruta |

`form_demostracion` aparece solo mientras el formulario no está conectado.

## Puesta en marcha en Google Analytics
1. Crear la propiedad y el flujo web, copiar el ID `G-…` y cargarlo en `config.js`.
2. En Medición mejorada, apagar "Interacciones con formularios" y "Desplazamientos": ya se miden acá con más detalle.
3. Marcar como eventos clave: `generate_lead`, `sign_up`, `contacto_click`, `deuda_consulta`.
4. Definiciones personalizadas (alcance evento): tipo_pagina, rubro, publico, pantalla, alto_ventana, asistente_ia,
   seccion, boton, destino, canal, para, tramo, formulario, campo, rubro_destino, ultima_seccion, solapa, pregunta, zona, cobraria.
   Métricas: segundos, scroll_maximo, carga_ms, respuesta_ms.
5. Retención de datos de eventos: 14 meses. Excluir las IP de la oficina como tráfico interno.
6. Cuando el portal y la app de pago tengan dominio propio, sumarlos en `otrosDominios`.
