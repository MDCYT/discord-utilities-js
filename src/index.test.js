"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const utils = require("./index");

function mockFetch(t, handler) {
  const originalFetch = global.fetch;
  global.fetch = handler;
  t.after(() => {
    global.fetch = originalFetch;
  });
}

function jsonResponse(data, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data,
  };
}

test("animal helpers use the current API host and extract the response field", async (t) => {
  mockFetch(t, async (url) => {
    assert.equal(new URL(url).origin, "https://api.some-random-api.com");
    if (new URL(url).pathname === "/img/dog") {
      return jsonResponse({ link: "https://images.example/dog.png" });
    }
    assert.equal(new URL(url).pathname, "/facts/cat");
    return jsonResponse({ fact: "Cats sleep a lot." });
  });

  assert.equal(await utils.dog(), "https://images.example/dog.png");
  assert.equal(await utils.catfact(), "Cats sleep a lot.");
});

test("API error type is exported for callers", () => {
  assert.equal(new utils.ApiError("failed").name, "ApiError");
});

test("API errors remain visible and include their HTTP status", async (t) => {
  mockFetch(t, async () => jsonResponse({ error: "Not found" }, 404));

  await assert.rejects(utils.pokedex("not-a-pokemon"), (error) => {
    assert.equal(error.name, "ApiError");
    assert.equal(error.statusCode, 404);
    assert.equal(error.message, "Not found");
    return true;
  });
});

test("text and binary helpers preserve Unicode and reject malformed input", () => {
  const text = "Hola, 🌎";
  assert.equal(utils.fliptext("A🌎B"), "B🌎A");
  assert.equal(utils.decodebinary(utils.binary(text)), text);
  assert.equal(utils.decodebase64(utils.base64(text)), text);
  assert.throws(() => utils.decodebinary("102"), TypeError);
  assert.throws(() => utils.decodebase64("not base64!"), TypeError);
});

test("password generation validates length and uses the requested size", () => {
  assert.equal(utils.password(64).length, 64);
  assert.equal(utils.password("12").length, 12);
  assert.throws(() => utils.password(0), RangeError);
  assert.throws(() => utils.password("abc"), RangeError);
});

test("image helpers validate and correctly encode URLs", async () => {
  const source = "https://example.com/avatar.png?name=a%20b";
  const result = new URL(await utils.pixelate(source));
  assert.equal(result.origin, "https://api.some-random-api.com");
  assert.equal(result.pathname, "/canvas/filter/pixelate");
  assert.equal(result.searchParams.get("avatar"), source);
  await assert.rejects(utils.pixelate("not a URL"), TypeError);
});

test("color helpers reject malformed values and return usable outputs", async () => {
  const image = new URL(await utils.color("#00ff10"));
  assert.equal(image.pathname, "/canvas/colorviewer");
  assert.equal(image.searchParams.get("hex"), "00FF10");
  assert.match(await utils.gradientcolor("abcdef"), /^data:image\/svg\+xml,/);
  await assert.rejects(utils.color("zzzzzz"), TypeError);
});

test("fake token helper never returns a token-shaped credential", async () => {
  assert.match(await utils.discordbottoken(), /^FAKE_DISCORD_TOKEN_DO_NOT_USE_/);
});

test("package metadata and offline bear fact are available", () => {
  assert.equal(utils.version(), require("../package.json").version);
  assert.match(utils.bearfact(), /bear/i);
});
