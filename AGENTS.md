# AGENTS.md

## Proyecto

Sitio institucional y tarjeta de presentación digital de Adrián Martínez, Productor Asesor de Seguros. El objetivo es presentar su actividad, ofrecer asesoramiento personalizado en toda la Argentina y facilitar el contacto desde Bowen, Mendoza.

## Datos institucionales confirmados

- Nombre y denominación profesional — Adrián Martínez — Productor Asesor de Seguros.
- Matrícula SSN N.° 100302.
- WhatsApp +54 9 2625 523009. Usar `5492625523009` en `wa.me`.
- Correo `omartinezalcaraz@yahoo.com.ar`.
- Oficina en 25 de Mayo 454, Bowen, Mendoza, Argentina.
- 40 años de trayectoria familiar en seguros y 10 años de experiencia profesional.
- Compañías aseguradoras con las que intermedia — Mercantil Andina y Rivadavia Seguros.
- Alcance nacional.
- Atención presencial de lunes a viernes de 08:00 a 13:00 y de 17:00 a 21:00, y los sábados de 08:00 a 13:00. Domingos cerrado. Se pueden enviar consultas por WhatsApp las 24 horas. Fuera del horario comercial, la respuesta puede demorar.
- Coberturas principales en orden comercial: autos y camionetas, camiones y transporte, motocicletas, accidentes personales y flotas de vehículos. Las tarjetas también incluyen hogar y familia, comercios y empresas, y agro y maquinaria.
- El catálogo desplegable de `index.html` reúne las coberturas confirmadas. Mantener las ocho tarjetas y el tratamiento destacado de las dos primeras. Las consultas específicas conservan su mensaje en el enlace HTML para funcionar sin JavaScript.
- El uso de los logos de Mercantil Andina y Rivadavia Seguros está autorizado. Integrar sus archivos oficiales cuando estén disponibles en el repositorio.
- Frase institucional «Donde vayas, allí estaremos».

## Identidad y comunicación

- Usar el nombre completo y la denominación profesional. Evitar «Seguros Martínez» como nombre comercial.
- Presentar al productor como intermediario entre el asegurado y las compañías aseguradoras autorizadas. Mantener la aclaración legal del pie de página.
- No inventar información comercial, testimonios, perfiles sociales, horarios ni plazos de respuesta. Usar únicamente canales de contacto confirmados.
- Evitar el enfoque comercial exclusivo en Añelo, Vaca Muerta o la industria petrolera. El teléfono fijo anterior está fuera de uso.
- Usar fotografías reales aprobadas cuando estén disponibles.

## Identidad visual aprobada

- Marca personal de estilo premium, elegante, minimalista e institucional.
- Paleta de marca — azul marino `#0A2B46`, dorado `#B99A57`, gris perla `#F1F5F9` y blanco `#FFFFFF`.
- Monograma AM de líneas geométricas finas. Usar los SVG aprobados para conservar la geometría y las proporciones. Evitar escudos, círculos, degradados y adornos. El favicon adapta el grosor del trazo y prescinde de la línea dorada para facilitar la lectura a tamaños pequeños.
- Usar Playfair Display en titulares e Inter en textos, navegación y botones. Elegir la variante del logo según el fondo. El marfil cálido `#F8F7F3` complementa la paleta del sitio.

### Recursos gráficos

- `assets/branding/logo-principal.svg` para fondo oscuro y `assets/branding/logo-principal-oscuro.svg` para fondo claro. Incluyen nombre, denominación y matrícula.
- `assets/branding/logo-horizontal.svg` para fondo claro y `assets/branding/logo-horizontal-blanco.svg` para fondo oscuro. Incluyen nombre y denominación.
- `assets/branding/monograma-am.svg` en azul marino y `assets/branding/monograma-am-blanco.svg` en blanco.
- `assets/branding/favicon.svg` y `assets/branding/perfil-whatsapp.svg` con fondo azul marino.
- `assets/photos/adrian-martinez.jpg` es el retrato aprobado de Adrián Martínez, integrado en Sobre mí. Mantener el JPEG original, su proporción y la ruta exacta en minúsculas.
- `assets/illustrations/coverages/` contiene los ocho WebP activos de las tarjetas y las ilustraciones anteriores, que se conservan. `assets/illustrations/clients/` aporta los cuatro WebP para las gestiones de clientes. Cada imagen conserva sus proporciones, reserva espacio y carga de forma diferida.
- `assets/illustrations/decorative/am-3d-hero.webp` es el respaldo de la escena 3D del inicio cuando WebGL o los módulos no están disponibles. `fondo-azul.webp` y `fondo-textura.webp` aportan texturas a Trayectoria y Sobre mí, respectivamente. Mantener los logos oficiales en la navegación y el pie.
- Usar luz ambiental cálida, texturas suaves, relieve y acentos dorados discretos. Respetar `prefers-reduced-motion` y mantener enlaces, contenido y respuestas del acordeón disponibles sin JavaScript.


## Desarrollo

- El sitio es estático. El contenido y los metadatos están en `index.html`, los estilos en `css/style.css` y las interacciones en `js/script.js`.
- Mantener HTML, CSS y JavaScript sin migrar a otro framework. La escena del inicio usa Three.js 0.170.0 mediante un importmap local en `vendor/three/` (MIT). El módulo `js/hero-bootstrap.js` carga `js/hero-3d.js` después del primer pintado y cuando el área de la esfera es visible. Escribir contenido en español de Argentina y guardar los archivos en UTF-8.
- Revisar `git status` y `git diff` antes de editar. Preservar los cambios ajenos compatibles y evitar operaciones destructivas de Git.
- Preservar las funciones existentes, incluidos el menú móvil, las anclas, el acordeón de preguntas frecuentes y las llamadas a la acción por WhatsApp. Mantener los destinos de WhatsApp coherentes en HTML y JavaScript.
- Servir Inter v20 (peso variable 400–600) y Playfair Display v40 (500 normal y cursiva) desde `assets/fonts/` con los avisos SIL OFL. Los números de versión identifican las revisiones de Google Fonts de los WOFF2 latinos.
- Mantener las dimensiones del Hero y el WebP visible hasta el primer render. La escena se pausa fuera del área visible y con la pestaña oculta, y libera observadores, eventos y recursos en fallos permanentes o al salir de la página.
- Limitar el render del Hero a 30 FPS en dispositivos limitados o ante un coste sostenido por cuadro. Usar el tiempo transcurrido para conservar el ritmo de las animaciones y evitar reasignar el búfer cuando sus dimensiones no cambian.
- Mantener el estado inicial del menú móvil antes del primer pintado. Sin JavaScript, conservar la navegación abierta y las preguntas frecuentes como encabezados con respuestas visibles.
- Habilitar la transición de las respuestas del acordeón desde la primera interacción para evitar animaciones de layout durante el cierre inicial.
- Revisar la sintaxis, los enlaces y los metadatos después de editar. Los commits, pushes y despliegues requieren autorización explícita.

## Producción y SEO

- URL oficial provisional en Vercel: `https://adrianmartinez.vercel.app/`. Mantener la URL canónica, Open Graph, JSON-LD, sitemap y robots.txt alineados con esa dirección hasta que se confirme el dominio propio.
- La vista previa usa el WebP institucional existente `assets/illustrations/decorative/am-3d-hero.webp`. Verificar la vista previa en las plataformas cuando se publiquen los metadatos.

## Pendientes antes del despliegue

- Configurar Brotli o gzip para HTML, CSS, SVG y JavaScript, y caché para los recursos locales versionados. Verificar esas cabeceras en el hosting definitivo.
- El WebP de respaldo del Hero mide 328 × 174 px. Para una variante de mayor densidad, buscar un original de mayor resolución o aprobar una captura de la escena antes de sustituir el recurso.


## Analítica y privacidad

- El aviso y las preferencias también funcionan en `localhost` y `127.0.0.1`, con almacenamiento separado por origen. En desarrollo local nunca se carga el tag ni se envían eventos.
- El flujo GA4 16500083192 («Adrián Martínez - Web institucional») se mide únicamente en `https://adrianmartinez.vercel.app` y después de la aceptación. El ID de medición se configura en `js/analytics.js`. Se carga gtag.js directamente. Mantener desactivadas las señales de Google y la personalización publicitaria.
- Las dos opciones de consentimiento tienen igual jerarquía. El pie permite cambiar la decisión. Al rechazar o retirar, bloquear el envío, limpiar las cookies analíticas accesibles y reiniciar el documento si el tag ya se había solicitado. Mantener los enlaces y el contenido disponibles sin el tag.
- Los 19 enlaces de WhatsApp emiten a lo sumo un evento por clic cuando el tag está listo y hay consentimiento. Usar solo las claves de la tabla de acciones, sin leer texto ni URL del enlace para construir parámetros. No activar la medición mejorada de clics salientes, búsquedas ni formularios en el flujo. Solo habilitar vistas y desplazamientos.
- No interpretar los clics como mensajes enviados, ventas o solicitudes recibidas.

| Evento | Disparador |
| --- | --- |
| `whatsapp_click` | Enlaces de consulta general en encabezado, inicio, contacto, datos de contacto, pie y botón flotante. |
| `quote_request_click` | Cotización de autos y camionetas, de motocicletas o nueva cotización en Clientes. |
| `policy_request_click` | Solicitud de póliza o cuponera en Clientes. |
| `claim_request_click` | Acceso para consultar por un siniestro en Clientes. |
| `customer_service_click` | Consulta sobre una cobertura vigente en Clientes. |
| `coverage_interest` | Apertura del catálogo, consulta por otras coberturas o clic en una tarjeta cuyo mensaje pide consulta o asesoramiento. |

- Los parámetros fijos son `button_location` (ubicación), `customer_type` (intención del CTA, no identidad del visitante) y `action_type` (acción). `coverage_type` solo se añade cuando la cobertura o el catálogo están identificados. La tabla de acciones en el módulo enumera los valores permitidos.
- Antes de publicar, el titular debe aprobar `privacidad.html` y confirmar el responsable del tratamiento, el procedimiento de atención de derechos, plazos de conservación, destinatarios o encargados, transferencias internacionales si corresponden y obligaciones registrales aplicables. Verificar en GA4 la retención efectiva y la configuración del flujo y de la propiedad.
- Tras el despliegue, probar en un perfil de navegador de prueba con Tag Assistant y GA4 DebugView. Verificar que el tag aparezca solo al aceptar, que cada acción emita un solo evento y sus parámetros permitidos, y que el rechazo o retiro impida nuevas solicitudes. Registrar los parámetros de evento como dimensiones personalizadas si se necesitan en los informes.
