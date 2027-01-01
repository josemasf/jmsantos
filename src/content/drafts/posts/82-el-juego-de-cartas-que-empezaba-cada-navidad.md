---
title: "El juego de cartas que empezaba cada Navidad"
description: "De un experimento con Phaser en 2020 a cinco juegos de cartas online en 2026: cómo la IA ha cambiado mi proyecto personal y mi forma de aprender."
date: 2027-01-05
issue: 142
tags: [proyectos personales, IA, TypeScript, testing, juegos de cartas]
category: Desarrollo profesional
contentType: original
image:
  src: /images/blog/el-juego-de-cartas-que-empezaba-cada-navidad/portada.webp
  alt: Un cuaderno abierto muestra el paso de cartas de baraja española esbozadas a cartas terminadas sobre un tapete azul, con calendarios y una ramita de acebo.
  width: 1536
  height: 864
---

Cuando empecé a programar tenía un sueño: ser capaz algún día de hacer mi propio juego. Me apasiona el mus y he jugado muchísimo con mis amigos, así que las cartas acabaron siendo también una buena excusa para programar por afición. Tenía un proyecto al que volvía cada Navidad, le dedicaba unos días y luego lo guardaba hasta la siguiente ocasión. Empezó en diciembre de 2020 y, aunque durante años no llegué a terminarlo, me sirvió para aprender y probar cosas que me interesaban. Estas Navidades, con la ayuda de agentes de IA, la historia ha tenido un final bastante distinto.

## Un proyecto al que volvía cada Navidad

El 20 de diciembre de 2020 hice el primer commit. Estaba probando las físicas de Phaser 3 y, dos días después, ya aparecía una baraja española. En diciembre de 2022 volví al proyecto para hacer un par de cambios de limpieza. Entre finales de 2023 y los primeros días de 2024 incorporé Vite, los primeros módulos escritos en TypeScript y la selección de cartas. La escoba se quedó a medias.

Antes de estas últimas Navidades había hecho veinte commits en cuatro años naturales distintos, todos entre el 18 de diciembre y el 3 de enero. El historial deja bastante claro en qué épocas me acordaba del proyecto. También deja ver cómo iba cambiando la tecnología: lo que empezó como una prueba con un motor de juegos acabó sirviendo para experimentar con herramientas de desarrollo frontend.

Creo que esa es una de las ventajas de tener un proyecto personal de este tipo. En el trabajo tenemos que resolver problemas con unas restricciones y unos plazos que no siempre nos permiten dedicar tiempo a aprender algo nuevo. En casa podemos permitirnos cambiar de herramienta, investigar una API o dedicar una tarde a una parte de la aplicación que nos resulta interesante, aunque no sea la más importante para terminar el producto. Si el proyecto se queda a medias, no necesariamente ha sido una pérdida de tiempo.

## Del motor del mus a una taberna con cinco juegos

El 26 de diciembre de 2026 retomé el juego con un método diferente: en lugar de implementar cada parte por mi cuenta, utilicé agentes de IA para desarrollar el proyecto a partir de las reglas y decisiones que iba tomando. El recorrido comenzó por el motor de reglas del mus, continuó con el juego contra la máquina y las salas multijugador, y terminó con una aplicación publicada que reunía cinco juegos.

Entre las 9:33 y las 15:26 de ese día se abrieron y fusionaron quince pull requests. Es un dato que permite apreciar cuánto avanzó el repositorio en esa jornada, pero no equivale a seis horas de trabajo mío ni demuestra cuántas horas habría necesitado para hacer exactamente lo mismo sin IA. Han pasado seis años desde el primer commit y durante ese tiempo también han cambiado mi experiencia, las herramientas y lo que espero de la aplicación.

El resultado es una taberna virtual en la que se puede jugar al mus, la brisca, el tute, el subastado y la escoba, tanto contra la máquina como online. Para jugar una partida con otras personas basta con compartir un enlace, sin necesidad de crear una cuenta. También hay lecciones, señas en el mus, partidas programadas con avisos, posibilidad de instalar la aplicación y jugar sin conexión. El 29 de diciembre incorporé funcionalidades para compartir el juego y consultar estadísticas de uso anónimas.

Lo interesante para mí es que el trabajo pasó de estar centrado en pequeñas pruebas técnicas aisladas a permitir que esas pruebas acabasen formando parte de algo que se puede utilizar.

## Las reglas del juego siguen siendo lo más importante

Cuando se desarrolla un juego de cartas no basta con que las cartas se muevan correctamente por la pantalla. Hay que tener claro qué ocurre si un jugador descarta una carta que no puede, cuándo termina una ronda, cómo se determina quién gana o qué información debe conocer cada participante. En algunos juegos también existen variantes y reglas distintas según la mesa en la que se juegue, por lo que un agente necesita una especificación concreta para saber cuál debe implementar.

Una de las cosas que más me ha aportado este proyecto ha sido precisamente trabajar la lógica de las cartas mediante TDD (Test-Driven Development). Me ha servido para mejorar mis técnicas de testing. Pensemos, por ejemplo, en una situación en la que hay que determinar el ganador de una baza: es posible preparar las cartas, escribir primero una prueba que exprese qué jugador debería ganar y desarrollar después la regla hasta que se cumpla ese comportamiento. Añadir a continuación otro escenario permite descubrir si la primera solución era demasiado particular, sin depender de una interfaz que reparta las cartas de forma adecuada. El juego es un entorno estupendo para practicar esa forma de trabajar porque las reglas dan lugar a muchos escenarios que podemos comprobar de manera aislada.

En este proyecto el motor de reglas está separado de la presentación y tiene sus propios tests. Además, el servidor conserva la información de las cartas de los demás jugadores en las partidas online, en lugar de enviarlas a sus rivales y confiar en que la interfaz no las enseñe. Son decisiones que afectan mucho más a la calidad del juego que el aspecto de una animación.

Desde el 26 de diciembre se añadieron unas 11.200 líneas de TypeScript y otras 3.500 de tests. El 29 de diciembre pasaban 715 pruebas. Las cifras sirven para hacerse una idea del cambio, no para medir la calidad del código: los tests aportan valor por las reglas y comportamientos que comprueban, no por el número que aparece cuando termina la ejecución.

De hecho, que el desarrollo avance con agentes hace más útil separar estas responsabilidades. Si decido añadir otra regla al tute, quiero poder comprobar su comportamiento sin tener que abrir una partida, repartir cartas varias veces y reproducir manualmente la situación que me interesa. Y quiero que quien implemente el cambio, sea una persona o un agente, encuentre en el repositorio las convenciones del proyecto. Para eso cuenta, entre otras cosas, con un archivo `AGENTS.md`.

## ¿Qué pasa con el aprendizaje cuando ya no escribimos todo el código?

Es precisamente lo que me lleva a darle vueltas a este proyecto. Durante años lo había usado como sandbox: tenía sentido que me llevase más tiempo si durante el camino aprendía a utilizar una librería o descubría cómo resolver un problema técnico. Ahora es relativamente fácil pasar de una idea a una implementación sin recorrer personalmente todas esas etapas, y eso plantea una pregunta interesante: ¿seguiré aprendiendo lo mismo?

Hay cosas que puedo aprender aunque un agente escriba la implementación. Para decidir cómo estructurar el motor de reglas necesito entender qué responsabilidades tiene; para valorar las pruebas necesito saber qué escenarios me interesan, y para decidir si una sala multijugador funciona correctamente necesito entender qué información se comparte. Revisar una solución, cuestionarla y comprobarla exige conocimiento técnico. Pero no es lo mismo ver cómo se ha resuelto un problema que dedicar una tarde a intentar resolverlo, equivocarse y entender por qué una primera aproximación no funcionaba.

Por eso me parece importante distinguir entre dos objetivos cuando utilizamos IA en proyectos personales. Si lo que queremos es lanzar un producto, tiene sentido delegar partes bien delimitadas y dedicar más esfuerzo a decidir qué construir y cómo validar el resultado. Si lo que queremos es aprender una tecnología concreta, puede merecer la pena reservarnos la implementación de esa parte, pedir explicaciones al agente o experimentar antes de incorporar la solución. Incluso dentro de un mismo proyecto podemos alternar ambos modos de trabajo.

## Hasta las próximas Navidades

Si os apetece probarlo, podéis entrar en [Kuadrilla del Mus](https://kuadrilla-del-mus.onrender.com). Es posible que tarde algo en arrancar la primera vez. Podéis echar una partida contra la máquina o pasar el enlace de una sala a quien queráis.

La próxima vez que abra este repositorio en Navidad, tendré al menos un punto de partida distinto al de otros años: una aplicación con la que ya se puede jugar. Me sigue interesando conservarla como espacio para experimentar y aprender. Tal vez ese sea el siguiente reto, aprender a utilizar la IA para avanzar en un proyecto sin renunciar a todo lo que aprendíamos mientras lo construíamos.
