# discord-utilities-js

Utilidades pequeñas, sin dependencias, y helpers para APIs actuales en bots de Discord y proyectos Node.js.

[Read this documentation in English](README.MD).

## Requisitos e instalación

- Node.js 18 o posterior.
- No requiere dependencias en tiempo de ejecución.

```sh
npm install discord-utilities-js
```

```js
const utils = require("discord-utilities-js");
```

## Utilidades locales

```js
utils.fliptext("Hola 🌎");                 // "🌎 aloH"
utils.binary("Hola");                      // bytes UTF-8 en binario
utils.decodebinary("01001000 01101001");   // "Hi"
utils.base64("Hola 🌎");                  // Base64 UTF-8
utils.decodebase64("SGk=");               // "Hi"
utils.password(24);                       // contraseña criptográfica de 24 caracteres
utils.eightball();                        // respuesta aleatoria
utils.bearfact();                         // dato local, sin petición externa
utils.version();                          // versión del paquete
```

Las contraseñas usan el generador criptográfico de Node.js. La longitud debe ser un entero entre 1 y 1024. Las funciones de conversión validan los argumentos y lanzan `TypeError` o `RangeError` en vez de devolver mensajes de error como si fueran resultados.

## Helpers de APIs públicas

Las imágenes y datos de animales, interacciones, Pokémon y efectos de imagen usan las rutas actuales documentadas de [Some Random API](https://docs.some-random-api.com/). No requieren una clave API, pero sí conexión a Internet y dependen de la disponibilidad del servicio.

```js
const dogImage = await utils.dog();
const catFact = await utils.catfact();
const foxFact = await utils.foxfact();
const pokemon = await utils.pokedex("pikachu");
const hugGif = await utils.hug();
```

Hay helpers de imágenes y datos para `dog`, `cat`, `fox`, `bird`, `panda`, `redpanda` y `koala` (por ejemplo, `dog()` y `redpandafact()`). `bear()` devuelve una imagen de PlaceBear y `bearfact()` elige un dato de una lista local.

`gay`, `glass`, `wasted`, `triggered`, `pixelate`, `sepia`, `invert`, `grayscale`, `color` y `youtubecomment` devuelven URLs de imagen de la API. `gradientcolor()` genera localmente un data URI SVG; la aplicación consumidora debe admitir data URIs. Por ejemplo:

```js
const imageUrl = await utils.pixelate("https://example.com/avatar.png");
```

La imagen de origen debe ser accesible públicamente; los efectos de imagen esperan PNG. Los parámetros se codifican con `URLSearchParams`, así que no hace falta codificar la URL manualmente.

## Errores

Las llamadas a APIs rechazan sus promesas cuando el servicio devuelve un error o JSON inválido, o cuando vence el timeout (10 segundos). Se manejan con `try/catch`:

```js
try {
  const image = await utils.dog();
} catch (error) {
  console.error(error.name, error.message, error.statusCode);
}
```

Los errores HTTP usan la clase exportada `utils.ApiError`. Su propiedad `statusCode` está disponible cuando el servicio devuelve un estado HTTP. El paquete no puede garantizar la disponibilidad de servicios externos.

## Compatibilidad y seguridad

- `discordbottoken()` se conserva por compatibilidad, pero ahora devuelve un texto inequívocamente falso; no genera ni representa credenciales válidas de Discord.
- Se retiraron `car()` y `meme()` porque sus servicios anteriores no tienen una ruta actual documentada que este paquete pueda respaldar.
- `chatbot()` no estaba exportada por la implementación anterior y no se incluye.

## Desarrollo y publicación

```sh
npm ci
npm test
```

GitHub Actions ejecuta las pruebas con Node.js 18 y 24. La publicación se inicia al publicar un GitHub Release, siempre que su tag (por ejemplo, `v0.5.0`) coincida con la versión de `package.json`. El workflow usa npm Trusted Publishing (GitHub OIDC), así que no hace falta guardar un token npm de larga duración.
