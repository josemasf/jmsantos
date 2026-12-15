---
title: "Cuando las reglas de testing son parte del problema"
description: "Un caso real de refactorización de tests con agentes muestra cómo corregir reglas contradictorias sobre Vue Router, Pinia y MSW antes de migrar una suite."
date: 2027-03-23
tags: [testing, Vue, Vitest, MSW, IA, agentes]
category: Testing
contentType: original
issue: 117
image:
  src: /images/blog/cuando-las-reglas-de-testing-son-parte-del-problema/plantilla-de-pruebas.webp
  alt: Una plantilla azul con una muesca desplazada deja la misma marca en tres fichas de prueba.
  width: 1536
  height: 1024
---

En una refactorización de una suite de frontend asistida por agentes, lanzamos dos revisiones en paralelo sobre varios cientos de archivos. Una comprobaba las normas de testing del repositorio y la otra contrastaba los cambios con la especificación. Al revisar los hallazgos, vimos que parte del trabajo consistía en corregir la propia guía. Había decisiones sobre el router, las stores que hacen peticiones HTTP y las peticiones sin respuesta simulada que distintas pruebas interpretaban de formas incompatibles.

Con un cambio de ese tamaño, la distinción tenía consecuencias. Si cada agente recibía el encargo de corregir los archivos a partir de la guía vigente, podía aplicar la misma decisión equivocada en todos los módulos que tocara. Paramos para resolver las contradicciones y retomamos la migración con ejemplos que permitían comprobar qué quería decir cada regla.

## Tres decisiones que la guía dejaba abiertas

Los ejemplos siguientes reconstruyen las decisiones con un escenario genérico en el que una persona consulta y cancela una reserva. Ilustran cómo formular la regla y qué observar en el test.

### Reutilizar la configuración del router sin compartir su estado

Una instrucción como «mockea `useRouter` cuando el componente lo importe» deja sin resolver qué pasa si la página depende de la navegación. Podemos comprobar que se pidió `push('/reservas')` y pasar por alto que la vista de destino nunca llegó a mostrarse. El criterio que fijamos fue reutilizar la configuración de montaje del repositorio cuando la navegación forma parte del comportamiento bajo prueba.

Eso significa reutilizar el _helper_. Para cada prueba que necesita el router, el _helper_ crea una instancia con historial en memoria, navega a la ruta inicial, espera a `router.isReady()` e instala el router al montar. En el ejemplo de la reserva, la comprobación es que tras cancelar aparece el listado, o que se llega a la ruta acordada si ese es el contrato del flujo. Una prueba que no ejercita navegación puede prescindir de ese montaje. [Guía de Vue Test Utils para probar Vue Router](https://test-utils.vuejs.org/guide/advanced/vue-router)

### Ejecutar la acción real cuando la pantalla depende de la petición

«Prueba cada acción en la store y sustituye la acción en el test de pantalla» puede dejar un hueco. Una prueba puede confirmar que el botón llama a `cancelar` y otra que la store interpreta una respuesta de la API. Aun así, falta comprobar qué ve la persona cuando ambas piezas colaboran. Para los flujos con HTTP, acordamos entrar por la pantalla, ejecutar la acción real y simular la API en el límite de red.

Por ejemplo, el test pulsa «Cancelar reserva», un _handler_ de MSW devuelve un conflicto y se comprueba que la pantalla informa del problema y conserva la reserva. Si el montaje usa `createTestingPinia`, hay que tener presente que sustituye las acciones por defecto. En ese flujo podemos montar con `createPinia()` o pasar `stubActions: false` a `createTestingPinia`. Una transformación pura, como calcular si una reserva cumple una regla de cancelación, sigue siendo buena candidata para una prueba directa. [Documentación de Pinia sobre las acciones en tests](https://pinia.vuejs.org/cookbook/testing.html#customizing-behavior-of-actions) · [Testing Library en Vue](/blog/testing-library-vue-tests-refactors/)

### Detectar peticiones que no pertenecen al escenario

«Usa MSW para simular la API» no dice qué debe ocurrir si la pantalla solicita una URL sin _handler_. El problema aparece cuando se espera que esa petición se detecte y la configuración deja pasar el caso, o cuando el código captura el error y la prueba queda verde por la misma razón por la que pasaría ante cualquier otro error.

La regla corregida exige que las peticiones del escenario tengan una respuesta explícita y que las peticiones interceptadas sin _handler_ se señalen como error. En MSW 2, `server.listen({ onUnhandledRequest: 'error' })` impide que la petición sin coincidencia continúe por la vía normal. La aplicación todavía puede tratar ese error. Para verificar la regla, quitaría temporalmente el _handler_ del escenario de éxito y comprobaría que el diagnóstico señala la petición inesperada y que falla la expectativa de confirmación. Si espero un conflicto de la API, preparo una respuesta `409` explícita. Así sé qué provocó el estado que el test está comprobando. [Implementación de `onUnhandledRequest` en MSW 2](https://github.com/mswjs/msw/blob/v2.12.3/src/core/utils/request/onUnhandledRequest.ts)

## Cambiar primero la guía y después la suite

Una vez acordadas esas decisiones, las incorporamos a las instrucciones. También fijamos un único directorio `__tests__/` por módulo. Esa convención facilita encontrar las pruebas, pero revisar una carpeta y revisar un comportamiento son dos tareas distintas. Para la primera basta con comprobar la estructura. Para la segunda hacen falta una interacción, un resultado observable y un ejemplo de qué debe hacer fallar la prueba.

Después migramos por módulos con agentes y volvimos a revisar los diffs. La separación inicial seguía siendo útil. Una revisión comprobaba que se aplicara la regla acordada y la otra preguntaba si el cambio seguía protegiendo el comportamiento pedido. Un diff puede ajustarse a las convenciones y, al mismo tiempo, reemplazar una aserción precisa por otra que acepta cualquier mensaje de error. Ese detalle se ve mejor cuando alguien revisa el escenario desde la especificación.

## Qué comprobamos y qué quedó por interpretar

Durante la migración introdujimos mutaciones deliberadas para comprobar que algunas pruebas podían detectar comportamiento incorrecto. En el ejemplo de la reserva, una mutación sería cambiar el mensaje de error por una confirmación ante un `409`. Si la prueba que debía proteger ese estado sigue pasando, hay que comprobar si el cambio llegó a ejecutarse y si la aserción distingue ambos resultados. Esa pregunta enlaza con el ciclo de feedback del [TDD para agentes](/blog/tdd-agentes-feedback-loop-fiable/).

También se ejecutó la suite con orden aleatorio y una guardia de cobertura. Alterar el orden puede revelar dependencias entre pruebas que una ejecución habitual mantiene ocultas. Si aparece un fallo, registrar la semilla permite repetir ese orden. La cobertura aporta otra señal cuando se mueven o eliminan pruebas. Para validar recorridos que dependen del navegador o cruzan varias piezas desplegadas, la revisión del diff se complementa con los E2E que corresponda ejecutar. [Configuración de secuencias y semillas en Vitest](https://vitest.dev/config/sequence)

El registro de cierre recoge cerca de dos mil pruebas en verde y fallos esperados que documentaban defectos de producción conocidos. La cobertura de líneas y de ramas aumentó durante el refactor, que incluyó cambios en la guía, el montaje y las propias pruebas. El registro no permite aislar cuánto aportó cada decisión. Las verificaciones manuales y los problemas de entorno también exigieron intervención humana durante el proceso.

## Una revisión corta de `test.instructions.md` o `AGENTS.md`

- [ ] Elegir una regla, identificar qué comportamiento protege y localizar un test actual que la aplique.
- [ ] Leer juntos la instrucción, el _helper_ de montaje y el ejemplo. Si difieren, acordar cuál debe cambiar antes de delegar la corrección.
- [ ] Especificar qué queda real, dónde se simula la dependencia y qué casos merecen una excepción.
- [ ] Provocar un fallo representativo y comprobar que la aserción falla por la razón prevista.
- [ ] Versionar la regla junto con el ejemplo que la demuestra y pedir una revisión de ambos antes de extenderla a otros módulos.

La próxima vez que una auditoría señale el mismo incumplimiento en muchos archivos, empezaría por aplicar la regla a un único escenario y provocarle un fallo. Es una forma barata de descubrir si estamos ante un problema repetido en los tests o ante una decisión que la guía todavía no ha resuelto.
