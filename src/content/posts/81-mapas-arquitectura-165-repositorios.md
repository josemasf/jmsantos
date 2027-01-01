---
title: "Cómo documentamos la arquitectura de 165 repositorios a partir del código"
description: "Cómo documentamos 165 repositorios con Copilot y Claude, construimos mapas de arquitectura y planteamos cómo mantenerlos al día desde las pull requests."
date: 2026-12-22
updatedDate: 2026-12-22
issue: 134
contentType: original
tags: [arquitectura, documentación, GitHub Copilot, Claude, IA]
category: Arquitectura
image:
  src: /images/blog/mapas-arquitectura-165-repositorios/mapas-arquitectura-lapiz.webp
  alt: Cinco grupos de módulos dibujados a lápiz azul y conectados mediante flechas. Una línea discontinua termina en un círculo abierto.
  width: 1200
  height: 600
---

Si mañana decido quitar un campo de la respuesta de una API, ¿a quién tengo que avisar? Desde frontend puedo decirte en qué pantalla lo uso, qué hago con él y hasta qué test va a fallar en cuanto lo quites. Lo que me cuesta bastante más es decirte qué otras aplicaciones están consumiendo ese endpoint. Y si me haces la pregunta al revés, desde el repositorio de la API, resulta que tengo delante el código que devuelve el campo y me falta precisamente el de quien lo lee.

En dos días hemos trabajado en documentar la arquitectura de **165 repositorios de cinco equipos de producto**. Es el alcance del trabajo, no el número de documentos que ya han revisado y aprobado sus equipos. Cuando juntamos los documentos encontramos referencias a dos APIs de un mismo equipo desde los otros cuatro. Eso todavía no me dice si alguno lee el campo que quiero quitar, pero ya sé en qué proyectos buscar y con quién hablar antes de darte una estimación.

## Lo que le pedimos a Copilot en cada repositorio

Teníamos tres documentos de arquitectura que nos servían de referencia y unos cuantos README que se habían quedado antiguos. Con ese punto de partida, le encargamos a Claude que nos ayudara a coordinar las issues en GitHub. Abrimos una por repositorio y asignamos cada una a una sesión del agente de Copilot para que preparase una pull request. En uno de los equipos hicimos parte del trabajo en local y lo subimos también para revisión.

Dedicamos bastante atención a la plantilla de la issue. De hecho, en una de ellas bastó con que se nos quedara el título antiguo para que Copilot añadiese un fichero que ya no le estábamos pidiendo. Si vas a repartir el mismo encargo entre decenas de repositorios, te recomiendo probarlo primero en una API, una web y una librería. Es bastante más llevadero corregir tres pull requests que cuarenta y ocho.

Esta es una versión reducida de la plantilla, con algunas indicaciones adicionales que incluiría ahora si tuviera que repetir el trabajo. Puedes adaptarla a tu proyecto.

> Documenta la arquitectura a partir del código. Si ya existe un documento de arquitectura, actualízalo donde esté. Si falta, crea `docs/ARCHITECTURE.md`. Indica la fecha, la rama y el commit analizado.
>
> Empieza por el arranque de la aplicación. Explica qué hace, dibuja un diagrama de contexto e identifica los proyectos y sus dependencias. Revisa los controladores, la autorización, el acceso a datos y las tareas programadas.
>
> Localiza los clientes HTTP y separa los eventos que publica de los que consume. Para cada dependencia indica el origen, el destino, el tipo de relación y la evidencia en el código (ruta del archivo y símbolo o configuración relevante), vinculada al commit analizado. Distingue las relaciones respaldadas por el código de las pendientes de confirmar. Comprueba la configuración y las pipelines de despliegue.
>
> Revisa `README.md` y `AGENTS.md` para detectar contradicciones. Limita la pull request a cambios de documentación y no incluyas secretos ni valores de configuración sensibles.

El documento se queda en el repositorio para que el equipo pueda revisarlo en la misma PR que cambia el código y para que [el siguiente agente que trabaje ahí tenga contexto](/blog/repositorio-contexto-agente/). Si para entender el producto hay que abrir 48 documentos, hemos hecho un trabajo estupendo de documentación y seguimos teniendo un problema. Ahí es donde entra el mapa del equipo.

## La flecha que preferimos dejar sin dibujar

Encontramos eventos publicados cuyo consumidor no conseguimos identificar en el código revisado. Hay una diferencia bastante importante entre decir «no hemos encontrado quién consume este evento» y decir «este evento no lo consume nadie». Sobre todo si quien lee el documento está valorando eliminarlo.

Para montar los mapas, Claude leyó los documentos de las pull requests terminadas y, cuando ya se habían fusionado, los de la rama principal. Solo dibujamos las relaciones que podíamos respaldar con esos documentos. A la hora de escribir esto aún quedan pull requests pendientes de revisión por sus equipos, así que **el mapa incluye información que todavía puede corregirse**. Una pull request generada no equivale a una revisión del equipo ni a documentación ya fusionada en la rama principal.

También conviene distinguir lo que vemos en el código de lo que sucede en producción. Encontrar un cliente HTTP o una suscripción a un evento nos da una pista de la dependencia, pero no demuestra que esa integración se esté ejecutando. Las trazas o métricas de los sistemas, cuando estén disponibles, pueden ayudar a contrastar el mapa y a detectar relaciones que el análisis estático no haya encontrado.

## Cuándo me resulta más útil una tabla que un diagrama

Uno de los equipos tenía 48 repositorios. En su pizarra de Confluence agrupamos las piezas por capas, con flechas grises para las llamadas HTTP y verdes para los eventos. Para explicarle a alguien que acaba de llegar cómo está organizado el producto me quedo con la pizarra. Para averiguar quién llama a una API concreta, a la tercera flecha que se cruza con otra ya estoy buscando la tabla de relaciones.

Cada equipo tiene además una ficha por repositorio en una tabla, con su función y el enlace a la pull request. Conservamos las relaciones en Mermaid para poder reutilizarlas en Markdown. En la vista general agrupamos por dominios y dejamos a la vista las dependencias entre equipos. Quien necesite bajar al detalle tiene las cinco pizarras incrustadas.

Para que el mapa sea reutilizable, propondría una tabla como esta. Es un ejemplo ficticio: las flechas de una llamada HTTP indican quién llama a quién y las de un evento van del publicador al consumidor.

| Origen | Destino | Relación | Evidencia en el commit analizado | Estado de revisión |
| --- | --- | --- | --- | --- |
| Web A | API B | Llamada HTTP | `src/clients/api-b.ts` | Revisada |
| Servicio B | Servicio C | Evento | `src/events/publisher.ts` y `src/events/subscriber.ts` | Pendiente |
| Servicio C | Por identificar | Evento publicado | `src/events/publisher.ts` | Consumidor no identificado |

Al verlo todo junto descubrimos también que cada equipo tenía su propio procesador de _outbox_. Este patrón permite registrar un evento pendiente de publicación en la misma transacción que el cambio de negocio y enviarlo después. Antes de plantearme compartir código, me gustaría comparar cómo resuelve cada implementación los reintentos, los posibles duplicados y los fallos al publicar un evento. Ahora sé dónde están las cinco implementaciones.

## La siguiente pull request

Queda pendiente incorporar a `AGENTS.md` la indicación de actualizar el documento cuando cambie un endpoint, un evento o una integración, y refrescar los mapas afectados. Si una aplicación incorpora un cliente de una API de otro equipo, por ejemplo, su PR debería indicar la nueva relación, aportar la referencia en el código y actualizar el mapa que corresponda. Me interesa especialmente el caso en el que un sexto equipo empieza a consumir una de aquellas dos APIs. Ese día puede que en el repositorio de la API no cambie ni una línea. **La pull request en la que hay que detectar la nueva dependencia es la del consumidor.**
