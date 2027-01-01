---
title: "Cómo hacer code review cuando los agentes escriben la mayor parte del código"
description: "Un sistema de revisión por capas, proporcional al riesgo y basado en evidencias para equipos que delegan implementación en agentes de IA."
date: 2027-05-11
issue: 130
tags: [IA, code review, agentes, testing, calidad de código, CI/CD]
category: Calidad de código
contentType: research
image:
  src: /images/blog/como-hacer-code-review-cuando-los-agentes-escriben-la-mayor-parte-del-codigo/portada.webp
  alt: Tres personas revisan una ficha de código junto con evidencias de prueba; otras fichas esperan revisión y una ficha comprobada sale con una marca verde.
  width: 1536
  height: 864
---

Si incorporamos agentes capaces de desarrollar funcionalidades a partir de tareas bien definidas, podemos encontrarnos con una situación curiosa: resulta relativamente fácil generar cambios en paralelo, pero las personas que conocemos el producto y debemos revisar esos cambios seguimos teniendo la misma disponibilidad. En lugar de tener una cola de tareas esperando para ser desarrolladas, podemos acabar con una cola de pull requests esperando a alguien que sea capaz de comprobar si resuelven correctamente lo que se les pedía.

El equipo de Claude Code publicó en octubre de 2026 un artículo interesante sobre [cómo han organizado su code review](https://claude.dev/blog/solving-code-review-at-anthropic/). Describe un sistema con verificaciones antes de abrir una pull request, revisiones con agentes, comprobaciones de seguridad, integración continua, supervisión humana según el riesgo y mecanismos de reversión. Lo que me interesa de ese ejemplo no es intentar reproducir exactamente su configuración en cualquier equipo. Cada producto tiene sus propios riesgos y una capacidad de verificación distinta. Me interesa cómo podemos aplicar esta idea de revisar por capas a un equipo de desarrollo que empieza a delegar una parte importante de sus implementaciones.

## Separar implementar un cambio de demostrar que funciona

Cuando revisión e implementación están a cargo de un único agente y comparten toda la conversación que ha dado lugar al cambio, es fácil que la revisión se limite a confirmar que se ha respetado su plan. Me parece más útil proporcionar a un revisor independiente el problema que queremos resolver, sus restricciones y el resultado de la implementación, pero evitar que adopte sin comprobar las conclusiones de quien lo ha desarrollado.

Para llevar esto al día a día de un equipo, propondría un recorrido en el que cada fase aporta algo distinto:

1. El agente implementador trabaja con unos criterios de aceptación y prepara un cambio acotado. Ejecuta las comprobaciones que correspondan y registra qué ha probado y qué no.
2. Un agente revisor con un contexto independiente examina las modificaciones, el comportamiento esperado y los escenarios relevantes que pudieran haber quedado fuera.
3. La integración continua comprueba las condiciones objetivas que el equipo ha establecido. Según el riesgo, se añaden comprobaciones específicas de seguridad, compatibilidad o integración.
4. Las personas responsables valoran el cambio y las evidencias disponibles, toman las decisiones que no corresponden a una herramienta y aplican la política de aprobación del repositorio.
5. Tras integrar el cambio, observamos su comportamiento en el despliegue y disponemos de una estrategia para corregirlo o revertirlo si fuese necesario.

No trasladaría toda la responsabilidad de la revisión a un agente al que le pedimos que encuentre errores. El trabajo de un revisor es también cuestionar los criterios de aceptación cuando falta información, comprobar que el resultado es coherente con el resto del producto y plantear riesgos que pueden requerir una decisión humana. La detección automática de defectos es una parte del sistema que podemos aprovechar para preparar esa decisión.

## Darle al revisor el contexto que necesita

Una revisión debería comenzar por el cambio que se quiere integrar. Si trabajamos localmente con una rama cuya base es `master`, por ejemplo, podríamos obtener la diferencia respecto al ancestro común de ambas ramas de la siguiente manera:

```bash
git fetch origin
git diff origin/master...HEAD
```

La notación con tres puntos de [git diff](https://git-scm.com/docs/git-diff) compara el ancestro común con el extremo de la segunda referencia. Hay que utilizar como primera referencia la rama base real de la PR; si es `main` u otra rama habrá que cambiar el comando. El revisor también debe poder consultar el contexto necesario del repositorio, porque a menudo comprenderá el impacto de una modificación al examinar las piezas que la consumen.

Pedirle simplemente que revise todo el código y comente cualquier cosa que considere mejorable es una mala forma de delimitar el trabajo. Acabaremos mezclando problemas introducidos por el cambio con deuda técnica que ya existía, sugerencias de estilo y recomendaciones sin relación con los criterios de aceptación. Un hallazgo útil debería identificar el comportamiento que puede fallar, localizar la modificación relevante, explicar su impacto y aportar evidencias. Si el revisor solo tiene una sospecha, debe distinguirla de un resultado que ha podido comprobar.

También limitaría el número de rondas entre implementador y revisor. Por ejemplo, podemos permitir dos iteraciones automáticas en las que se corrijan hallazgos contrastados y se vuelva a revisar lo modificado. Si al finalizar siguen sin ponerse de acuerdo sobre un contrato, una decisión de arquitectura o la validez de una prueba, la siguiente actuación debería ser pedir intervención humana. Repetir indefinidamente una herramienta de revisión no va a resolver una decisión que el equipo nunca llegó a tomar.

## Un REVIEW.md para explicar qué esperamos de una revisión

En muchos proyectos tiene sentido tener instrucciones para los agentes que desarrollan. Pero las instrucciones de quien implementa y las preguntas que debe hacerse una persona o un agente al revisar un cambio no son necesariamente las mismas.

Podemos utilizar distintos mecanismos para separar responsabilidades:

| Recurso | Para qué lo utilizaría |
| --- | --- |
| `AGENTS.md` | Contexto general del proyecto, flujo de trabajo y restricciones de implementación |
| `CODING_STANDARDS.md` | Convenciones de código y patrones acordados, si el repositorio necesita ese documento |
| Skills | Procedimientos que interesa ejecutar de forma consistente y reutilizar |
| `REVIEW.md` | Criterios de revisión, hallazgos que deben bloquear un cambio y evidencias que esperamos |
| Integración continua | Comprobaciones automáticas cuya ejecución no queremos dejar al criterio de quien revisa |

Esta separación es una propuesta de organización, no una convención universal que todas las herramientas reconozcan. A diciembre de 2026, la [documentación de Claude Code Review](https://support.claude.com/en/articles/14233555-set-up-code-review-for-claude-code) explica que su servicio puede utilizar automáticamente un `REVIEW.md` en la raíz y las instrucciones de `CLAUDE.md` según su ámbito. [GitHub Copilot code review](https://docs.github.com/en/copilot/how-tos/copilot-on-github/use-copilot-agents/copilot-code-review) también documenta que su servicio reconoce `REVIEW.md` si existe y que las instrucciones que utiliza proceden de la rama de origen (head) de la pull request. Para otros agentes es necesario comprobar el mecanismo que utilizan o indicar explícitamente que lean esas instrucciones antes de comenzar.

Además, no confiaría una política de seguridad exclusivamente a un archivo que pueda modificarse durante la propia pull request. Hay que revisar especialmente los cambios en las reglas de ingeniería y mantener las restricciones que deba imponer el repositorio fuera de la decisión de un agente.

Un punto de partida para nuestro propio `REVIEW.md` podría ser:

```md
# Revisión de cambios

## Alcance
- Comprueba los criterios de aceptación y las regresiones introducidas.
- Sigue los contratos y decisiones de arquitectura del proyecto.
- No conviertas deuda preexistente en un defecto del cambio actual,
  salvo que la modificación haya agravado el riesgo.

## Hallazgos que deben bloquear la integración
- Regresiones funcionales demostradas.
- Incumplimiento de autorizaciones, pérdida de datos o filtración.
- Contratos incompatibles sin estrategia acordada.
- Defectos de accesibilidad que impidan utilizar el flujo.
- Riesgos relevantes sin evidencias de verificación suficientes.

## Cómo informar
- Identifica ubicación, comportamiento afectado e impacto.
- Aporta un escenario reproducible o evidencia del problema.
- Clasifica gravedad y distingue hallazgos de incertidumbres.
- Delega el formato y las reglas mecánicas a las herramientas de CI.
```

Lo valioso de tener un documento así es que nos obliga a concretar las expectativas del equipo. No sirve de mucho indicar que queremos código mantenible si somos incapaces de expresar qué evidencias necesitamos para decidir que el cambio es suficientemente seguro.

## Ajustar la revisión al riesgo

El nivel de revisión necesario para corregir una errata de documentación no tiene por qué ser el mismo que para modificar un contrato de integración o alterar los permisos de acceso. Una política proporcional al riesgo permite dedicar más capacidad de revisión a los cambios en los que realmente la necesitamos. Eso no quiere decir que quien implementa un cambio deba poder reducir unilateralmente las comprobaciones que tiene que superar.

Esta sería una posible matriz inicial, siempre subordinada a las políticas y aprobaciones exigidas por la organización:

| Cambio | Verificaciones que pediría | Supervisión |
| --- | --- | --- |
| Documentación sin impacto funcional | Validación de enlaces y cambios de contenido | Responsable según política |
| Funcionalidad habitual | Criterios de aceptación, pruebas de comportamiento y regresiones | Revisión humana de comportamiento e impacto |
| Contrato entre servicios | Compatibilidad, consumidores afectados, despliegue y reversión | Responsables de las integraciones implicadas |
| Autorización, privacidad o migración irreversible | Pruebas y análisis específicos, protección de datos y plan de recuperación apropiado | Revisión humana especializada |

El tamaño del diff puede ayudar a identificar una PR difícil de revisar, pero no es suficiente para definir su riesgo. Una condición que cambia en una sola línea puede alterar los permisos de miles de registros. Y un archivo generado de gran tamaño puede contener un cambio cuyo comportamiento conocemos perfectamente.

La revisión automática tampoco equivale a una aprobación exigida por el repositorio. La [documentación sobre ramas protegidas de GitHub](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches) describe mecanismos para exigir revisiones y comprobaciones de estado, entre otras condiciones. Cualquier decisión de modificar esas exigencias requiere una política explícita y evidencia de que los controles alternativos son fiables.

## Un ejemplo en un proyecto Vue

Imaginemos una modificación en una aplicación Vue y TypeScript que permite exportar los pedidos de una tabla, pero solo a los usuarios que disponen de un permiso determinado. Un implementador puede terminar con un botón, una petición al backend y tests en verde. Para revisar ese resultado interesan, como mínimo, estas preguntas: ¿qué ve el usuario sin permiso?, ¿qué sucede si lo pierde entre la carga de la pantalla y la exportación?, ¿cómo se informa de un error al pedir el fichero? Y, sobre todo, ¿el backend comprueba la autorización cuando recibe una solicitud directa?

Estas preguntas permiten distribuir la verificación sin pedirle a un agente que haga todo manualmente:

- Las comprobaciones de TypeScript y las reglas de código definidas con herramientas como OXC pueden resolver parte de la revisión mecánica, siempre que estén correctamente configuradas.
- Con Vitest y Testing Library podemos plantear pruebas de comportamiento para comprobar las acciones disponibles según los permisos y el resultado de utilizarlas. MSW permite simular diferentes respuestas de la API, incluidos los errores que nos interesa representar.
- El backend debe [comprobar la autorización en cada petición](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html#validate-the-permissions-on-every-request). Ocultar un botón en el frontend no impide que alguien intente llamar al endpoint y los mocks de MSW no demuestran que un servidor real rechace esa petición.
- Una prueba integrada con Playwright puede verificar un flujo crítico contra los servicios correspondientes, utilizando usuarios de prueba con diferentes permisos. No necesitamos convertir cada variante del componente en un E2E.

El ejemplo es hipotético; no son pruebas que se hayan ejecutado sobre un repositorio concreto. Sirve para entender qué señal esperaría de cada capa y qué información debería comprobar un revisor en lugar de limitarse a contar tests o leer todas las líneas nuevas.

## Pedir evidencias en las pull requests

Si queremos que la revisión de los cambios se base en la intención y en su comportamiento, la descripción de una pull request debería contener la información que permite hacerlo. Esto puede ser más útil que solicitar al agente que nos redacte un resumen extenso de cada archivo que ha tocado.

Utilizaría una plantilla similar a esta:

```md
## Propósito y criterios de aceptación
¿Qué problema resuelve? ¿Qué comportamiento se espera?

## Decisiones e impacto
¿Qué alternativas se consideraron?
¿Qué contratos, consumidores o flujos quedan afectados?

## Evidencias
Comandos ejecutados y resultados.
Escenarios de prueba y resultado de la verificación visual, si aplica.
Comprobaciones pendientes o no realizadas.

## Riesgo e integración
Nivel de riesgo, motivo y responsables necesarios para revisar.
Dependencias de despliegue, señales a observar y estrategia de recuperación.
```

Una descripción preparada por IA no es una evidencia por el hecho de estar bien redactada. Si el agente afirma que ha ejecutado unas pruebas, necesitamos su resultado y un mecanismo de integración continua que permita repetir las comprobaciones adecuadas. Y cuando algo no se ha podido validar, quiero que conste explícitamente, en lugar de tener que averiguarlo durante la revisión.

## Cómo introducirlo en un equipo que ya tiene dificultades para revisar cambios

No empezaría configurando fusiones automáticas para la mayor parte de las pull requests. Empezaría por exigir información útil sobre las implementaciones y las pruebas; después incorporaría la revisión automática como apoyo para identificar riesgos y preparar mejor la revisión humana. Durante esa fase es interesante observar cuáles de sus hallazgos resultan relevantes y cuáles generan ruido.

Cuando detectemos repetidamente el mismo tipo de error, podremos decidir si necesitamos un test que reproduzca esa regresión, una regla de lint capaz de detectarla, una nueva comprobación de CI, una convención mejor explicada o una skill que ayude a realizar la operación correctamente. De esta forma, la experiencia obtenida en la revisión mejora el sistema en el que se desarrollarán los siguientes cambios.

Para evaluar el resultado prestaría atención al tiempo que tardan las PR en recibir revisión y al tiempo total hasta su integración, pero también al retrabajo, los hallazgos confirmados, los falsos positivos y las regresiones que se escapan de las comprobaciones. Contar cuántos comentarios ha escrito un agente puede resultar interesante para conocer su actividad, pero no para demostrar que estamos revisando mejor.

Si en un futuro queremos revisar nuestra política de aprobaciones, podremos basarnos en la confianza observada de las comprobaciones y en un criterio de riesgo acordado. Mientras nuestros tests sean lentos, frágiles o incapaces de verificar una parte importante del producto, tener más agentes revisando cambios no arregla ese problema.

El trabajo de quienes desarrollamos y revisamos sigue siendo el de entender el producto, tomar decisiones y responsabilizarnos de sus resultados. Lo que podemos cambiar es cuánto esfuerzo necesitamos dedicar a comprobaciones repetitivas y qué información tenemos disponible cuando esas decisiones llegan a nosotros. El éxito de incorporar agentes a la revisión estará en nuestra capacidad de entregar cambios con confianza, no en lo rápido que seamos capaces de acumular pull requests.
