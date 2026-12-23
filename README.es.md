# discord-utilities-js

Utilidades para Node.js y helpers de API para bots de Discord. Requiere Node.js 18 o posterior, no tiene dependencias de ejecución e incluye declaraciones de TypeScript.

**Instalación:** `npm install discord-utilities-js`

**Comienza aquí:** [Documentación para desarrolladores](https://mdcyt.github.io/discord-utilities-js/es/) · [Referencia de API](https://mdcyt.github.io/discord-utilities-js/es/api.html) · [English documentation](https://mdcyt.github.io/discord-utilities-js/)

```js
const utils = require("discord-utilities-js");

const image = await utils.dog();
const chunksParaDiscord = utils.splitmessage("Un mensaje largo", 2000);
```

El paquete incluye helpers locales para texto, codificación, contraseñas y segmentación de mensajes, además de integraciones opcionales con Some Random API. No crea ni administra un cliente de Discord. Las APIs externas requieren conexión a Internet y dependen de servicios de terceros.
