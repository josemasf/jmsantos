---
title: "Accesibilidad como herramienta para encontrar mal diseño frontend"
description: "Cómo los problemas de semántica, foco y navegación por teclado pueden revelar defectos en los componentes y en el diseño del estado de una aplicación frontend."
date: 2027-06-15
issue: 55
tags: [accesibilidad, a11y, arquitectura frontend, Vue, testing]
category: Accesibilidad
contentType: original
image:
  src: /images/blog/accesibilidad-como-herramienta-para-encontrar-mal-diseno-frontend/portada.webp
  alt: El recorrido del foco desde el teclado se detiene en un control con una pieza interior desalineada; el siguiente queda sin conectar.
  width: 1536
  height: 864
---

Imagina que estás revisando una pantalla con un listado de pedidos y un botón para abrir los filtros. Los filtros funcionan correctamente cuando los utilizas con el ratón, puedes aplicar los criterios de búsqueda y el resultado del listado es el esperado. Ahora intenta hacer lo mismo con el teclado: el supuesto botón no recibe el foco y no tienes forma de abrir el formulario.

El ejemplo es ficticio, pero sirve para plantear una revisión interesante. ¿Qué representa ese componente que estamos utilizando para abrir los filtros? Si lo que tenemos es un contenedor al que hemos añadido un evento de clic, ¿por qué hemos tenido que recrear el comportamiento de un botón?

Cuando una persona no puede realizar una tarea debido a cómo hemos construido una interfaz, tenemos un problema de accesibilidad que debemos resolver. Además, hay ocasiones en las que ese problema nos da una pista de que algo falla en el diseño técnico de nuestra aplicación. Me parece una perspectiva especialmente útil cuando estamos revisando los componentes que utilizan distintos equipos o que aparecen repetidamente en un producto.

En otro artículo abordé [qué herramientas podemos utilizar para evaluar la accesibilidad de una aplicación](/blog/accesibilidad-web-herramientas-realidad/). Esta vez quiero centrarme en lo que podemos aprender de los problemas que encontramos y en cómo utilizar esa información para tomar mejores decisiones de diseño.

## ¿Qué representa realmente tu componente?

Volvamos al ejemplo de los filtros. Podríamos tener un componente en Vue que renderiza algo parecido a esto:

```vue
<template>
  <div class="filter-trigger" @click="openFilters">
    Filtrar
  </div>
</template>
```

Visualmente podemos conseguir que ese elemento tenga el mismo aspecto que el resto de botones de nuestra aplicación. Incluso podríamos añadirle un `tabindex="0"` y un rol para que pueda recibir el foco y sea identificado como un botón por las tecnologías de asistencia. Sin embargo, todavía tendríamos que implementar las interacciones de teclado que esperamos de un botón y asegurarnos de que no estamos introduciendo comportamientos inconsistentes.

La [guía de prácticas de WAI-ARIA](https://www.w3.org/WAI/ARIA/apg/practices/read-me-first/) explica precisamente este problema: asignar un rol a un elemento no hace que el navegador le proporcione automáticamente el comportamiento asociado. Para este ejemplo resulta mucho más sencillo utilizar el elemento HTML adecuado:

```vue
<template>
  <button
    type="button"
    class="filter-trigger"
    @click="openFilters"
  >
    Filtrar
  </button>
</template>
```

Con el [elemento nativo `button`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button) disponemos del comportamiento de activación que esperamos para una acción de este tipo. Seguiremos teniendo que proporcionar un nombre comprensible y mantener un indicador de foco visible, pero ya no necesitamos mantener nuestra propia implementación de qué significa pulsar un botón.

Esto me parece especialmente relevante en el diseño de un sistema de componentes. Si tenemos una abstracción de botón que renderiza un `div` y nos obliga a introducir propiedades y eventos para reproducir el comportamiento del HTML, merece la pena revisar la responsabilidad de esa abstracción. Incluso cabe la posibilidad de que la hayamos diseñado a partir de su apariencia en una maqueta, en lugar de partir de la acción que debe permitir al usuario.

El mismo razonamiento se puede trasladar a otros controles. Un enlace permite navegar a un destino y un botón permite ejecutar una acción. Un selector nativo puede resolver perfectamente la elección de un estado para filtrar el listado de pedidos, sin que tengamos que implementar un desplegable completo con todas sus interacciones. Habrá requisitos que justifiquen crear un control personalizado, por ejemplo, un selector con búsqueda y sugerencias, pero conviene valorar todo lo que implica esa decisión más allá de la dificultad para reproducir su aspecto visual.

## La gestión del foco nos obliga a entender el ciclo de vida de una interacción

Supongamos que en nuestra pantalla hemos solucionado el problema del botón y que el formulario de filtros se abre en un diálogo modal. Una persona que navega con el teclado llega al botón, lo activa y el diálogo aparece, pero el foco continúa sobre el elemento que lo abrió. Al intentar avanzar con Tab, acaba recorriendo elementos del listado que están detrás del diálogo.

La [guía de WAI-ARIA para diálogos modales](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) describe el comportamiento esperado en este patrón. Cuando se abre el diálogo, debe mover el foco a un elemento de su interior, permitir recorrer sus controles sin salir del modal y ofrecer la posibilidad de cerrarlo con Escape. Al cerrarse, lo habitual es devolver el foco al elemento que inició la interacción, o a otro destino lógico si aquel ya no existe o el flujo de trabajo requiere continuar en otro lugar.

Y aquí aparece una pregunta que va más allá de la accesibilidad: ¿qué componente se encarga de gestionar ese flujo?

Imagina que el botón está implementado en la cabecera del listado, el formulario en un componente de filtros y el diálogo en un componente genérico del sistema de diseño. Son tres componentes con responsabilidades diferentes, lo cual, en principio, me parece razonable. El problema aparece si cada uno conoce solamente una parte del estado y ninguno sabe qué debe ocurrir cuando abrimos el diálogo, lo cancelamos o aplicamos los filtros y desaparece el elemento que tenía el foco.

Podemos solucionarlo obteniendo referencias a elementos del DOM desde cada componente, pero quizá nos convenga hacer explícito el contrato de nuestro diálogo. El componente que proporciona el comportamiento modal debería encargarse de cuestiones como la contención del foco, el cierre y la restauración al disparador cuando sea posible; quien conoce el flujo de negocio puede indicarle un destino alternativo cuando aplicar los filtros modifica la pantalla. Podemos partir de un diálogo nativo o de un componente cuya implementación haya sido probada, sin tener que desarrollar este comportamiento desde cero.

De esta forma, evitamos que cada formulario que utilice el diálogo tenga que averiguar cómo resolver un problema que es común a todos ellos. También podemos probar el comportamiento de apertura, cancelación y cierre de forma independiente, y reservar las pruebas específicas de la pantalla para aquellas decisiones de foco que dependen del flujo de trabajo.

## Estados que existen visualmente, pero no en el modelo

Otro problema interesante aparece cuando el estado que percibe una persona viendo la interfaz no coincide con lo que comunica el componente.

Por ejemplo, dentro de nuestro formulario ficticio podríamos tener una sección de filtros avanzados que se puede desplegar. Si mantenemos por separado una variable que controla la visibilidad de la sección y otra que determina el valor de `aria-expanded`, ambas variables acabarán teniendo que actualizarse en cada lugar desde el que se pueda modificar el estado. Es fácil imaginar un caso en el que cerramos los filtros avanzados al restablecer el formulario y olvidamos actualizar uno de esos valores.

El [patrón disclosure de WAI-ARIA](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/) establece que el control debe comunicar si su contenido está expandido o contraído. En Vue, podemos representar esa parte del comportamiento de una manera bastante sencilla:

```vue
<script setup lang="ts">
import { ref } from 'vue'

const isOpen = ref(false)
</script>

<template>
  <button
    type="button"
    :aria-expanded="isOpen"
    @click="isOpen = !isOpen"
  >
    Filtros avanzados
  </button>

  <div v-show="isOpen">
    <!-- Controles adicionales del formulario -->
  </div>
</template>
```

La visibilidad y el estado que comunicamos se derivan de la misma variable. Si en un futuro añadimos una acción que restablezca el formulario y cierre esa sección, bastará con actualizar `isOpen` en lugar de intentar mantener dos representaciones independientes del mismo estado.

Este fragmento solo muestra cómo desplegar y plegar contenido, no implementa el diálogo modal. Si además cerramos la sección mediante alguna acción externa mientras uno de sus controles tiene el foco, tendremos que resolver cuál es su siguiente destino.

El caso de un componente deshabilitado es parecido. Si nuestra API admite clases para hacer que un botón parezca deshabilitado, pero no contempla un estado semántico de deshabilitación y las restricciones sobre la acción asociada, la inconsistencia visual acaba revelando una carencia del contrato del componente. El problema no se resuelve únicamente cambiando lo que anuncia un lector de pantalla: tenemos que entender qué significa que una acción esté disponible y representar esa información de manera coherente.

## Qué exigimos a los componentes cuando los diseñamos

En ocasiones, basta con cambiar el elemento HTML que renderizamos o añadir correctamente una asociación entre una etiqueta y su campo. No todos los problemas de accesibilidad requieren reorganizar la arquitectura de una aplicación. Sin embargo, cuando el mismo problema aparece repetidamente en distintos formularios, revisar la API de los componentes que compartimos puede evitar que sigamos resolviéndolo de forma individual.

Un componente de campo, por ejemplo, debería permitir que quien lo utiliza defina una etiqueta que identifique el control y, cuando sea necesario, que relacione con él su descripción y sus mensajes de error. [WAI recomienda asociar las etiquetas con los controles de formulario](https://www.w3.org/WAI/tutorials/forms/labels/) mediante los mecanismos que proporciona HTML. Si nuestro componente recibe el texto que se muestra junto al campo, pero no genera ninguna asociación entre ambos, estamos obligando a cada consumidor a resolver un detalle que el componente está precisamente en posición de conocer.

También podemos encontrarnos problemas cuyo origen está en una librería externa o en las decisiones de diseño visual. Por ejemplo, si al cambiar la distribución de los elementos con CSS el recorrido de teclado resulta incomprensible, conviene revisar cuál es la estructura lógica del contenido. El [criterio de orden del foco de WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) exige que dicho recorrido preserve el significado y la operabilidad, no que siga necesariamente cada posición de una cuadrícula visual.

Lo importante en estas situaciones es distinguir el síntoma de la causa. Revisar la accesibilidad nos puede señalar dónde mirar, pero habrá que analizar el diseño antes de decidir si necesitamos modificar una abstracción, corregir un error local, cambiar una dependencia o replantear la propia interacción.

## Incorporar esta revisión a nuestra forma de trabajar

En las revisiones de código de una interfaz, me parece útil incorporar cuatro preguntas:

- ¿Qué representa semánticamente cada control y cuál es su propósito?
- ¿Podemos completar el flujo con el teclado y sabemos en cada momento dónde está el foco?
- ¿El estado que comunicamos coincide con el estado real de la interacción?
- ¿Cada componente tiene la información y la responsabilidad necesarias para proporcionar ese comportamiento?

Estas preguntas también nos ayudan a decidir qué queremos comprobar con los tests. En el ejemplo ficticio del diálogo de filtros, podemos escribir pruebas que localicen el botón «Filtrar» por su rol y nombre, que comprueben que el diálogo se abre cuando lo activamos con el teclado y que verifiquen el destino del foco al cancelar la operación. Al probar los filtros avanzados, nos interesa comprobar que el estado expandido y la presencia visible del contenido cambian de manera coherente.

Para estas interacciones tiene sentido combinar pruebas de componentes con pruebas en un navegador real, una revisión manual con teclado y la evaluación con tecnologías de asistencia pertinentes. Las comprobaciones automatizadas nos ayudan a detectar regresiones, pero, tal como señala [WAI en su documentación sobre evaluación de accesibilidad web](https://www.w3.org/WAI/test-evaluate/), una herramienta por sí sola no determina si una web cumple los estándares de accesibilidad. Tampoco una [consulta por rol en un test de Testing Library](https://testing-library.com/docs/queries/byrole/) equivale a una comprobación con un lector de pantalla.

## Una perspectiva más para evaluar la calidad de nuestro frontend

Una aplicación puede estar bien organizada desde el punto de vista de sus módulos y seguir teniendo barreras de accesibilidad. Del mismo modo, que un control tenga un error de accesibilidad no significa necesariamente que toda la abstracción sobre la que se apoya esté mal diseñada. Este enfoque de revisión técnica tampoco sustituye una evaluación de conformidad con WCAG, cuyo alcance es mucho más amplio.

La accesibilidad tiene valor por sí misma, porque las personas tienen que poder utilizar nuestras aplicaciones independientemente de cómo interactúen con ellas. Lo que me interesa de incorporarla también al proceso de revisión técnica es que nos obliga a explicar el propósito de los componentes, quién controla su estado, qué acciones están disponibles y cómo se desarrolla una interacción completa.

Si para explicar cómo funciona un control necesitas hablar de sus clases CSS, de varios estados que deben mantenerse sincronizados y de eventos que otros componentes deben conocer para que el usuario no pierda el foco, quizá hayas encontrado algo más que un problema de accesibilidad. Es un buen momento para revisar el diseño de ese control.
