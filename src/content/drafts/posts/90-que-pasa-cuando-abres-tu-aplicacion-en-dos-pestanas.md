---
title: "¿Qué pasa cuando abres tu aplicación en dos pestañas?"
description: "Cómo evitar conflictos al editar datos, coordinar el cierre de sesión y decidir qué estado compartir entre pestañas con las APIs del navegador."
date: 2027-06-08
issue: 39
tags: [frontend, navegador, concurrencia, estado, testing]
category: Frontend
contentType: research
image:
  src: /images/blog/que-pasa-cuando-abres-tu-aplicacion-en-dos-pestanas/portada.webp
  alt: Dos ventanas de la misma aplicación muestran fichas diferentes y apuntan al mismo registro de datos; una marca amarilla señala el punto donde sus cambios pueden coincidir.
  width: 1536
  height: 864
---

Imagina que estás gestionando un pedido desde una aplicación web. Abres el mismo pedido en dos pestañas, modificas la dirección de entrega en una y vuelves a la otra, que todavía tenía abierto el formulario con la dirección anterior. Quieres añadir una observación al pedido y pulsas guardar. ¿Qué dirección acabará teniendo?

Algo parecido puede ocurrir cuando tenemos abierta una aplicación en el navegador y cerramos sesión desde una de las pestañas. Si las demás siguen mostrando el nombre del usuario y permitiendo acceder a sus pantallas, ¿significa que la sesión sigue siendo válida?

Son dos situaciones diferentes, pero comparten un problema en el diseño: hemos desarrollado una aplicación pensando en que solo va a existir una instancia de ella a la vez. El usuario, sin cambiar de navegador ni de dispositivo, puede tener varias instancias activas que no necesariamente saben lo que está haciendo el resto.

Lo interesante es que no siempre queremos que las pestañas estén sincronizadas. Tener dos vistas independientes es precisamente uno de los motivos por los que abrimos una segunda pestaña.

## Qué estado merece la pena compartir

Si abro dos listados con diferentes filtros para comparar resultados, no espero que cambiar un filtro en uno lo cambie también en el otro. En cambio, si actualizo un registro y luego lo consulto desde la otra pestaña, espero que la información esté actualizada, o al menos saber que podría no estarlo.

Antes de elegir una API del navegador, distinguiría varios tipos de estado:

| Estado | Comportamiento esperado |
| --- | --- |
| Ruta actual, filtros o pestaña seleccionada dentro de una pantalla | Pueden ser independientes en cada instancia de la aplicación |
| Formulario a medio rellenar | Pertenece a la instancia que se está editando; no debería desaparecer ante una actualización externa |
| Datos obtenidos del servidor | Pueden quedar obsoletos y necesitar revisarse tras cambios producidos en otra instancia |
| Sesión del usuario | Debe representar su situación real según el sistema de autenticación |
| Operaciones pendientes de sincronización | Podrían necesitar persistencia y coordinación local entre instancias |

Un store creado con Pinia, por ejemplo, puede mantener la sesión o los datos de un pedido accesibles desde cualquier componente de la aplicación. Eso no significa que la segunda instancia, que ha creado su propio store en otra pestaña, reciba las modificaciones de la primera.

Tampoco basta con persistir todo el store en `localStorage`. Podemos compartir dónde guardamos un dato y seguir sin saber cuándo hay que volver a leerlo, qué copia tiene prioridad o si es seguro sobreescribirla.

## Dos pestañas modificando el mismo pedido

Volvamos al ejemplo del inicio. Supongamos que ambas pestañas obtienen el mismo pedido mediante una petición HTTP. La aplicación permite guardar el formulario completo de una sola vez, aunque solo hayamos modificado uno de los campos.

Si la API acepta cualquier modificación sin comprobar a partir de qué versión se ha realizado, la pestaña B podría enviar la dirección antigua junto a la observación nueva y deshacer accidentalmente la modificación de A. El problema no es exclusivo de guardar formularios completos: dos modificaciones del mismo campo utilizando peticiones parciales también pueden entrar en conflicto.

Una forma de proteger el pedido es implementar un control de concurrencia en la API. Podemos utilizar, por ejemplo, una versión del recurso representada mediante un ETag y la cabecera [`If-Match`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/If-Match).

El siguiente escenario es ficticio, y los fragmentos HTTP son ilustrativos, no el resultado de pruebas sobre una implementación existente.

```http
GET /orders/123

HTTP/1.1 200 OK
ETag: "v7"
```

Las dos pestañas reciben el pedido junto con su ETag. Cuando A modifica la dirección, envía también esa referencia.

```http
PUT /orders/123
If-Match: "v7"
Content-Type: application/json

{"address":"Dirección nueva","notes":""}
```

Si el servidor comprueba la precondición y guarda los cambios correctamente, el pedido pasa a tener otra versión, que en nuestro ejemplo será `"v8"`.

Cuando B intenta guardar la observación, todavía tiene la versión anterior.

```http
PUT /orders/123
If-Match: "v7"
Content-Type: application/json

{"address":"Dirección anterior","notes":"Entregar por la mañana"}
```

La precondición falla y la API puede devolver un `412 Precondition Failed` en lugar de aplicar una escritura basada en información obsoleta. Para ello, el servidor tiene que implementar la comparación fuerte de ETags que requiere esta cabecera y proteger efectivamente la comprobación y la escritura frente a la concurrencia. No sirve de mucho enviar `If-Match` si nadie la comprueba.

Desde el frontend tendremos que decidir cómo resolver el conflicto. Una opción es recuperar la versión actual del pedido, conservar la observación escrita por el usuario y permitirle revisar cómo quiere combinar ambas versiones. Repetir automáticamente la petición con el nuevo ETag y el cuerpo antiguo volvería a introducir el problema que acabamos de intentar resolver.

Podemos mejorar la experiencia avisando a B de que el pedido ha cambiado antes de que pulse guardar. Si está consultando el detalle, actualizamos los datos. Si está editándolos, evitamos perder el borrador y mostramos el aviso correspondiente.

La notificación entre pestañas ayuda a anticipar un conflicto; el control de concurrencia del servidor nos protege cuando la notificación no llega. Además, esta protección sigue siendo necesaria si el segundo cambio llega desde otro ordenador o lo realiza otro usuario autorizado.

## Cerrar sesión en una pestaña

Cuando una pestaña cierra sesión, sería deseable que las demás reaccionaran sin necesidad de que el usuario intente navegar por otra pantalla. Para comunicarnos entre ellas podemos utilizar la [Broadcast Channel API](https://developer.mozilla.org/en-US/docs/Web/API/Broadcast_Channel_API).

Esta API nos permite enviar mensajes entre pestañas, ventanas y otros contextos que comparten origen y partición de almacenamiento. Basta con utilizar un canal con el mismo nombre en las instancias que quieran comunicarse. No siempre es posible hacerlo solo por compartir origen; algunos contextos embebidos se encuentran en particiones diferentes.

La utilizaría como mecanismo de notificación. Cuando una pestaña confirma el cierre de sesión con el servidor, actualiza su propio estado y envía al resto un mensaje avisando de que la situación de autenticación podría haber cambiado. Las otras instancias pueden volver a comprobar su sesión.

Con el ejemplo del pedido haría algo similar: una vez confirmada una escritura, la pestaña avisa de que los datos almacenados en las demás podrían estar obsoletos.

```ts
type AppEvent =
  | { type: 'auth:changed' }
  | { type: 'orders:changed' }

function createTabChannel(onEvent: (event: AppEvent) => void) {
  const channel = typeof BroadcastChannel !== 'undefined'
    ? new BroadcastChannel('app-events')
    : null

  if (channel) {
    channel.onmessage = ({ data }) => {
      if (
        data?.type === 'auth:changed' ||
        data?.type === 'orders:changed'
      ) {
        onEvent({ type: data.type })
      }
    }
  }

  return {
    notify(event: AppEvent) {
      channel?.postMessage(event)
    },
    close() {
      channel?.close()
    },
  }
}
```

El fragmento no implementa un sistema completo de autenticación ni una política de actualización de datos. Ilustra una pequeña pieza de infraestructura que podríamos utilizar desde el punto de entrada de la aplicación, cerrando el canal al destruirla y decidiendo qué hacer ante cada mensaje fuera de esa pieza.

Un receptor de `auth:changed` vuelve a consultar su sesión, y uno de `orders:changed` revisa los datos de pedidos que le interesan. No deben volver a publicar el mismo evento por el simple hecho de recibirlo, porque acabaríamos teniendo un ciclo de notificaciones. Tampoco necesitamos poner tokens, identificadores de sesión ni datos personales en los mensajes.

Si una pestaña estaba cerrada en el momento del logout, no recibirá el mensaje anterior cuando se abra. Si el navegador no ofrece el canal, el código anterior sencillamente no puede notificar al resto. Por eso seguiría revalidando la sesión cuando se arranca la aplicación, en momentos adecuados al recuperar la actividad y al gestionar las respuestas que indican que la sesión ya no es válida.

Tal y como explica [OWASP en sus recomendaciones sobre la gestión de sesiones](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html), la invalidación de una sesión debe producirse en el servidor. El alcance concreto de ese cierre depende del sistema de autenticación que utilicemos. La mensajería entre pestañas puede mantener la interfaz al día, pero no sustituye la revocación ni la autorización de las operaciones en el servidor.

## Compartir almacenamiento no es coordinar operaciones

Además de BroadcastChannel tenemos otras herramientas que pueden servirnos. Merece la pena entender las diferencias.

[`localStorage`](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage) facilita la persistencia de datos en el navegador por origen. Cuando modificamos ese almacenamiento, el [evento `storage`](https://developer.mozilla.org/en-US/docs/Web/API/Window/storage_event) se dispara en otros documentos que comparten el área de almacenamiento, pero no en el documento que ha realizado el cambio. Es una alternativa para notificar que algo ha cambiado, siempre que el almacenamiento esté disponible, aunque tendremos que actualizar también nuestra propia instancia explícitamente.

En el caso de `sessionStorage`, las otras pestañas no reciben ese evento: su alcance es el contexto de navegación superior, lo que permite compartirlo, por ejemplo, con determinados iframes del mismo origen dentro de la propia pestaña.

Para una aplicación que guarda datos pendientes de enviar al servidor cuando se pierde la conexión, utilizaría algo como [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API). Podemos manejar datos locales persistidos y agrupar operaciones de lectura y escritura en transacciones sobre determinados almacenes de objetos. Esto ayuda a proteger esas operaciones locales, pero no sincroniza automáticamente los stores de las pestañas ni permite que una petición HTTP forme parte de la misma transacción de IndexedDB.

Supongamos que las dos pestañas detectan que hemos recuperado la conexión y quieren procesar la misma cola de operaciones pendientes. Realizar una lectura de `localStorage`, comprobar una marca y escribir que somos responsables de procesar la cola no nos garantiza que ambas pestañas no realicen esa comprobación a la vez.

Podríamos utilizar la [Web Locks API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API), disponible en contextos seguros, para que las instancias que siguen nuestra convención soliciten ejecutar la tarea a través del mismo lock.

```ts
async function syncPendingChanges() {
  if (!navigator.locks) {
    return
  }

  await navigator.locks.request(
    'sync-pending-changes',
    async () => {
      await processPendingChanges()
    },
  )
}
```

`processPendingChanges` sería una función de nuestra aplicación que lee la cola y realiza el trabajo pendiente. En este ejemplo simplificado, el lock se mantiene hasta que termina la promesa devuelta por el callback. Si la API no está disponible, esa vía no procesa la cola y habría que diseñar un mecanismo alternativo que garantice su progreso.

Aunque usemos el lock, si el servidor aplica una operación y se cierra la pestaña antes de que podamos eliminarla de IndexedDB, otra pestaña podría encontrar esa misma operación pendiente y volver a enviarla. Seguiremos necesitando un protocolo adecuado de reintentos y, cuando corresponda, operaciones idempotentes o deduplicación en el servidor.

La API no tiene autoridad sobre otros dispositivos ni sobre aplicaciones que no respetan nuestro lock. Tampoco la usaría para mantener un recurso bloqueado durante todo el tiempo que un usuario está rellenando un formulario.

En resumen, estas herramientas cubren necesidades diferentes:

| Mecanismo | Para qué lo utilizaría |
| --- | --- |
| BroadcastChannel | Avisar a otras instancias de que deben volver a comprobar algún dato |
| Evento `storage` | Reaccionar a cambios en almacenamiento compartido disponible |
| IndexedDB | Persistir información local y operar sobre ella mediante transacciones |
| Web Locks | Coordinar una tarea realizada por varias instancias locales cooperantes |
| Control de concurrencia en la API | Resolver escrituras basadas en versiones obsoletas del recurso |

No necesitamos usar todas estas APIs por el hecho de que nuestra aplicación admita varias pestañas.

## Cómo probarlo

Un test de un componente o un store aislado puede servirnos para verificar qué ocurre al recibir una notificación. Pero para validar el comportamiento entre dos instancias añadiría pruebas de integración de navegador con dos páginas reales dentro del mismo contexto de navegador.

Con el ejemplo del pedido propondría estos escenarios:

- Abrir el pedido en las dos páginas y actualizarlo desde la primera. Comprobar que la segunda termina mostrando la información actualizada cuando no está editando.
- Repetir el escenario con un formulario a medio rellenar en la segunda página. Verificar que sus modificaciones no desaparecen y puede revisar el conflicto.
- Forzar que la segunda página no reciba la notificación y siga editando a partir de la versión antigua. Comprobar que el servidor rechaza la escritura obsoleta y el frontend conserva el borrador.

Haría lo mismo con el cierre de sesión, comprobando tanto el comportamiento de la interfaz tras la revalidación como que el servidor rechaza las operaciones para las que se necesita la sesión invalidada. También abriría una tercera pestaña después del cierre para comprobar que la aplicación no depende de haber recibido un evento anterior.

Si tenemos una cola local que sincronizar, merece la pena probar la pérdida de conexión o el cierre de una página mientras hay trabajo en curso, además de la falta de soporte de las APIs que hayamos introducido. Para probar concurrencia entre clientes independientes utilizaría contextos de navegador separados, porque no deberían estar coordinados por nuestro canal ni por el lock local.

Estos casos son propuestas de pruebas para el diseño del ejemplo; no se han ejecutado contra una aplicación.

## Una segunda pestaña como parte del diseño

Me resulta útil preguntarme, cada vez que incorporamos un comportamiento compartido entre componentes de una aplicación, qué ocurriría si hubiese otra instancia de esos componentes abierta en el navegador. ¿Debería enterarse de lo que acaba de suceder? ¿Qué pasaría si no lo hiciera? ¿Y si ambas estuvieran intentando realizar el mismo cambio?

No hace falta convertir cualquier frontend en un sistema de sincronización. Lo que sí merece la pena es definir qué datos mantiene cada pestaña por su cuenta, qué operaciones deben protegerse en el servidor y cuándo puede ayudar una notificación local a mejorar la experiencia.

Al fin y al cabo, abrir una segunda pestaña es una acción que el usuario realiza sin pensar en la arquitectura de la aplicación. Deberíamos diseñar y probar el comportamiento de la aplicación teniendo eso en cuenta.
