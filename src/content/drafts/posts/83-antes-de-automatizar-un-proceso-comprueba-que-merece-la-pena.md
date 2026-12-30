---
title: "Antes de automatizar un proceso, comprueba que merece la pena"
description: "Cómo entender un proceso de negocio, evaluar sus excepciones y probar una solución sencilla antes de invertir en automatizarlo."
date: 2027-04-20
issue: 129
tags: [automatización, producto, procesos de negocio, discovery, ingeniería]
category: Producto
contentType: original
image:
  src: /images/blog/antes-de-automatizar-un-proceso-comprueba-que-merece-la-pena/portada.webp
  alt: Una persona prueba con una ficha excepcional un recorrido de trabajo que se bifurca, con un engranaje aún sin instalar junto al proceso.
  width: 1536
  height: 864
---

Cuando una persona explica que dedica parte de su jornada a copiar información de un sistema a otro, resulta tentador pensar inmediatamente en una integración. Si lo que cuenta es que revisa una serie de documentos y toma decisiones repetitivas, probablemente acabemos hablando de inteligencia artificial. Es muy fácil pasar de escuchar una descripción del trabajo a diseñar la solución, especialmente ahora que podemos construir un prototipo en poco tiempo.

Antes de hacerlo, me interesa distinguir qué parte del trabajo queremos evitar y qué resultado necesitamos conservar. Una cosa es ayudar a una persona a hacer mejor su trabajo y otra distinta hacer que un programa ejecute exactamente los mismos pasos que venía haciendo esa persona. El segundo planteamiento puede consolidar procedimientos cuyo origen, propósito y excepciones todavía no entendemos.

## Entender el resultado antes que el procedimiento

Imaginemos un departamento administrativo que tiene que conciliar albaranes y facturas de proveedores. Es un ejemplo ficticio, pero permite entender bien el problema. Una persona entra en distintas aplicaciones, busca documentos, comprueba importes y marca aquellos que considera correctos para que continúe el proceso.

Si nos limitamos a describir esa secuencia, es fácil llegar a una propuesta que automatice cada paso. Sin embargo, puede que las búsquedas se hagan en varias aplicaciones porque no hay una vista conjunta; que se comparen manualmente los importes porque hay diferencias de formato, o que la última revisión exista porque el departamento necesita comprobar información que no está en ningún sistema. En cada caso, la solución adecuada cambia bastante.

La primera conversación debería servir para entender qué resultado se pretende conseguir, quién utiliza ese resultado después y qué ocurre cuando no es posible obtenerlo. En este ejemplo, queremos disponer de una relación fiable entre documentos y que las diferencias se detecten antes de continuar. Llegar a ese punto no exige necesariamente reproducir todas las operaciones del procedimiento original en una aplicación.

## Acompañar a quien realiza el trabajo

Una explicación de un proceso suele describir cómo funciona cuando todo va bien. Para saber cómo funciona de verdad, prefiero ver a la persona que lo ejecuta resolver algunos casos y preguntarle por las decisiones que toma. Conviene seguir al menos un caso habitual y otros en los que aparezca alguna excepción. Es especialmente útil comprobar qué información consulta la persona cuando no puede continuar.

En nuestro ejemplo, podemos encontrarnos con varios albaranes para una sola factura, documentos que llegan en distinto orden o discrepancias que requieren llamar a un proveedor. En lugar de solicitar inmediatamente que el equipo de desarrollo programe todas esas posibilidades, podemos registrar qué casos existen, con qué frecuencia aparecen y si la decisión se toma siguiendo una regla o interpretando un contexto.

Para cada caso resulta útil recoger algunos datos:

- Qué desencadena el trabajo y qué resultado se espera.
- Qué información está disponible, dónde se encuentra y quién es responsable de ella.
- Qué operaciones consumen tiempo y cuáles requieren aplicar criterio.
- Qué excepciones aparecen, cómo se resuelven y qué consecuencias tendría una decisión equivocada.

Las personas que conocen el procedimiento también pueden ayudar a identificar pasos que ya no tienen sentido. Si descubren que se introduce la misma información en tres sitios porque una aplicación antigua lo exigía, quizá sea mejor revisar esa dependencia que invertir en una automatización que mantenga los tres pasos.

## Probar la intervención más pequeña

Suponiendo que parte de la dificultad de conciliar documentos consista en tener que buscar la información en sistemas diferentes, propongo empezar por algo que no modifique ninguno de ellos. Una vista en modo lectura podría mostrar juntos los albaranes y las facturas, sugerir coincidencias y señalar los casos que requieren atención. La persona seguiría comprobando las propuestas y realizando la conciliación.

Esta intervención nos permitiría averiguar si contamos con datos suficientes para identificar documentos relacionados y si las sugerencias son útiles. También podríamos descubrir cuándo coinciden los importes, pero los documentos no corresponden a la misma operación. Observar esos casos antes de permitir que el sistema tome decisiones es mucho más sencillo que descubrirlos después de automatizar la aprobación.

Hay varias formas de realizar esa validación:

| Incertidumbre | Intervención posible |
| --- | --- |
| No sabemos si todos los datos están disponibles | Una consulta de solo lectura y una comprobación de una muestra |
| No conocemos las reglas de decisión | Propuesta de resultado revisada por la persona responsable |
| La dificultad está en manejar excepciones | Un flujo asistido que agrupa los casos y conserva la intervención humana |
| Ya conocemos las reglas, pero no su fiabilidad | Una simulación que compara el resultado sugerido con una revisión controlada |

Ninguna de estas opciones implica necesariamente construir una aplicación completa. Una consulta, una hoja de cálculo o una exportación puntual pueden ser suficientes para contrastar una hipótesis. Si lo que queremos averiguar es si somos capaces de identificar correctamente dos documentos relacionados, introducir desde el primer día un sistema de notificaciones, permisos complejos e integración de escritura añade trabajo que no nos ayuda a responder a esa pregunta. Incluso una prueba de solo lectura debe respetar los permisos y la confidencialidad de la información.

## Decidir si compensa automatizar

Con una muestra razonable y mejor conocimiento del proceso podemos preparar una decisión de inversión. El hecho de que una actividad sea manual no implica que debamos automatizarla, igual que automatizar algo no significa necesariamente que ahorremos toda la dedicación que tenía antes. Habrá que mantener la solución, atender sus excepciones, adaptar los cambios en los sistemas de origen y supervisar su funcionamiento.

Para valorar la inversión suelo prestar atención a cuatro aspectos: frecuencia, coste, consecuencias de un error y reversibilidad. Por ejemplo, si una tarea relativamente sencilla se repite muchas veces y tiene que hacerla un perfil especializado, merece la pena investigar alternativas. Si una operación ocurre de forma excepcional y las decisiones dependen de un contexto difícil de representar, mantenerla manual puede ser una solución razonable. En actividades críticas, reducir errores o tener trazabilidad puede justificar la inversión aunque el tiempo ahorrado sea modesto.

No utilizaría estos criterios como una fórmula en la que asignar una puntuación arbitraria y dejar que el resultado decida por nosotros. Lo útil es que permiten identificar qué información nos falta:

- ¿Cuántas veces se realiza el proceso y cuánto tiempo activo requiere?
- ¿Qué proporción de las operaciones necesita resolver alguna excepción?
- ¿Cuánto cuesta corregir un resultado incorrecto o interrumpir una operación que depende de él?
- ¿Qué esfuerzo de mantenimiento introduce la solución y cómo volveríamos al procedimiento anterior si fuese necesario?

Una vez introduzcamos la mejora, deberíamos volver a medir esas mismas señales. Si con nuestra vista de conciliación se ha reducido el tiempo de búsqueda, pero la persona sigue teniendo que revisar todas las sugerencias y corregir muchas de ellas, tenemos información para decidir si merece la pena modificar la lógica, automatizar solo los casos inequívocos o conservar la herramienta como apoyo. Estas son hipótesis que habría que contrastar, no resultados del ejemplo.

## Tampoco hagamos un proyecto de investigación para cada cambio

No pretendo que cualquier automatización requiera una fase de discovery formal. Si conocemos bien una operación, se realiza con frecuencia, sus reglas están claras y podemos revertir fácilmente su resultado, probablemente baste con comprobar unas pocas condiciones antes de construirla. Distinto es el caso de sustituir un procedimiento con importantes consecuencias económicas, información incompleta o decisiones que nadie nos ha sabido explicar.

El nivel de validación debe ser proporcional a lo que podemos perder si nos equivocamos. Muchas veces una solución parcial será más útil que terminar una implementación que cubra todas las excepciones. En otras ocasiones, comprenderlas compensará porque permite eliminar trabajo repetitivo que hasta entonces parecía inseparable del proceso.

Me gustaría que, al plantear la siguiente automatización, la primera discusión no fuese qué tecnología vamos a utilizar. Prefiero que podamos responder qué problema queremos resolver, qué hemos aprendido de las personas que hacen el trabajo y qué necesitamos comprobar antes de sustituir una parte de él. Si tenemos claras esas tres cosas, decidir cómo construir la solución resulta mucho más sencillo.
