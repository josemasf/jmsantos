---
title: "Despliegues independientes no significan despliegues descoordinados"
description: "Cómo mantener compatibles frontend y API durante un despliegue gradual, comprobar las combinaciones de versiones y preparar un rollback que siga funcionando."
date: 2027-03-09
issue: 125
tags: [arquitectura, contratos API, CI/CD, frontend, backend]
category: Arquitectura
contentType: research
image:
  src: /images/blog/despliegues-independientes-compatibilidad/puente-entre-versiones.webp
  alt: Un puente con encajes adaptados conecta dos módulos y permite el paso de versiones compatibles.
  width: 1536
  height: 1024
---

Separar los pipelines del frontend y del backend permite desplegar cada componente con su propio ritmo. Sin embargo, el usuario puede abrir una pestaña antes de un despliegue y seguir utilizándola después. Durante ese tiempo, el navegador conserva una versión del cliente mientras la API cambia.

La independencia de despliegue necesita un acuerdo sobre las versiones que pueden convivir. Ese acuerdo afecta al orden de los cambios, a las comprobaciones de CI y a las opciones reales de recuperación. Un pipeline verde por componente aporta poca información si ninguno comprueba las combinaciones que habrá en producción.

## El problema está entre dos versiones

Imaginemos una API ficticia de pedidos que devuelve un importe entero. Usaremos cantidades sintéticas para simplificar el ejemplo: `total` representa unidades enteras y `totalCents`, centésimas de esas unidades. Este supuesto evita introducir decimales y reglas monetarias que necesitarían otro tratamiento.

La primera respuesta contiene este campo:

```json
{ "total": 12 }
```

Queremos que un cliente nuevo utilice `totalCents`. La versión intermedia de la API conserva el campo anterior y añade el nuevo:

```json
{ "total": 12, "totalCents": 1200 }
```

Por último, una tercera versión elimina `total`:

```json
{ "totalCents": 1200 }
```

El cliente antiguo lee `total`. El nuevo exige `totalCents`, mientras que un cliente transicional sabe interpretar ambos formatos. Todos toleran campos adicionales: exigir un campo nuevo no implica rechazar los demás.

| Cliente                    | API v1: `total` | API v2: ambos | API v3: `totalCents` |
| -------------------------- | --------------- | ------------- | -------------------- |
| Antiguo: lee `total`       | Compatible      | Compatible    | Incompatible         |
| Nuevo: exige `totalCents`  | Incompatible    | Compatible    | Compatible           |
| Transicional: admite ambos | Compatible      | Compatible    | Compatible           |

Esta matriz expresa compatibilidad de lectura bajo los supuestos del ejemplo. Si los dos campos aparecen, deben mantener la relación acordada. Aceptar cualquier número sin comprobar unidades, valores permitidos o coherencia dejaría un problema semántico fuera de la tabla.

## Amplía antes de retirar

El primer paso es desplegar la API v2. Durante esta fase, el servidor produce ambos campos con valores coherentes y mantiene el comportamiento que necesita el cliente antiguo. Conviene comprobar esa coherencia en el proveedor y verificar los contratos de los consumidores conocidos.

Después podemos migrar el cliente. Si exige directamente `totalCents`, su despliegue depende de que la API v2 esté disponible para todas las peticiones que vaya a realizar. Durante un rollout heterogéneo, una petición todavía podría alcanzar una instancia v1.

El cliente transicional ofrece otra opción: puede convivir con las tres respuestas del ejemplo. Esa flexibilidad tiene un coste de implementación y mantenimiento, pero permite cambiar el orden de algunos despliegues. La decisión depende de cuánto dure la transición y de qué combinaciones necesitemos soportar.

Retirar `total` requiere cerrar el soporte del cliente antiguo con un criterio explícito. Hay que considerar pestañas abiertas, recursos en caché y otros consumidores que no se actualizan al desplegar la web. Una fecha interna de migración no demuestra que esas versiones hayan desaparecido.

La evidencia puede incluir versiones observadas, inventario de consumidores y mecanismos de actualización o caducidad previamente acordados. También tiene límites: no observar tráfico de una versión durante un intervalo no prueba que nunca vaya a volver. La retirada necesita una política de soporte además de datos.

## Comprueba la combinación que vas a desplegar

Una prueba del frontend con una respuesta simulada y una prueba del backend con sus propios ejemplos pueden pasar aunque cada equipo haya supuesto un contrato distinto. Las pruebas de contrato permiten contrastar expectativas concretas del consumidor con el comportamiento del proveedor. Para que ayuden a decidir un despliegue, sus resultados deben estar ligados a versiones identificables.

La documentación de [Pact sobre `can-i-deploy`](https://docs.pact.io/pact_broker/can_i_deploy) describe una matriz de compatibilidad basada en contratos y verificaciones entre versiones. La consulta puede dirigirse a un entorno para evaluar la versión candidata frente a las versiones registradas allí. Su utilidad depende de publicar los contratos, completar las verificaciones relevantes y mantener actualizado el registro de despliegues.

Un ejemplo de consulta sería:

```sh
pact-broker can-i-deploy \
  --pacticipant web-pedidos \
  --version SHA_CLIENTE \
  --to-environment production
```

`web-pedidos` es un nombre ficticio y `SHA_CLIENTE` debe sustituirse por el identificador real de la versión candidata. El ejemplo presupone que el acceso al broker ya está configurado; no representa una comprobación ejecutada para este artículo.

Para este cliente web elegimos registrar **releases**, porque las pestañas abiertas pueden conservar versiones anteriores. Tras publicar correctamente el cliente, registraríamos:

```sh
pact-broker record-release \
  --pacticipant web-pedidos \
  --version SHA_CLIENTE \
  --environment production
```

Según la documentación de [despliegues y releases de Pact](https://docs.pact.io/pact_broker/recording_deployments_and_releases), `record-deployment` sustituye la versión previamente desplegada; encaja, por ejemplo, con un backend cuando termina el rollout y dejan de ejecutarse las instancias anteriores. `record-release` permite mantener varias versiones publicadas con soporte, que pueden incluirse mediante `deployedOrReleased`.

Publicar una versión nueva no debe terminar automáticamente el soporte de las anteriores. Solo usaríamos `record-support-ended` cuando se cumpla el criterio explícito de retirada. Este modelo depende de cómo distribuyamos el cliente y de nuestra política de soporte; el registro debe reflejar esas decisiones.

La [configuración recomendada para proveedores en Pact](https://docs.pact.io/provider/recommended_configuration) utiliza selectores como `mainBranch`, `matchingBranch` y `deployedOrReleased` para elegir contratos relevantes. Permiten incluir desarrollo principal, trabajo coordinado entre ramas y versiones desplegadas o publicadas. La selección debe reflejar cómo distribuimos nuestros consumidores; verificar únicamente el contrato más reciente puede dejar fuera una versión todavía soportada.

## Diseña también el camino de vuelta

Después de desplegar la API v2 y el cliente nuevo, restaurar la API v1 rompe la combinación. El cliente exige un campo que esa versión del servidor no devuelve. Aunque el artefacto anterior siga disponible, ese rollback ya no es compatible.

Podemos conservar una versión recuperable del backend que mantenga ambos campos, utilizar el cliente transicional o preparar una corrección hacia delante. Lo importante es comprobar la combinación de recuperación antes de necesitarla. Restaurar un componente también es un cambio del sistema.

Los flags ayudan a separar despliegue y exposición de una funcionalidad. Aun así, el servidor debe verificar capacidades y permisos en cada operación relevante. Ocultar una interfaz no modifica las obligaciones de la API ni garantiza que no existan clientes antiguos.

Consultar capacidades tampoco elimina una carrera: la comprobación puede alcanzar una instancia actualizada y la siguiente petición, otra anterior. El contrato debe contemplar esa posibilidad o el despliegue debe asegurar el requisito necesario antes de exponer el cliente.

## El contrato tiene un alcance

La matriz del ejemplo deja fuera errores, valores nulos, permisos y cambios de significado. También deja fuera consumidores desconocidos y comportamientos que nadie haya descrito en un contrato. Un cambio de esquema aparentemente aditivo puede causar problemas si altera supuestos relevantes.

Las pruebas de contrato comprueban interacciones declaradas. Esa evidencia tiene un alcance limitado: necesitamos entender qué cubre cada comprobación y qué sigue dependiendo de observación o acuerdos de soporte.

La independencia resulta sostenible cuando cada equipo conoce las combinaciones permitidas, el criterio para retirar formatos y el camino de recuperación. Con ese margen definido, los pipelines pueden avanzar a ritmos distintos sin trasladar toda la coordinación al momento del incidente.
