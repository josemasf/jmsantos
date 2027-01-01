---
title: "Cómo defender una mejora técnica sin hablar de tecnología"
description: "Una forma práctica de traducir las mejoras técnicas a problemas, riesgos y decisiones que puedan priorizarse con producto y negocio."
date: 2027-04-27
issue: 128
tags: [liderazgo técnico, producto, deuda técnica, comunicación, priorización]
category: Desarrollo profesional
contentType: original
image:
  src: /images/blog/como-defender-una-mejora-tecnica-sin-hablar-de-tecnologia/portada.webp
  alt: Dos personas examinan una maqueta de puente; una señala un apoyo agrietado que sostiene el paso, con una pieza de refuerzo al lado.
  width: 1536
  height: 864
---

Cuando un equipo lleva tiempo trabajando en una aplicación, empieza a identificar decisiones técnicas que dificultan incorporar funcionalidades, corregir errores o entender ciertas partes del código. Es posible que todo el equipo esté de acuerdo en la necesidad de abordar alguna de ellas y, sin embargo, cada vez que la plantea en una reunión de producto acaba relegada a otro momento.

A veces no hay capacidad para hacer ese trabajo porque existen necesidades más importantes. Otras veces, creo que el equipo técnico no ha planteado bien la necesidad. Si pedimos tiempo para reorganizar los tests, actualizar una dependencia o refactorizar un módulo, quienes conocen la aplicación pueden entender inmediatamente por qué merece la pena. Para el resto de las personas en la reunión es una propuesta difícil de comparar con las alternativas, especialmente cuando una funcionalidad sí tiene usuarios esperando.

## Explicar por qué necesitamos el cambio

Una mejora técnica normalmente parte de un problema que alguien ha detectado o de un problema que queremos evitar. La implementación resulta interesante para quienes van a realizar el trabajo, pero no es la información que necesitan en primer lugar quienes deben valorar si dedicamos tiempo a ello.

Consideremos un ejemplo ficticio: los equipos tienen dificultades para detectar si los cambios en el backend son compatibles con el frontend antes de llegar al entorno de validación. Cada vez que aparece un fallo, hay que investigar si está relacionado con la funcionalidad o con el estado del entorno compartido. El equipo de desarrollo podría proponer reorganizar sus tests de integración y mejorar la estrategia de pruebas.

Si escuchase esta propuesta desde la perspectiva de producto, me interesaría saber qué problemas estamos teniendo para entregar las funcionalidades. Una forma distinta de plantearla sería:

> Una parte del trabajo de integración se está realizando demasiado tarde y, cuando aparece un error, necesitamos invertir tiempo en averiguar dónde se ha producido. Queremos detectar antes las incompatibilidades y que el equipo pueda identificar rápidamente si un cambio está preparado para seguir avanzando.

El problema y la solución tienen que estar relacionados. Enriquecer el texto con expresiones como «mejorar la eficiencia» o «reducir la deuda técnica» no ayuda mucho si sigue sin saberse qué está sucediendo. A partir de esa descripción sí podemos presentar ejemplos concretos, proponer cuánto trabajo necesitaríamos y explicar qué alternativas existen.

## Aportar evidencia y separar lo que todavía no sabemos

Un equipo técnico puede tener motivos para sospechar que una parte del sistema requiere atención, pero sospechar que algo ocurre no equivale a haber demostrado que ese es el problema prioritario. Si proponemos reorganizar los tests porque creemos que estamos dedicando demasiado tiempo a corregir regresiones, nos resultará útil recoger algunos cambios recientes, comprobar cuáles han producido incidencias y examinar cuándo fueron detectadas.

En el ejemplo anterior sería interesante observar cuánto tiempo transcurre desde que se introduce un cambio hasta que la persona obtiene una señal útil de las pruebas, cuántos fallos requieren investigación sin corresponder a un comportamiento incorrecto y qué incompatibilidades se detectan posteriormente en la integración. También habría que comprobar si la causa está en las pruebas, en los contratos entre aplicaciones o en otra parte del proceso. Son señales a investigar, no cifras que podamos dar por supuestas.

Es bastante más honesto decir que sabemos que estamos sufriendo un problema y necesitamos investigar su causa que presentar una propuesta de refactor como si ya hubiésemos demostrado que lo resolverá. En ese caso, podemos pedir una intervención pequeña y con un objetivo definido: determinar cuáles son las causas de los fallos recurrentes y qué alternativas existen para detectarlos antes.

## Presentar alternativas, incluido el coste de seguir igual

A veces tratamos una mejora como una decisión binaria: o encontramos tiempo para hacer lo que proponemos o seguimos arrastrando el problema. Esto dificulta priorizar porque quizá producto no está cuestionando el problema, sino el tamaño de la intervención o el momento en que debe realizarse.

Conviene presentar alternativas que tengan un alcance diferente. Para la situación de las pruebas de integración, podríamos valorar estas posibilidades:

| Alternativa | Qué modificaríamos | Qué límites o riesgos asumiríamos |
| --- | --- | --- |
| Mantener la situación actual con alguna mitigación | Documentar cómo identificar fallos frecuentes y asegurar la comprobación de los flujos más críticos | El diagnóstico seguirá siendo en parte manual |
| Intervención focalizada | Mejorar las comprobaciones en los contratos más problemáticos y medir el resultado | Las demás integraciones podrían seguir teniendo el mismo problema |
| Iniciativa estructural | Revisar el proceso de verificación, su ejecución y las dependencias entre aplicaciones | Mayor inversión y necesidad de coordinar a los equipos afectados |

No siempre la tercera es la mejor propuesta. Puede que la intervención focalizada nos aporte suficiente valor para justificarla y también nos permita comprobar si el problema está donde pensábamos. Lo importante es que podamos decidir qué riesgo aceptamos y qué esperamos conseguir con el esfuerzo.

Al hablar del coste de esperar, hay que incluir también las incertidumbres. Si un defecto tiene poca frecuencia y un impacto reducido, quizá podamos convivir con él durante un tiempo. Si seguir igual compromete cada nueva funcionalidad o afecta a operaciones críticas, tendremos argumentos distintos para priorizarlo.

## No todas las mejoras necesitan justificar un retorno económico

Existe una tentación de buscar una cifra de ingresos adicionales o de ahorro para cualquier propuesta técnica. Cuando disponemos de datos suficientes, puede tener sentido, pero estamos entrando en un terreno bastante peligroso si para obtener esa cifra necesitamos dar por ciertas varias hipótesis sin contrastar.

Pensemos en otro ejemplo ficticio. Una parte relevante de nuestra aplicación depende de un componente cuyo mantenimiento ha terminado. Es posible que no tengamos ningún incidente relacionado con él en ese momento. La necesidad de actualizarlo nace del riesgo de no poder recibir correcciones en el futuro y de la dificultad que tendremos para incorporar la actualización cuando otras partes del sistema se hayan alejado todavía más de la versión compatible.

En una situación así, podemos identificar qué funcionalidades dependen de ese componente, qué exposición tiene la aplicación, qué medidas de mitigación existen y qué esfuerzo requiere recuperar una versión mantenida. Si la actualización se decide, su éxito se puede comprobar verificando esos flujos críticos y dejando un procedimiento de actualización que podamos ejecutar de nuevo. No hace falta inventar cuánto dinero perdería la organización en un incidente hipotético para justificar la necesidad de valorar la intervención.

Es posible que una mejora preventiva no tenga un beneficio visible para el usuario el día que la publiquemos. Mantener la capacidad de resolver incidencias futuras y de seguir desarrollando el producto es también responsabilidad de quien lo gestiona.

## Una ficha para preparar la conversación

No es necesario escribir un documento extenso cada vez que queramos proponer una mejora. Como punto de partida, utilizaría una ficha que quepa en una página y que nos obligue a contestar unas pocas preguntas:

| Apartado | Pregunta |
| --- | --- |
| Problema | ¿Qué dificultad queremos resolver o qué riesgo queremos reducir? |
| Evidencia | ¿Qué hemos observado y qué estamos suponiendo todavía? |
| Impacto | ¿A quién afecta, en qué actividad y con qué consecuencias? |
| Alternativas | ¿Qué podemos hacer con distintos niveles de inversión? |
| Coste de esperar | ¿Qué significaría conservar la situación actual durante otro periodo? |
| Esfuerzo e incertidumbre | ¿Qué sabemos del trabajo necesario y qué deberíamos investigar? |
| Resultado | ¿Qué señal nos permitiría comprobar que la intervención ha merecido la pena? |
| Decisión | ¿Qué necesitamos decidir ahora y cuándo revisaremos el resultado? |

En esta ficha podemos enlazar las propuestas técnicas, facilitar las evidencias del diagnóstico y explicar la implementación para quienes necesiten conocerla. La tecnología sigue siendo fundamental para tomar una buena decisión; lo que cambia es el orden en que presentamos la información y el lenguaje del que partimos.

Como responsables técnicos, deberíamos ser capaces de defender una inversión sin dar por hecho que cualquier decisión que mejore el código tiene prioridad sobre las necesidades del negocio. Y quienes gestionan el producto necesitan comprender que mantener su capacidad de evolucionar y operar es también parte del trabajo. Si conseguimos que la conversación gire en torno a problemas y resultados compartidos, habrá muchas más posibilidades de tomar buenas decisiones juntos, incluso cuando decidamos aplazar alguna de nuestras propuestas.
