---
title: "Separar bien las capas de un backend sin convertirlo en una ceremonia"
description: "Cómo separar rutas, controladores, casos de uso y persistencia en TypeScript, con Hono y Prisma como ejemplo y pruebas adaptadas a cada frontera."
date: 2027-05-18
issue: 20
tags: [backend, Hono, TypeScript, Prisma, arquitectura, testing]
category: Arquitectura
contentType: research
image:
  src: /images/blog/separar-bien-las-capas-de-un-backend/portada.webp
  alt: Un conjunto de módulos de backend conecta una petición con un almacén de datos; una pieza se extrae para comprobarla por separado junto a una ficha de prueba.
  width: 1536
  height: 864
---

Cuando empiezas a trabajar en una API, lo más sencillo suele ser declarar una ruta, obtener los parámetros de la petición, realizar una consulta a la base de datos y devolver una respuesta. Para muchos endpoints es suficiente. El problema aparece cuando esa misma función empieza a incorporar condiciones de negocio, permisos, varias operaciones de escritura y decisiones que algún día necesitaremos reutilizar desde otro lugar.

Separar el código en capas ayuda a localizar esas responsabilidades y a probarlas sin depender siempre de la infraestructura completa. Pero también existe el peligro de llevar esa idea demasiado lejos y acabar creando cuatro archivos por cada endpoint, aunque algunos de ellos se limiten a llamar al siguiente. Me interesa entender qué aporta cada separación para decidir cuándo merece la pena introducirla.

## Cuatro responsabilidades, no necesariamente cuatro carpetas

Una manera sencilla de organizar un backend es distinguir entre rutas, controladores, servicios y repositorios. El recorrido de una petición puede representarse así:

```text
Petición HTTP
    ↓
Ruta y middleware
    ↓
Controller / handler
    ↓
Service / caso de uso
    ↓
Repository / adaptador de persistencia
```

Asumiendo, por ejemplo, que trabajamos con TypeScript, utilizaría cada una de esas piezas para lo siguiente:

| Pieza | Responsabilidad |
| --- | --- |
| Ruta | Asociar un método y una URL con un handler y sus middlewares |
| Controller | Traducir la entrada HTTP, validar los datos de transporte y transformar el resultado del caso de uso en una respuesta |
| Service | Aplicar las reglas de negocio, comprobar la autorización sobre la operación y coordinar las acciones necesarias |
| Repository | Encapsular los detalles de persistencia y proporcionar las consultas u operaciones que necesita el caso de uso |

Es una distribución propuesta, no una arquitectura obligatoria de ningún framework. En [Hono](https://hono.dev/docs/api/routing), por ejemplo, podemos declarar directamente un handler con el método y la ruta, agrupar rutas e incluso montar otros routers. No necesitamos crear clases denominadas controller ni un contenedor de inyección de dependencias para organizar una aplicación. Sus [recomendaciones de organización](https://hono.dev/docs/guides/best-practices) muestran formas de extraer handlers a medida que crecen.

Lo que quiero conseguir con esta separación es que cada decisión tenga un sitio reconocible. Si para averiguar cuándo puedo cancelar un pedido tengo que leer el tratamiento de la petición HTTP, las consultas de Prisma y la construcción de la respuesta, probablemente el handler esté haciendo demasiado.

## Un caso de uso: cancelar un pedido

Imaginemos una aplicación en la que un cliente puede cancelar un pedido que le pertenece mientras esté pendiente. Si ya está enviado, no permitimos cancelar. Es un supuesto ficticio y simplificado, pero sirve para apreciar que comprobar esas condiciones no es una responsabilidad particular de HTTP.

Podríamos tener un endpoint `POST /orders/:id/cancel`. El controller obtiene la identidad autenticada de un middleware, comprueba el identificador de la ruta y llama a una función que intenta cancelar el pedido. La autorización se comprueba en el servidor; el identificador del cliente no procede de un valor que el usuario incluya en la petición.

En los siguientes fragmentos omito deliberadamente el middleware real de autenticación, las definiciones de Prisma y la configuración del proyecto. Son ejemplos de las fronteras entre piezas, no una API completa que pueda copiarse y desplegarse tal cual.

```ts
type Actor = {
  customerId: string;
  mayCancelOrders: boolean;
};

type OrderRepository = {
  findOwned(
    id: string,
    customerId: string,
  ): Promise<{ status: "PENDING" | "SHIPPED" | "CANCELLED" } | null>;
  cancelPending(id: string, customerId: string): Promise<boolean>;
};

function makeCancelOrder(orders: OrderRepository) {
  return async ({ id, actor }: { id: string; actor: Actor }) => {
    if (!actor.mayCancelOrders) {
      return { kind: "forbidden" } as const;
    }

    const order = await orders.findOwned(id, actor.customerId);

    if (!order) {
      return { kind: "not_found" } as const;
    }

    if (order.status !== "PENDING") {
      return { kind: "conflict" } as const;
    }

    const cancelled = await orders.cancelPending(id, actor.customerId);

    return cancelled
      ? ({ kind: "cancelled" } as const)
      : ({ kind: "conflict" } as const);
  };
}
```

Esta función expresa las decisiones que nos interesan: qué permiso requiere la operación, sobre qué pedidos podemos realizarla y en qué estado debe encontrarse el pedido. Si quisiera ejecutar esa misma operación desde una tarea interna, tendría que proporcionar un actor autorizado y el identificador del pedido, pero no necesitaría construir artificialmente una petición HTTP.

El repository ofrece solo las operaciones que necesita ese caso de uso. No es imprescindible crear una interfaz genérica para cualquier consulta que se pueda hacer sobre la tabla de pedidos. Si aparece otro caso de uso con otras necesidades, podemos valorar cómo incorporar esas operaciones sin convertir el repositorio en una copia de la API de Prisma.

### La persistencia debe proteger también la operación

Hay una decisión importante escondida en el nombre `cancelPending`. Mientras estamos comprobando que el pedido se encuentra pendiente, otro proceso podría enviarlo. Si posteriormente realizamos una actualización incondicional del registro, habremos permitido una cancelación que incumple nuestra política.

Con Prisma ORM v7 y su API clásica de Prisma Client, la implementación de esa operación podría utilizar una actualización condicional:

```ts
async function cancelPending(id: string, customerId: string) {
  const result = await prisma.order.updateMany({
    where: {
      id,
      customerId,
      status: "PENDING",
    },
    data: { status: "CANCELLED" },
  });

  return result.count === 1;
}
```

Presuponemos que el identificador es único y que el modelo utiliza esos estados. La condición de la actualización protege tanto el ámbito del cliente como el estado del pedido en el momento de escribir. Si estos cambian entre la consulta y la actualización, la operación no modifica el pedido y nuestro caso de uso devuelve un conflicto.

Si además de cancelar tuviéramos que registrar una operación de auditoría en la misma base de datos y ambas escrituras debieran completarse conjuntamente, necesitaríamos protegerlas con una transacción apropiada. La [documentación de transacciones de Prisma ORM v7](https://www.prisma.io/docs/orm/v7/prisma-client/queries/transactions) describe varias opciones y los mecanismos de control de concurrencia. Es el caso de uso quien define qué operaciones forman una unidad; la implementación debe asegurarse de que las escrituras utilicen el mismo contexto transaccional. Enviar una notificación a un servicio externo dentro de esa transacción no haría que el servicio externo participase en ella, y además mantendría abierta la transacción mientras esperamos a la red.

### El controller traduce el resultado a HTTP

Una vez que tenemos la función que representa el caso de uso, la responsabilidad del handler resulta bastante pequeña. Con Hono podría tener este aspecto:

```ts
app.post("/orders/:id/cancel", authenticate, async (c) => {
  const id = c.req.param("id");

  if (!/^[a-zA-Z0-9_-]+$/.test(id)) {
    return c.json({ error: "invalid_id" }, 400);
  }

  const result = await cancelOrder({
    id,
    actor: c.get("actor"),
  });

  switch (result.kind) {
    case "cancelled":
      return c.body(null, 204);
    case "forbidden":
      return c.json({ error: "forbidden" }, 403);
    case "not_found":
      return c.json({ error: "not_found" }, 404);
    case "conflict":
      return c.json({ error: "cannot_cancel" }, 409);
  }
});
```

El ejemplo presupone que `app` tiene tipada la variable `actor` en su contexto y que `authenticate` garantiza una identidad válida antes de llegar al handler. También adoptamos una política concreta: no distinguir un pedido inexistente de uno que pertenece a otro cliente. Dependiendo de la API, esa traducción puede ser diferente. Los errores inesperados de infraestructura se gestionarían de forma centralizada para no devolver al cliente detalles de la base de datos. Para la autorización, conviene aplicar el principio de [comprobar los permisos en cada petición](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html#validate-the-permissions-on-every-request).

Conectar las piezas puede ser tan sencillo como construir `cancelOrder` pasando el repository de Prisma en el punto de composición de la aplicación. La función que implementa el caso de uso recibe una dependencia que expresa lo que necesita, sin tener que importar Hono ni conocer detalles del proveedor de persistencia.

## ¿En qué momento hacemos los tests?

Una de las razones por las que me parece útil esta distribución es la facilidad con la que podemos elegir qué parte de un comportamiento queremos probar. Para el caso de uso anterior, podríamos comprobar qué sucede cuando un pedido está enviado utilizando un doble del repository:

```ts
import { expect, it, vi } from "vitest";

it("no cancela un pedido que ya está enviado", async () => {
  const repository: OrderRepository = {
    findOwned: async () => ({ status: "SHIPPED" }),
    cancelPending: vi.fn(async () => true),
  };

  const cancelOrder = makeCancelOrder(repository);

  const result = await cancelOrder({
    id: "order-1",
    actor: { customerId: "customer-1", mayCancelOrders: true },
  });

  expect(result.kind).toBe("conflict");
  expect(repository.cancelPending).not.toHaveBeenCalled();
});
```

El test comprueba una política de negocio y que no solicitamos una escritura indebida. No es una prueba de que Prisma realice bien las consultas ni de que el middleware de autenticación funcione. Para esas responsabilidades necesitamos otro tipo de verificación.

Podemos utilizar [`app.request` en los tests de Hono](https://hono.dev/docs/guides/testing) para probar la traducción entre la petición y la respuesta sin tener que arrancar un servidor de red. En un test de este tipo podríamos proporcionar un caso de uso que devuelva un conflicto y comprobar que el endpoint devuelve un 409. Otros tests de la ruta deberían verificar que la autenticación y la validación efectivamente impiden llegar al caso de uso cuando corresponda.

En el repository, la prioridad sería recorrer las consultas contra una base de datos aislada y con un esquema conocido. La prueba que garantiza que no cancelamos un pedido de otro cliente o uno cuyo estado cambió antes de escribir no debería depender únicamente de un doble de Prisma. La documentación de Prisma ORM v7 distingue entre [pruebas unitarias con dependencias sustituidas](https://www.prisma.io/docs/orm/v7/prisma-client/testing/unit-testing) y [pruebas de integración con base de datos](https://www.prisma.io/docs/orm/v7/prisma-client/testing/integration-testing).

| Qué queremos comprobar | Dónde lo probaría principalmente |
| --- | --- |
| Reglas de cancelación y autorización del caso de uso | Service con una implementación de prueba del repository |
| Validación de entrada, autenticación y códigos de respuesta | Pruebas HTTP del router y sus middlewares |
| Consultas, restricciones, concurrencia y transacciones | Repository con base de datos aislada |
| Comportamiento completo en condiciones reales | Algunos flujos de integración o E2E según el riesgo |

La intención no es multiplicar las pruebas repitiendo el mismo escenario con cuatro configuraciones distintas. Quiero proteger los comportamientos importantes en el punto que me permita comprobarlos con claridad y usar algunas pruebas de conjunto para validar que las piezas trabajan bien juntas. Los fragmentos anteriores son ilustrativos y no se han ejecutado como un proyecto completo.

## No todos los endpoints necesitan cuatro capas

Si tenemos un endpoint que devuelve una lista de valores para un selector y no contiene ninguna regla que necesitemos aislar, puede que una consulta dentro de un handler sea la solución más comprensible. No me parece útil crear un controller que llame a un service cuyo único cometido sea llamar a un repository que ejecuta una consulta sin añadir ninguna responsabilidad.

En un backend que empieza a crecer por módulos, prefiero que el código relacionado con pedidos esté cerca del resto de los casos de uso de pedidos, en vez de obligar a recorrer carpetas globales llenas de controladores, servicios y repositorios de toda la aplicación. Dentro de cada módulo podemos extraer las fronteras que realmente aporten valor. Incluso acceder a Prisma desde un service pequeño puede ser razonable si todavía no necesitamos un adaptador específico de persistencia.

La señal que buscaría es qué cosas cambian por motivos diferentes. Si cambiamos la forma de representar un error HTTP, no deberíamos tener que revisar la regla que determina si un pedido puede cancelarse. Si cambia la consulta con la que persistimos una operación, tampoco debería afectar a la semántica de la respuesta mientras se respete el contrato del caso de uso.

Separar bien las capas de un backend consiste en facilitar esos cambios y sus verificaciones. La cantidad de carpetas que tengamos al final es una consecuencia de las responsabilidades del sistema, no un objetivo de arquitectura.
