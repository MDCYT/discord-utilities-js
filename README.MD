# discord-utilities-js

Small, dependency-free utilities and current API helpers for Discord bots and Node.js projects.

[Read this documentation in Spanish](README.es.md).

## Requirements and installation

- Node.js 18 or newer.
- No runtime dependencies.

```sh
npm install discord-utilities-js
```

```js
const utils = require("discord-utilities-js");
```

## Local utilities

```js
utils.fliptext("Hello 🌎");                // "🌎 olleH"
utils.binary("Hello");                     // UTF-8 bytes as binary
utils.decodebinary("01001000 01101001");   // "Hi"
utils.base64("Hello 🌎");                  // UTF-8 Base64
utils.decodebase64("SGk=");               // "Hi"
utils.password(24);                       // secure random 24-character password
utils.eightball();                        // random answer
utils.bearfact();                         // local fact, no API request
utils.version();                          // package version
```

Passwords use Node.js's cryptographic random-number generator. Length must be an integer from 1 to 1024. Conversion helpers validate input and throw `TypeError` or `RangeError` instead of returning error messages as if they were results.

## Public API helpers

Animal images, facts, interactions, Pokémon data, and image effects use the current documented routes from [Some Random API](https://docs.some-random-api.com/). They do not require an API key, but do require an internet connection and depend on the service's availability.

```js
const dogImage = await utils.dog();
const catFact = await utils.catfact();
const foxFact = await utils.foxfact();
const pokemon = await utils.pokedex("pikachu");
const hugGif = await utils.hug();
```

Animal image and fact helpers are available for `dog`, `cat`, `fox`, `bird`, `panda`, `redpanda`, and `koala` (for example, `dog()` and `redpandafact()`). `bear()` returns an image from PlaceBear; `bearfact()` chooses from a small local list.

`gay`, `glass`, `wasted`, `triggered`, `pixelate`, `sepia`, `invert`, `grayscale`, `color`, and `youtubecomment` return image URLs from the API. `gradientcolor()` builds an SVG data URI locally; the consuming application must support data URIs. For example:

```js
const imageUrl = await utils.pixelate("https://example.com/avatar.png");
```

The source image must be publicly reachable; image effects expect PNG input. Parameters are encoded with `URLSearchParams`, so you do not need to encode the URL yourself.

## Errors

API calls reject their promises when the service returns an error or invalid JSON, or when a request times out (10 seconds). Handle these with `try/catch`:

```js
try {
  const image = await utils.dog();
} catch (error) {
  console.error(error.name, error.message, error.statusCode);
}
```

HTTP failures use the exported `utils.ApiError` class. Its `statusCode` property is available when the service returned an HTTP status. The package cannot guarantee the availability of external services.

## Compatibility and security

- `discordbottoken()` remains for compatibility but now returns an unmistakably fake placeholder; it does not generate or represent a valid Discord credential.
- `car()` and `meme()` were removed because their previous services have no current documented route that this package can rely on.
- `chatbot()` was not exported by the previous implementation and is not included.

## Development and publishing

```sh
npm ci
npm test
```

GitHub Actions runs tests on Node.js 18 and 24. Publishing runs after a GitHub Release is published, provided its tag (for example, `v0.5.0`) matches the version in `package.json`. The workflow uses npm Trusted Publishing (GitHub OIDC), so no long-lived npm token secret is required.
