# discord-utilities-js

Small Node.js utilities and API helpers for Discord bots. Requires Node.js 18 or newer, has no runtime dependencies, and includes TypeScript declarations.

**Install:** `npm install discord-utilities-js`

**Start here:** [Developer documentation](https://mdcyt.github.io/discord-utilities-js/) · [API reference](https://mdcyt.github.io/discord-utilities-js/api.html) · [Documentación en español](https://mdcyt.github.io/discord-utilities-js/es/)

```js
const utils = require("discord-utilities-js");

const image = await utils.dog();
const discordSizedChunks = utils.splitmessage("A long message", 2000);
```

The package provides local text, encoding, password, and message-splitting helpers alongside optional Some Random API integrations. It does not create or manage a Discord client. External API usage requires an internet connection and depends on third-party availability.
