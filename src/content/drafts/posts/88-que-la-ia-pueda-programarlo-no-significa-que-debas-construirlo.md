---
title: "Que la IA pueda programarlo no significa que debas construirlo"
description: "Cómo decidir qué construir, qué resolver con servicios externos y qué condiciones exigir para mantener el control del producto y poder cambiar de proveedor."
date: 2027-05-25
issue: 32
tags: [IA, arquitectura, producto, servicios externos, mantenimiento, build vs buy]
category: Arquitectura
contentType: original
image:
  src: /images/blog/que-la-ia-pueda-programarlo-no-significa-que-debas-construirlo/portada.webp
  alt: Un módulo externo se retira de un producto cuyo núcleo permanece intacto y otro módulo compatible puede ocupar el mismo conector.
  width: 1536
  height: 864
---

Una de las decisiones que más me interesa revisar con el desarrollo asistido por IA es la de construir algo nosotros mismos o recurrir a un servicio que ya lo resuelva. Hasta hace poco, el esfuerzo necesario para implementar determinados sistemas era por sí solo un buen motivo para descartarlos. Ahora podemos pedir a un agente que prepare la primera versión de un sistema de notificaciones, un servicio de almacenamiento de imágenes o un panel de analítica en relativamente poco tiempo. Esto hace que algunas propuestas que antes habríamos rechazado resulten bastante tentadoras.

El problema es que, una vez incorporado ese código al producto, nos convertimos en responsables de su funcionamiento. La elección tiene consecuencias que van mucho más allá del tiempo necesario para tener una primera versión. Si en un proyecto decidimos sustituir un servicio externo por una implementación propia, nos conviene preguntarnos de qué trabajo estamos realmente prescindiendo y qué nuevas obligaciones estamos asumiendo.

Ya he tratado anteriormente [el coste de entender y mantener el código que generamos](/blog/ia-escribir-codigo-barato-entenderlo-caro/). Aquí quiero llevar esa reflexión a una decisión distinta: qué capacidades merece la pena que sean nuestras, cuáles podemos contratar y qué condiciones necesitamos para no comprometer la continuidad del producto.

## Qué estamos comprando cuando pagamos por un servicio

Imaginemos que necesitamos enviar correos de recuperación de contraseña y notificaciones transaccionales. Tenemos dos alternativas: contratar un servicio de correo especializado o implementar y operar esa capacidad nosotros mismos. Si la comparación se limita al código necesario para enviar un correo desde nuestro backend y al precio mensual de la API, estamos dejando fuera una parte importante del problema.

Alguien tendrá que encargarse de configurar y proteger la infraestructura, gestionar las credenciales, supervisar los errores, mantener los mecanismos de reintento y atender las incidencias. También habrá que asumir los problemas de entregabilidad y revisar las integraciones cuando cambien sus requisitos. Dependiendo de la solución elegida, algunas de esas responsabilidades seguirán siendo nuestras incluso si contratamos el servicio, pero otras podemos trasladarlas a un proveedor que dedica sus recursos a resolverlas.

En proyectos propios he utilizado Resend para correos transaccionales y Sentry para observabilidad. Lo interesante de ambos casos no es la marca concreta, sino qué parte del problema representan: si mi objetivo es desarrollar una aplicación de gestión o un juego online, probablemente no sea construir y mantener un sistema especializado en correo o en recogida y análisis de errores. Sí necesitaré definir qué correos se envían, cuándo se producen, qué información contienen y cómo reaccionar si no llegan a su destino. De la misma forma, tendré que interpretar los errores que detecte y corregir los que correspondan a mi aplicación. Contratar un servicio no me exime de estas decisiones.

Podemos poner números a un ejemplo completamente hipotético. Un servicio que cueste 10 euros al mes supone 120 euros al año. No sabemos si contratarlo compensaría sin conocer el uso, las alternativas y las condiciones, pero tampoco tendría sentido comparar esos 120 euros con una implementación propia de coste cero. Habría que estimar el tiempo de desarrollo y de mantenimiento, la infraestructura necesaria y el impacto de una posible interrupción, además de valorar qué trabajo podría dejar de hacer el equipo para atenderla.

Esto es especialmente importante para los proyectos pequeños. Podemos dedicar una tarde a desarrollar una funcionalidad que antes parecía demasiado compleja, pero el hecho de que sea técnicamente viable no significa que debamos adquirir una nueva responsabilidad de operación cada vez que la necesitamos.

## No todas las capacidades merecen el mismo tratamiento

Antes de elegir una solución, distinguiría tres tipos de capacidades. Esta clasificación es orientativa, porque algo que resulta completamente accesorio para un producto puede ser precisamente el motivo por el que los clientes pagan por otro.

| Tipo de capacidad | Criterio de decisión |
| --- | --- |
| Diferenciadora para el producto | Conservar el conocimiento, las reglas de negocio y el control sobre los datos y contratos relevantes. |
| Común a muchos productos, con un coste operativo o riesgo significativo | Evaluar servicios especializados frente a su operación interna: autenticación, correo, almacenamiento o infraestructura de bases de datos. |
| Periférica y poco diferenciadora | Contratarla o utilizar una alternativa existente si compensa. Evitar que su mantenimiento absorba tiempo que necesitamos dedicar al producto. |

Por ejemplo, una plataforma de recomendaciones cinematográficas tiene que conocer el catálogo de películas y series, pero su valor diferencial puede estar en la selección, en la forma de representar las preferencias del usuario y en las reglas que permiten ofrecer una recomendación. Mantener un catálogo audiovisual propio podría ser un proyecto de una dimensión completamente distinta. Consumir una fuente externa permite concentrar gran parte del esfuerzo en aquello que diferencia la aplicación, siempre que entendamos qué ocurrirá con nuestro producto si dejamos de tener acceso a esa información.

En [la arquitectura de mi proyecto de recomendaciones cinematográficas](/blog/arquitectura-ecosistema-recomendacion-cinematografica/) utilicé adaptadores para trabajar con fuentes externas de información, como TMDB, y una separación entre el modelo de dominio de la aplicación y las respuestas que proporcionaban los servicios. De esta forma, no todas las decisiones de nuestro código tienen que expresarse en los términos del proveedor. Sin embargo, separar los modelos no garantiza por sí solo que podamos prescindir de él. Si no encontramos otra fuente con los datos que necesitamos y con unas condiciones de uso compatibles, seguimos teniendo una dependencia que puede afectar al núcleo del producto.

Esta distinción es importante: podemos utilizar infraestructura o capacidades externas para ejecutar buena parte de nuestro negocio sin tener que ceder su conocimiento o su control. La dificultad está en reconocer cuándo una dependencia pasa de facilitarnos el trabajo a condicionar la existencia del producto.

## Externalizar también introduce riesgos

Hay una pregunta que deberíamos hacernos antes de adoptar un servicio externo: si mañana cambian sus condiciones o deja de estar disponible, ¿qué ocurre con el producto que hemos construido?

En un proyecto mío, [Enchanted Map](https://github.com/josemasf/enchanted-map), utilicé Clerk para la autenticación durante el hackathon en el que surgió. Posteriormente [retiré esa funcionalidad](https://github.com/josemasf/enchanted-map/commit/2ff6f938e3a49c399f094c2765ac949dd92063ee) al dejar de estar disponible el dominio personalizado que utilizaba. No fue una migración a otro proveedor: el proyecto dejó de ofrecer esa capacidad. Es un pequeño ejemplo de cómo una decisión que simplifica el desarrollo inicial puede obligarnos más adelante a reconsiderar el alcance de lo que estamos construyendo.

Retirar la autenticación podría ser aceptable en ese contexto, pero no sería una alternativa para muchos productos que dependen de las cuentas de los usuarios, su historial o sus permisos. Cambiar el mecanismo de acceso en un sistema de ese tipo exige considerar cómo se trasladan las identidades, cómo se preservan las relaciones con los datos y qué tienen que hacer los usuarios durante la transición. Un adaptador para aislar las llamadas a una API puede ayudar a sustituir una implementación, pero no resuelve automáticamente estos problemas.

La dependencia también puede ser económica. Si el proveedor incrementa su cuota, limita el uso de una funcionalidad o establece unas condiciones que no encajan con el negocio, tenemos que saber qué capacidad de reacción conservamos. Cuanto más crítica resulte la integración, más importante será conocer las garantías contractuales y operativas disponibles y estimar el tiempo necesario para sustituirla.

No propongo que dupliquemos todos los proveedores por si alguno falla. El coste de mantener una segunda integración probablemente sea desproporcionado para muchas funcionalidades. Lo que me parece razonable es diseñar una estrategia de salida cuya complejidad sea proporcional a las consecuencias de perder el servicio.

## Diseñar una dependencia que podamos sustituir

Hay decisiones relativamente sencillas que nos ayudan a conservar ese margen de actuación. En este mismo blog, por ejemplo, he utilizado [Cloudinary para optimizar las imágenes](/blog/cloudinary-optimizar-imagenes-frontend/) mientras conservo los archivos originales y una alternativa local para seguir sirviendo las imágenes de las tarjetas de mi portfolio sin depender de las transformaciones del proveedor.

En este caso, prescindir del servicio podría afectar a la optimización de las imágenes y al rendimiento de algunas páginas, pero no tendría por qué impedir que el lector accediera al contenido. Los artículos y sus imágenes originales siguen siendo recursos que puedo gestionar. Además, el coste de sustituir la integración es más acotado que si todas las referencias a las imágenes dependieran de un sistema de almacenamiento que no controlo.

Antes de contratar una capacidad que resulte importante para la aplicación, intentaría definir qué necesito preservar si algún día decido cambiarla:

- Un modelo de datos y unas reglas de negocio propias, evitando que el formato del proveedor se convierta en el lenguaje de todo el producto.
- Un punto de integración con un contrato reconocible, sobre todo cuando existen varios consumidores internos.
- Una manera de obtener y utilizar los datos relevantes fuera del servicio, con formatos y permisos adecuados para el uso que hacemos de ellos.
- Una estimación del tiempo, el coste y las interrupciones que podría provocar sustituirlo.
- Un procedimiento de contingencia proporcionado a la criticidad: degradar temporalmente una funcionalidad, restaurar una copia en otro entorno o mantener el servicio durante una migración.

Para una capacidad crítica, incluso comprobaría mediante un ejercicio de exportación, restauración o migración que la salida que hemos diseñado es viable. Tener un botón para exportar datos no demuestra que podamos reconstruir el comportamiento de nuestro producto con ellos. También debemos considerar los costes de transferencia, las diferencias entre funcionalidades de proveedores, las licencias y las restricciones sobre el uso de los datos.

Tampoco toda integración merece una abstracción compleja. Si el proveedor presta una capacidad prescindible, el alcance es muy pequeño y cambiarlo resulta sencillo, una frontera razonable puede ser suficiente. Se trata de evitar riesgos concretos, no de incrementar artificialmente el coste de desarrollar la aplicación.

## Las preguntas que incluiría al decidir

Cuando alguien propone una nueva dependencia o una implementación propia, me gustaría que pudiéramos responder con cierta facilidad a cuatro preguntas:

1. **¿Esto diferencia realmente nuestro producto?** Si no lo hace, ¿por qué necesitamos ser responsables de construirlo y operarlo?
2. **¿Qué nos costará durante todo su ciclo de vida?** Consideremos el desarrollo, la operación, la seguridad, las actualizaciones, la atención de incidencias y el coste de oportunidad. Incluyamos también el coste de contratarlo y mantener la integración.
3. **¿Qué ocurrirá si el servicio deja de estar disponible o cambian sus condiciones?** Identifiquemos las funcionalidades que perderíamos y durante cuánto tiempo podríamos asumirlo.
4. **¿Cómo lo sustituiríamos?** ¿Tenemos acceso a los datos, conocemos las alternativas y podemos cambiar de proveedor sin tener que reconstruir el producto?

Las respuestas pueden justificar tanto construir como contratar. Puede que necesitemos un nivel de control que ningún proveedor disponible nos permita, que exista una obligación de cumplimiento, que el volumen de uso cambie completamente la relación de costes o que la aplicación tenga que operar sin conexión. En esos casos, desarrollar una capacidad propia puede estar perfectamente justificado, incluso si es un sistema que habitualmente contrataríamos.

La IA nos da más capacidad para elegir qué construir. Me parece que deberíamos aprovecharla también para elegir mejor qué no construir, y dedicar ese esfuerzo a las funcionalidades que realmente aportan valor a nuestro producto. Si contratamos un servicio, hagámoslo porque resuelve un problema y nos libera de determinadas responsabilidades operativas, no a costa de perder el control de aquello que hace posible nuestro negocio.
