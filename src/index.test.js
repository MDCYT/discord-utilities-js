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

test("animal image and fact helpers use their documented routes", async (t) => {
  const routes = [
    ["dog", "/img/dog", "link"],
    ["dogfact", "/facts/dog", "fact"],
    ["cat", "/img/cat", "link"],
    ["catfact", "/facts/cat", "fact"],
    ["fox", "/img/fox", "link"],
    ["foxfact", "/facts/fox", "fact"],
    ["bird", "/img/bird", "link"],
    ["birdfact", "/facts/bird", "fact"],
    ["panda", "/img/panda", "link"],
    ["pandafact", "/facts/panda", "fact"],
    ["redpanda", "/img/red_panda", "link"],
    ["redpandafact", "/facts/red_panda", "fact"],
    ["koala", "/img/koala", "link"],
    ["koalafact", "/facts/koala", "fact"],
  ];
  mockFetch(t, async (url) => {
    const parsed = new URL(url);
    assert.equal(parsed.origin, "https://api.some-random-api.com");
    const [, route, field] = routes.find(([, expected]) => expected === parsed.pathname);
    return jsonResponse({ [field]: `${parsed.pathname} result` });
  });

  for (const [name, path] of routes) {
    assert.equal(await utils[name](), `${path} result`);
  }
});

test("interaction and image-effect helpers build the expected URLs", async (t) => {
  const image = "https://example.com/avatar.png?name=a%20b";
  const routes = [
    ["hug", "/animu/hug"],
    ["kiss", "/animu/kiss"],
    ["wink", "/animu/wink"],
    ["pat", "/animu/pat"],
  ];
  mockFetch(t, async (url) => {
    const parsed = new URL(url);
    const [, path] = routes.find(([, expected]) => expected === parsed.pathname);
    return jsonResponse({ link: `https://cdn.example${path}.gif` });
  });
  for (const [name, path] of routes) {
    assert.equal(await utils[name](), `https://cdn.example${path}.gif`);
  }

  const effects = [
    ["gay", "/canvas/overlay/gay"],
    ["glass", "/canvas/overlay/glass"],
    ["wasted", "/canvas/overlay/wasted"],
    ["triggered", "/canvas/overlay/triggered"],
    ["pixelate", "/canvas/filter/pixelate"],
    ["sepia", "/canvas/filter/sepia"],
    ["invert", "/canvas/filter/invert"],
    ["grayscale", "/canvas/filter/greyscale"],
  ];
  for (const [name, path] of effects) {
    const result = new URL(await utils[name](image));
    assert.equal(result.pathname, path);
    assert.equal(result.searchParams.get("avatar"), image);
  }
  await assert.rejects(utils.pixelate("not a URL"), TypeError);
});

test("YouTube comment and color helpers validate inputs and encode query values", async () => {
  const image = "https://example.com/a.png";
  const comment = "A comment & a question?";
  const youtube = new URL(await utils.youtubecomment(comment, "Bot User", image));
  assert.equal(youtube.pathname, "/canvas/misc/youtube-comment");
  assert.equal(youtube.searchParams.get("comment"), comment);
  assert.equal(youtube.searchParams.get("username"), "Bot User");
  assert.equal(youtube.searchParams.get("avatar"), image);
  await assert.rejects(utils.youtubecomment("", "Bot User", image), TypeError);
  await assert.rejects(utils.youtubecomment("Hello", "", image), TypeError);
  await assert.rejects(utils.youtubecomment("Hello", "Bot", "file:///avatar.png"), TypeError);

  const color = new URL(await utils.color("#00ff10"));
  assert.equal(color.pathname, "/canvas/colorviewer");
  assert.equal(color.searchParams.get("hex"), "00FF10");
  assert.match(await utils.gradientcolor("abcdef"), /^data:image\/svg\+xml,/);
  await assert.rejects(utils.color("zzzzzz"), TypeError);
  await assert.rejects(utils.gradientcolor("#abc"), TypeError);
});

test("pokedex passes the Pokemon name and returns the API payload", async (t) => {
  mockFetch(t, async (url) => {
    const parsed = new URL(url);
    assert.equal(parsed.pathname, "/pokemon/pokedex");
    assert.equal(parsed.searchParams.get("pokemon"), "pikachu");
    return jsonResponse({
      name: "pikachu",
      id: "025",
      type: ["Electric"],
      species: ["Mouse", "Pokémon"],
      abilities: ["Static", "Lightning Rod"],
      height: "0.4 m",
      weight: "6.0 kg",
      base_experience: "112",
      gender: ["50% male", "50% female"],
      egg_groups: ["Field", "Fairy"],
      stats: {
        hp: "35",
        attack: "55",
        defense: "40",
        sp_atk: "50",
        sp_def: "50",
        speed: "90",
        total: "320",
      },
      family: { evolutionStage: 1, evolutionLine: ["Pichu", "Pikachu", "Raichu"] },
      sprites: {
        normal: "https://example.com/pikachu.png",
        animated: null,
      },
      description: "An electric mouse Pokemon.",
      generation: "1",
    });
  });
  const result = await utils.pokedex(" pikachu ");
  assert.equal(result.name, "pikachu");
  assert.equal(result.id, "025");
  assert.deepEqual(result.type, ["Electric"]);
  assert.equal(result.sprites.animated, null);
  await assert.rejects(utils.pokedex("  "), TypeError);
  await assert.rejects(utils.pokedex(25), TypeError);
});

test("ApiError is exported and retains HTTP status information", async (t) => {
  assert.equal(new utils.ApiError("failed").name, "ApiError");
  mockFetch(t, async () => jsonResponse({ error: "Not found" }, 404));
  await assert.rejects(utils.pokedex("missingno"), (error) => {
    assert.ok(error instanceof utils.ApiError);
    assert.equal(error.statusCode, 404);
    assert.equal(error.message, "Not found");
    return true;
  });
});

test("API failures expose invalid JSON, timeout, and transport errors", async (t) => {
  mockFetch(t, async () => ({
    ok: true,
    status: 200,
    json: async () => {
      throw new SyntaxError("bad json");
    },
  }));
  await assert.rejects(utils.dog(), {
    name: "ApiError",
    message: "The API returned invalid JSON for /img/dog.",
    statusCode: 200,
  });

  const timeout = new Error("aborted");
  timeout.name = "AbortError";
  mockFetch(t, async () => {
    throw timeout;
  });
  await assert.rejects(utils.dog(), /timed out/);

  mockFetch(t, async () => {
    throw new Error("offline");
  });
  await assert.rejects(utils.dog(), /request failed for \/img\/dog/);
});

test("text, binary, and Base64 helpers handle UTF-8 and malformed values", () => {
  const text = "Hola, 🌎";
  assert.equal(utils.fliptext("A🌎B"), "B🌎A");
  assert.equal(utils.binary(text), "01001000 01101111 01101100 01100001 00101100 00100000 11110000 10011111 10001100 10001110");
  assert.equal(utils.decodebinary(utils.binary(text)), text);
  assert.equal(utils.decodebinary("  "), "");
  assert.equal(utils.base64(text), Buffer.from(text).toString("base64"));
  assert.equal(utils.decodebase64(utils.base64(text)), text);
  assert.equal(utils.decodebinary("11111111"), "\uFFFD");
  assert.throws(() => utils.fliptext(1), TypeError);
  assert.throws(() => utils.binary(null), TypeError);
  assert.throws(() => utils.decodebinary("101"), TypeError);
  assert.throws(() => utils.decodebase64("not base64!"), TypeError);
});

test("splitmessage preserves content, respects the limit, and avoids splitting surrogate pairs", () => {
  const text = `Hello 🌎 ${"x".repeat(12)}`;
  const chunks = utils.splitmessage(text, 5);
  assert.equal(chunks.join(""), text);
  assert.ok(chunks.every((chunk) => chunk.length <= 5));
  const emojiChunks = utils.splitmessage("🌎".repeat(1001));
  assert.ok(emojiChunks.every((chunk) => chunk.length <= 2000));
  assert.equal(emojiChunks.join(""), "🌎".repeat(1001));
  assert.deepEqual(utils.splitmessage(""), []);
  assert.deepEqual(utils.splitmessage("short"), ["short"]);
  assert.throws(() => utils.splitmessage(5), TypeError);
  assert.throws(() => utils.splitmessage("🌎", 1), RangeError);
  for (const limit of [0, 2001, 1.5, "20"]) {
    assert.throws(() => utils.splitmessage("text", limit), RangeError);
  }
});

test("password, eightball, and bear helpers follow their local contracts", async () => {
  assert.equal(utils.password(64).length, 64);
  assert.equal(utils.password("12").length, 12);
  assert.throws(() => utils.password(0), RangeError);
  assert.throws(() => utils.password("abc"), RangeError);
  assert.match(utils.eightball(), /.+/);
  assert.match(utils.bearfact(), /bear/i);
  assert.equal(await utils.bear(), "https://placebear.com/640/480");
});

test("package metadata, fake token helper, and complete export surface are available", async () => {
  const packageJson = require("../package.json");
  const expectedExports = [
    "dog", "dogfact", "cat", "catfact", "fox", "foxfact", "bird", "birdfact",
    "panda", "pandafact", "redpanda", "redpandafact", "koala", "koalafact",
    "bear", "bearfact", "password", "fliptext", "splitmessage", "binary",
    "decodebinary", "eightball", "hug", "kiss", "wink", "pat", "pokedex",
    "base64", "decodebase64", "color", "gradientcolor", "gay", "glass", "wasted",
    "triggered", "pixelate", "sepia", "invert", "grayscale", "youtubecomment",
    "discordbottoken", "version", "ApiError",
  ];
  assert.deepEqual(Object.keys(utils).sort(), expectedExports.sort());
  assert.equal(utils.version(), packageJson.version);
  assert.equal(packageJson.repository.url, "https://github.com/MDCYT/discord-utilities-js.git");
  assert.equal(packageJson.types, "types/index.d.ts");
  assert.equal(packageJson.exports["."].types, "./types/index.d.ts");
  const apiReference = require("node:fs").readFileSync(
    require("node:path").join(__dirname, "..", "docs", "api.html"),
    "utf8",
  );
  for (const name of expectedExports) {
    assert.ok(apiReference.includes(`${name}(`), `${name} is documented`);
  }
  assert.match(await utils.discordbottoken(), /^FAKE_DISCORD_TOKEN_DO_NOT_USE_/);
});
