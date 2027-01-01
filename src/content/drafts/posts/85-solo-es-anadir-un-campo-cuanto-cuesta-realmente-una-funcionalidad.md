---
title: "«Solo es añadir un campo»: cuánto cuesta realmente una funcionalidad"
description: "Cómo valorar cambios de producto aparentemente pequeños siguiendo el dato hasta su origen, evaluando su uso y ajustando la investigación al riesgo."
date: 2027-05-04
issue: 126
tags: [producto, coste de cambio, arquitectura, contratos API, discovery]
category: Producto
contentType: original
image:
  src: /images/blog/solo-es-anadir-un-campo-cuanto-cuesta-realmente-una-funcionalidad/portada.webp
  alt: Dos campos idénticos en una mesa; uno enlaza con un almacén de datos y el otro con dos almacenes conectados y un control de acceso.
  width: 1536
  height: 864
---

«Solo es añadir un campo». Es una petición muy fácil de entender cuando estás delante de una aplicación y eres capaz de imaginar dónde debería aparecer la información que te interesa. Probablemente has visto una tabla con datos de un pedido, has echado en falta una columna y consideras que sería mucho más cómoda de utilizar si contase con ella. Desde el punto de vista de la persona que utiliza la aplicación, la petición es razonable.

Para el equipo que tiene que implementarla, el tamaño de la modificación en pantalla no es suficiente para saber cuánto trabajo requerirá. Tampoco es un motivo para que cada vez que alguien pide un cambio parecido saquemos a relucir todos los problemas arquitectónicos que nos podemos imaginar. Lo interesante es aprender a distinguir cuándo estamos ante una pequeña mejora y cuándo una petición aparentemente sencilla introduce una nueva capacidad en el producto.

## Dos columnas que parecen exactamente iguales

Imaginemos dos solicitudes ficticias para un listado de pedidos. En la primera se quiere mostrar una referencia que ya existe en el sistema y que está incluida en la respuesta que utiliza el listado. Dispone de una definición conocida, los usuarios tienen permiso para consultarla y en otras pantallas ya se representa con un formato determinado. El trabajo consistirá principalmente en adaptar la tabla, comprobar cómo se comporta si no hay valor o el texto es demasiado largo y verificar que se pueda consultar correctamente.

En la segunda solicitud se quiere mostrar la fecha prevista de entrega. Es una fecha que el sistema no tiene disponible actualmente y que podría obtenerse de otra aplicación. El dato que deberíamos enseñar quizá dependa del estado del pedido, del transportista asignado o de una estimación que puede cambiar a lo largo del día.

Visualmente, la solución de ambas peticiones parece la misma: añadir una columna con un encabezado y un dato. La diferencia es que la primera consiste en representar información que ya forma parte del producto, mientras que la segunda requiere entender e incorporar información nueva.

## Seguir el dato hasta su origen

Antes de estimar el segundo cambio me gustaría preguntar qué significa exactamente esa fecha. ¿Es la fecha en la que el almacén espera expedir el pedido, la que ha comunicado el transportista o la que se prometió al cliente? Es posible que las tres existan y tengan un significado distinto. Además, debemos saber quién calcula la fecha, quién puede modificarla y en qué momento nos podemos encontrar con una fecha desactualizada.

Esas preguntas nos permiten recorrer las partes del sistema que realmente están implicadas:

- **Origen:** si el dato existe, quién es responsable de proporcionarlo y en qué condiciones está disponible.
- **Contrato:** cómo llega a nuestra aplicación, qué significado tiene, con qué formato y cuándo puede no tener valor.
- **Persistencia y actualización:** si necesitamos almacenarlo, cuándo debe actualizarse y qué ocurre si la información de origen cambia.
- **Permisos y presentación:** quién puede consultarlo, cómo representamos la ausencia del dato y si conviene indicar su antigüedad.
- **Pruebas y operación:** cómo comprobaremos que la integración mantiene el comportamiento esperado y cómo detectaremos una incidencia cuando esté en funcionamiento.

Esta lista no indica las tareas que necesariamente hay que realizar para añadir cualquier campo. Son puntos que conviene explorar cuando el dato no pertenece todavía al producto. Si la fecha está disponible por medio de un contrato conocido y es fiable, quizás no necesitemos introducir ningún mecanismo de persistencia nuevo. Si solo se puede obtener en un proceso nocturno, tendremos que decidir si ese desfase es aceptable. Y si otro sistema deja de responder, puede que lo adecuado sea mostrar que la información no está disponible en lugar de impedir que el usuario consulte el resto del pedido.

Un dato que parece inofensivo también puede tener consecuencias para operaciones posteriores. Una fecha que se utiliza únicamente como orientación interna no tiene el mismo impacto que otra que sirve para comunicar un compromiso a los clientes.

## ¿Cuántas veces se necesita esa información?

El alcance técnico es una parte de la decisión. La otra es para qué se solicita el cambio. Puede parecer que una mejora tan pequeña no merece atención en la planificación, especialmente si hay funcionalidades importantes pendientes, pero conviene saber qué trabajo está generando hoy la ausencia de esa columna.

Si los usuarios necesitan entrar en el detalle de cada pedido para consultar una referencia que ya está disponible, incorporar esa información en el listado podría resultar muy valioso. El coste de la consulta se repite en cada ocasión. Si lo que queremos mostrar es una fecha que exige implantar una nueva integración y solo se utiliza en casos excepcionales, puede que exista una alternativa temporal mucho más sencilla.

Desde producto podemos preguntar en qué tarea se necesita el dato, qué decisión permite tomar y qué hacen las personas ahora para conseguirlo. Quizá una consulta existente, una exportación puntual o un cambio en el procedimiento sean suficientes hasta que dispongamos de mejor información sobre su uso. Si la necesidad se repite y la solución temporal también genera trabajo, tendremos un argumento más sólido para plantear la integración.

El tamaño de la casilla que añadimos a la interfaz no indica cuánto trabajaremos para construirla. Tampoco indica cuánto puede aportar una vez esté disponible.

## Ajustar la investigación al tipo de petición

No creo que el equipo deba convocar una reunión de refinamiento especial cada vez que alguien solicita una columna. Podemos valorar primero la incertidumbre, la frecuencia de uso, el impacto de un error y la posibilidad de revertir el cambio. Cuanto menos conocemos del origen del dato y cuanto mayores sean las consecuencias de mostrarlo de forma equivocada, más sentido tiene dedicar esfuerzo a acotar el problema.

La siguiente tabla propone algunos criterios prácticos de decisión, sin convertirlos en una clasificación rígida:

| Situación | Decisión razonable |
| --- | --- |
| El dato existe, sus reglas están claras y se va a utilizar con frecuencia | Hacer el cambio con las comprobaciones correspondientes |
| El dato no está disponible y todavía desconocemos cómo obtenerlo, pero aporta valor | Investigar la fuente, comprobar una muestra y acotar el alcance |
| Obtener el dato podría requerir mucho mantenimiento y apenas se utiliza | Valorar una alternativa más barata o posponer |
| La información afecta a una decisión crítica, incluso si es técnicamente fácil de mostrar | Validar su significado, fiabilidad y permisos antes de hacerlo |

Las decisiones no son definitivas. Una investigación breve puede descubrir que el dato estaba disponible en una API que el equipo no conocía, y entonces volveremos a estar ante un cambio sencillo. También puede servir para descubrir que nadie puede garantizar que la fecha estimada sea correcta y que, por tanto, mostrarla en el listado generaría más problemas de los que resolvería.

## Cinco preguntas antes de estimar

A menudo bastaría con dedicar unos minutos del refinamiento a resolver estas cuestiones:

1. ¿En qué tarea necesitamos la información y qué decisión tomará el usuario con ella?
2. ¿Tenemos ya el dato en el producto o debemos obtenerlo de otro lugar?
3. ¿Quién define su significado, lo mantiene y es responsable de que sea correcto?
4. ¿Qué ocurre si está vacío, desactualizado o no disponible? ¿Quién puede consultar esa información?
5. ¿Con qué frecuencia se usa y existe una alternativa razonable mientras investigamos?

Si las respuestas están claras, el equipo puede estimar y realizar el trabajo de forma muy directa. Si falta información que condiciona el alcance, es preferible definir la pregunta pendiente que dar una estimación aparentemente precisa sobre una funcionalidad que todavía no entendemos.

Me gustaría que pudiésemos seguir hablando de forma sencilla sobre lo que queremos cambiar en una aplicación. Para ello, quienes desarrollamos tenemos la responsabilidad de hacer visibles las dudas que importan sin utilizar la complejidad técnica como argumento para desalentar cualquier iniciativa de producto. Y quienes proponen el cambio deben poder explicar qué resultado esperan obtener.

A veces, después de esa conversación, efectivamente solo será añadir un campo. En esos casos, hagámoslo y sigamos con la siguiente tarea.
