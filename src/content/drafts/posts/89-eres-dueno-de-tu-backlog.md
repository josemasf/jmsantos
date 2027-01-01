---
title: "¿Eres dueño de tu backlog?"
description: "Cómo distinguir entre ejecutar historias y asumir la evolución de un producto: autonomía, iniciativas de mantenimiento y responsabilidad compartida."
date: 2027-06-01
issue: 84
tags: [liderazgo técnico, cultura de equipo, autonomía, producto, backlog]
category: Cultura de equipo
contentType: original
image:
  src: /images/blog/eres-dueno-de-tu-backlog/portada.webp
  alt: Tres personas observan juntas una maqueta de producto; una señala una pieza que requiere atención y otra propone una ficha de mejora sobre la mesa.
  width: 1536
  height: 864
---

¿Eres dueño de tu backlog?

Piénsalo un momento antes de seguir leyendo.

Probablemente tengas un tablero con las historias que vais a abordar en las próximas semanas. Participáis en las reuniones de refinamiento, podéis estimar el esfuerzo que supone realizarlas y tenéis cierta libertad para organizar el trabajo dentro del equipo. Todo eso está bien, pero me gustaría que pensases en quién decide qué trabajo merece la pena incorporar a ese tablero.

La diferencia entre tener un backlog y sentirse responsable de un producto se aprecia especialmente en las cosas que no tienen una petición de negocio detrás. Me refiero al trabajo que permite mantener la aplicación, evolucionarla y evitar problemas que todavía no han llegado a afectar a un usuario.

## ¿De dónde salen las iniciativas de mantenimiento?

Si tu equipo es responsable de una aplicación, ¿quién se preocupa de revisar las dependencias de las que dispone? ¿Quién detecta que alguna de ellas se acerca al fin de su soporte, que una vulnerabilidad requiere una actualización o que la capacidad de ejecutar los tests se ha ido deteriorando con el tiempo?

Estas preguntas también se aplican al funcionamiento del producto. ¿Quién presta atención a los errores que se producen en producción, entiende por qué están apareciendo y plantea una forma de reducirlos? Cuando una persona que utiliza la aplicación lleva tiempo esperando demasiado por una operación que realiza todos los días, ¿el equipo es capaz de detectar ese problema sin esperar a que alguien abra una historia?

Es posible que parte de estas iniciativas provengan de otros equipos. Puede que exista un área de seguridad que coordine la gestión de vulnerabilidades, que desde arquitectura se hayan detectado problemas comunes o que un Tech Lead haya identificado una oportunidad de mejora. Me parece perfectamente razonable; de hecho, en organizaciones con varios equipos es importante que haya mecanismos de coordinación técnica. Lo peor sería que nadie estuviera prestando atención a estas cuestiones.

Lo que me parece interesante es averiguar qué capacidad tiene el equipo para hacerlo por iniciativa propia. Si te pregunto por las últimas propuestas que habéis incorporado al backlog para mejorar aquello que mantenéis, ¿eres capaz de identificar alguna que haya nacido dentro del equipo?

## ¿Os llegan problemas o soluciones cerradas?

Otra forma de identificar el grado de autonomía es fijarnos en cómo llega el trabajo. Imaginemos dos maneras de plantear la misma necesidad:

> La suite de tests tarda demasiado y retrasa el feedback que recibe el equipo. Investigad qué está causando la lentitud y proponed una forma de reducir los tiempos sin perder confianza en las pruebas.

> Cambiad la configuración de Vitest, sustituid el setup actual y aplicad esta estructura para todos los tests.

La primera propuesta permite entender qué problema se quiere resolver y deja espacio al equipo para estudiar las causas y plantear una solución. En la segunda, en cambio, alguien ha tomado ya todas esas decisiones y lo único que se espera del equipo es que las lleve a cabo. Puede que la solución sea incluso la misma en ambos casos, pero el recorrido hasta llegar a ella es muy diferente.

Quien investiga el problema tiene la oportunidad de conocer mejor la aplicación, contrastar las hipótesis y explicar por qué ha elegido una determinada estrategia. Quien recibe sistemáticamente una lista de instrucciones tiene menos oportunidades de desarrollar ese criterio. Tampoco es extraño que, si durante mucho tiempo se espera que un equipo ejecute decisiones ajenas, termine acostumbrándose a esperar que alguien más identifique los siguientes problemas.

Hay situaciones en las que resulta conveniente acordar una solución común. Si tenemos una vulnerabilidad que afecta al conjunto de la organización, un requisito de seguridad o varios sistemas que deben interoperar, puede que las restricciones estén definidas de antemano. La diferencia está en utilizar esas restricciones cuando son necesarias, sin convertirlas en la forma habitual de asignar cualquier trabajo.

## Autonomía dentro de unos límites

Tener voz sobre el futuro de una aplicación no significa que el equipo pueda decidir unilateralmente qué funcionalidades construye ni introducir cualquier dependencia que le apetezca. Hay compromisos con usuarios, objetivos de negocio, decisiones compartidas de arquitectura y restricciones de seguridad que afectan a más personas.

Para mí, una distribución sana de estas responsabilidades sería la siguiente:

| Ámbito de decisión | Qué debería resolver |
| --- | --- |
| Producto y organización | Objetivos, necesidades y prioridades de negocio, acordadas con quienes pueden valorar el alcance y las alternativas |
| Arquitectura, plataforma y seguridad | Restricciones y decisiones transversales que permiten mantener la coherencia entre equipos |
| Equipo responsable del producto | Investigar problemas, proponer iniciativas y soluciones dentro del marco acordado, e informar de su impacto y resultado |

Estas responsabilidades se solapan y necesitan conversación. Si un equipo descubre que una funcionalidad propuesta requiere mucho más trabajo del esperado, debe poder participar en la discusión sobre las alternativas. Si una decisión técnica que parecía local introduce una dependencia que afectará a otros equipos, también debe ser capaz de reconocerlo y buscar un acuerdo.

La autonomía técnica no consiste en actuar sin tener que explicar las decisiones que tomamos. Yo la entiendo como disponer del contexto y del espacio necesario para tomar buenas decisiones, aceptando que después tendremos que responder de ellas.

## Cuando detectamos un problema pero nunca podemos abordarlo

Hay otro escenario bastante habitual: el equipo conoce muy bien la aplicación, tiene identificados sus problemas y ha propuesto mejoras en varias ocasiones, pero en la práctica todos los periodos de trabajo están reservados para desarrollar nuevas funcionalidades.

Si cada vez que aparece una iniciativa de mantenimiento se nos pide retrasarla hasta otro momento, corremos el riesgo de acabar en una situación en la que solo podemos reaccionar ante los problemas que ya están afectando al negocio. Exigirnos entonces que asumamos la evolución del producto resulta un tanto incoherente. Podemos responsabilizarnos de comunicar las dificultades que estamos encontrando, pero no podemos comprometernos a mantener aquello sobre lo que nunca se nos permite actuar.

El equipo también tiene trabajo por hacer en esa conversación. Pedir tiempo para «reducir la deuda técnica» no proporciona necesariamente información suficiente para priorizar frente a otras necesidades. Conviene explicar qué problemas observamos, qué consecuencias puede tener seguir trabajando de la misma manera y qué intervención proponemos. A veces bastará con investigar una parte del sistema; otras veces necesitaremos acordar una inversión mayor. Una petición de mejora técnica debería poder valorarse con un criterio de producto.

## Sentirse responsable también exige implicarse

Hasta aquí podría parecer que toda la responsabilidad de conseguir autonomía recae en quienes organizan los equipos. Sin embargo, facilitar un buen espacio de decisión no garantiza que las personas que trabajan en él decidan utilizarlo.

Un equipo que quiere ser dueño de lo que mantiene debe participar en algo más que en la estimación y el reparto de historias. Si durante una planificación su objetivo es únicamente que todos tengan tareas suficientes, quizá estemos perdiendo de vista el resultado que queremos entregar. Si en un refinamiento falta contexto, conviene ser capaz de cuestionar una historia, identificar a las personas que necesitamos incorporar a la conversación y explicar las dudas antes de comprometerse con una implementación.

También deberíamos distinguir entre exponer un problema en una retrospectiva y hacer algo para resolverlo. Si acordamos que el tiempo de respuesta de nuestras pruebas dificulta el trabajo diario, podemos proponer una investigación, definir qué resultado esperamos obtener y reservar capacidad para llevarla a cabo. Esa iniciativa es una parte del trabajo del equipo, aunque no sea una funcionalidad visible en la siguiente entrega.

Ahí es donde creo que un Tech Lead puede aportar mucho valor: proporcionando contexto, ayudando a las personas a adquirir criterio y facilitando que sean capaces de identificar y resolver problemas sin depender permanentemente de él. Si para cada decisión necesitamos que el Tech Lead diga dónde está el problema, qué hay que hacer y cómo debemos hacerlo, posiblemente tengamos un cuello de botella que dificulta ese aprendizaje.

## Volvamos a la pregunta inicial

Antes de responder de nuevo, me gustaría dejarte cuatro preguntas para que puedas evaluar la situación de tu propio equipo:

- **Detección.** ¿Qué problemas habéis descubierto vosotros mismos en el producto que mantenéis y cómo os disteis cuenta?
- **Propuesta.** ¿Qué iniciativas de mantenimiento o de mejora han surgido de esas observaciones? ¿Podéis conseguir que formen parte del trabajo planificado?
- **Decisión.** Cuando aparece un problema, ¿participáis en elegir cómo solucionarlo o habitualmente recibís las decisiones tomadas?
- **Responsabilidad.** Después de desplegar una funcionalidad o una mejora, ¿seguís prestando atención a su comportamiento para comprobar si habéis conseguido lo que os proponíais?

No creo que tengamos que responder afirmativamente a todo para considerar que estamos en un equipo sano. Habrá decisiones que excedan su responsabilidad y momentos en los que las prioridades estén condicionadas por la organización. Pero estas preguntas pueden ayudar a entender qué estamos delegando en nuestros equipos y qué esperamos que las personas hagan con esa autonomía.

¿Eres dueño de tu backlog?

Quizá la respuesta no dependa tanto de quién mueve una tarjeta a *En progreso* como de si tienes voz sobre el futuro del producto que mantienes.
