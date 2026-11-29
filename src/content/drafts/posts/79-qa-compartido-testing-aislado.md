---
title: "Un entorno de QA compartido no es un entorno de testing aislado"
description: "Cómo evitar que los E2E compitan por los mismos datos: cuentas, particiones por ejecución, limpieza y una estrategia de CI con límites explícitos."
date: 2027-03-16
issue: 127
tags: [testing, Playwright, E2E, CI/CD, infraestructura]
category: Testing
contentType: research
image:
  src: /images/blog/qa-compartido-testing-aislado/datos-prueba-separados.webp
  alt: Una bandeja con compartimentos separados mantiene aisladas dos fichas de prueba y deja una tercera fuera.
  width: 1536
  height: 864
---

Una prueba pasa cuando se ejecuta sola y falla al coincidir con otra pipeline. El reintento termina en verde, así que el equipo la clasifica como inestable. Sin embargo, todavía falta distinguir un problema del producto, una espera incorrecta y una interferencia entre ejecuciones.

Un entorno de QA compartido permite explorar una versión integrada del sistema. Por sí solo, no garantiza que cada prueba encuentre los datos y estados que necesita. Personas, procesos programados y otros jobs pueden modificar ese entorno mientras la suite lo utiliza. Para confiar en los E2E, necesitamos definir qué recursos pertenecen a cada ejecución y qué partes siguen compartidas.

## Dos pruebas correctas pueden interferirse

Consideremos un caso ficticio. La prueba A abre un pedido y espera encontrarlo en borrador. La prueba B utiliza el mismo pedido para comprobar su confirmación. Si B cambia el estado antes de la comprobación de A, esta falla aunque ambas secuencias funcionen por separado.

Podemos representar esa colisión con un ejemplo ejecutable en Node.js:

```js
const assert = require("node:assert/strict");

const shared = new Map();
shared.set("pedido-1", "borrador"); // Preparación de A.
shared.set("pedido-1", "confirmado"); // Acción de B.
assert.notEqual(shared.get("pedido-1"), "borrador");

const isolated = new Map();
isolated.set("A:pedido-1", "borrador");
isolated.set("B:pedido-1", "confirmado");
assert.equal(isolated.get("A:pedido-1"), "borrador");
assert.equal(isolated.get("B:pedido-1"), "confirmado");
```

La primera comprobación demuestra que B sobrescribe el estado que A esperaba. Las siguientes muestran que dos claves distintas conservan estados independientes. Los comentarios representan un orden de operaciones elegido para hacer visible el problema.

Esto es una simulación en memoria. No ejecuta Playwright, no demuestra un defecto del producto ni valida el aislamiento de una infraestructura real. Sirve para identificar la propiedad que necesitamos: una ejecución no debería modificar los recursos que otra utiliza como propios.

## Un navegador limpio no limpia la base de datos

Las [buenas prácticas de Playwright](https://playwright.dev/docs/best-practices) recomiendan pruebas independientes y aislamiento de cookies, almacenamiento y datos. Reiniciar el contexto del navegador ayuda a evitar que una prueba herede la sesión o las preferencias de otra. La independencia también requiere preparar el estado que cada caso necesita sin depender de una ejecución anterior.

Ese contexto no crea una base de datos exclusiva. Dos navegadores con cookies distintas pueden iniciar sesión con la misma cuenta, acceder al mismo tenant y editar el mismo pedido. La frontera del navegador y la frontera de los datos son diferentes.

La [documentación de autenticación de Playwright](https://playwright.dev/docs/auth) distingue las pruebas que pueden compartir cuenta de las que modifican estado del servidor. Para estas últimas propone cuentas distintas por worker paralelo y advierte sobre la unicidad cuando varias personas o ejecuciones comparten el entorno. También recomienda mantener fuera del repositorio los archivos de autenticación, que pueden contener información sensible.

Una cuenta por worker puede ser suficiente para ciertos flujos, pero dos tests consecutivos del mismo worker todavía podrían heredarse cambios. Cada caso debe restaurar su estado inicial o recibir recursos propios. Elegir la unidad de aislamiento exige mirar qué modifica la prueba.

## Diseña la identidad de una ejecución

Un identificador de ejecución debe distinguir jobs, repositorios y reintentos que puedan coincidir en el mismo entorno. Un número de worker aislado no basta: diferentes jobs pueden tener su propio worker `0`. Tampoco basta un nombre fijo como `usuario-e2e`.

Una estructura posible combina origen, identificador de ejecución de CI, intento del job, worker y caso. No todos los recursos necesitan toda esa jerarquía, pero debe existir una forma inequívoca de atribuirlos. Si un reintento reutiliza recursos, tiene que restablecerlos de manera segura; si crea otros, necesita una identidad diferente.

El seeding debería producir un escenario conocido dentro de esa partición: cuenta, permisos, tenant y entidades necesarias. Puede utilizar valores deterministas sin recurrir a entidades globales compartidas. Conocer exactamente qué pedido crea un test facilita reproducir el fallo y localizar sus registros.

Las restricciones globales también cuentan. Un correo único, una cuota por organización o un nombre reservado pueden provocar colisiones aunque los pedidos tengan identificadores diferentes. Hay que seguir las relaciones del dominio hasta encontrar la frontera real del recurso.

## El aislamiento tiene distintos costes

Crear un entorno completo por ejecución ofrece una frontera más amplia, pero exige aprovisionamiento y mantenimiento. Separar datos dentro de una instalación existente puede ser más económico, siempre que el sistema respete esa separación.

| Estrategia                     | Qué aporta                                        | Costes y límites                                           |
| ------------------------------ | ------------------------------------------------- | ---------------------------------------------------------- |
| Entorno persistente compartido | Preparación inicial sencilla y acceso común       | Interferencias entre personas, jobs y datos acumulados     |
| Partición lógica por ejecución | Cuentas, tenants y entidades separados            | Requiere propagar la identidad y vigilar recursos globales |
| Entorno efímero                | Aplicación y servicios propios durante un periodo | Tiempo de arranque, coste y fidelidad de la configuración  |

Incluso un entorno efímero puede compartir un servicio externo, un índice o una cola. Conviene inventariar base de datos, cachés, almacenamiento, buscador y procesos programados. La etiqueta «efímero» no demuestra que todos esos recursos sean exclusivos.

Cuando una dependencia sigue compartida, debemos decidir cómo contener su interferencia: particionarla, limitar la concurrencia o trasladar determinadas comprobaciones a otra fase. Esa decisión debe quedar visible en las expectativas de la suite.

## Limpia solo lo que puedes atribuir

La limpieza necesita conocer qué creó cada ejecución. Borrar todos los pedidos o reiniciar la base de datos de QA puede destruir el trabajo de otras personas y convertir el cierre de un job en el origen del siguiente fallo.

Una alternativa es etiquetar recursos con su propietario y eliminar únicamente esos identificadores. Además, conviene disponer de una caducidad y un proceso recuperable para ejecuciones interrumpidas. La limpieza debe poder repetirse aunque parte de los recursos ya no exista.

La caducidad tampoco debe borrar un escenario todavía activo. Su margen y las señales de actividad deben encajar con la duración de las ejecuciones. Los residuos son un problema operativo; resolverlos requiere conservar la atribución, no ampliar indiscriminadamente el alcance del borrado.

## Reparte las comprobaciones en CI

Reducir concurrencia puede ayudar a obtener una referencia estable. La [guía de CI de Playwright](https://playwright.dev/docs/ci) recomienda empezar con un worker para favorecer estabilidad y reproducibilidad. Esa configuración limita el paralelismo dentro de ese proceso, pero no impide que otra pipeline o una persona utilice los mismos datos.

En una pull request podemos ejecutar comprobaciones rápidas y, cuando aporte valor, un conjunto de flujos con datos propios. Una fase de integración puede cubrir interacciones que requieren más servicios. Tras el despliegue, un smoke acotado puede verificar disponibilidad y un recorrido esencial.

La distribución depende del riesgo y del coste. No todas las modificaciones necesitan la misma suite E2E, y un smoke breve tiene una cobertura limitada. Las comprobaciones con servicios externos reales también deben tener alcance, datos y condiciones definidos.

## Empieza por un flujo que pueda competir

Para evaluar el diseño, escogería un flujo que hoy modifique estado compartido. Prepararía dos ejecuciones concurrentes con identidades distintas y comprobaría tanto sus resultados como los recursos afectados. Después revisaría qué ocurre al interrumpir una ejecución, reintentar y limpiar.

Mediría los fallos del primer intento por separado de los reintentos, el tiempo de diagnóstico, la duración de la suite y el arranque del entorno. Un resultado verde después de repetir no debería ocultar la primera señal.

El objetivo es saber qué condiciones necesita cada prueba y poder reproducirlas. Cuando esas condiciones tienen propietario y límites claros, un fallo aporta información más útil para decidir dónde investigar.
