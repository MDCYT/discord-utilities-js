"use strict";

const { randomInt, randomUUID } = require("node:crypto");
const { ApiError, apiUrl, requestJson } = require("./http");
const { version } = require("../package.json");

const ANIMALS = {
  dog: "dog",
  cat: "cat",
  fox: "fox",
  bird: "bird",
  panda: "panda",
  redpanda: "red_panda",
  koala: "koala",
};

const FACTS = {
  dog: "dog",
  cat: "cat",
  fox: "fox",
  bird: "bird",
  panda: "panda",
  redpanda: "red_panda",
  koala: "koala",
};

const BEAR_FACTS = [
  "Polar bears have black skin beneath their white-looking fur.",
  "A bear's sense of smell is exceptionally strong and helps it find food.",
  "Most bears can climb trees, though ability varies by species.",
];

const PASSWORD_CHARACTERS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789*!@#$%^&/().,?[]{}";

function requireString(value, name) {
  if (typeof value !== "string") {
    throw new TypeError(`${name} must be a string.`);
  }
  return value;
}

function requireImageUrl(value) {
  requireString(value, "image");
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new TypeError("image must be a valid HTTP or HTTPS URL.");
  }
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) {
    throw new TypeError("image must be a valid HTTP or HTTPS URL.");
  }
  return url.toString();
}

function randomPassword(length = 8) {
  if (typeof length === "string" && /^\d+$/.test(length)) {
    length = Number(length);
  }
  if (!Number.isSafeInteger(length) || length < 1 || length > 1024) {
    throw new RangeError("Password length must be an integer from 1 to 1024.");
  }

  return Array.from({ length }, () =>
    PASSWORD_CHARACTERS.charAt(randomInt(PASSWORD_CHARACTERS.length)),
  ).join("");
}

function encodeBinary(text) {
  requireString(text, "text");
  return Array.from(Buffer.from(text, "utf8"), (byte) =>
    byte.toString(2).padStart(8, "0"),
  ).join(" ");
}

function decodeBinary(binary) {
  requireString(binary, "binary");
  if (binary.trim() === "") {
    return "";
  }

  const bytes = binary.trim().split(/\s+/).map((part) => {
    if (!/^[01]{8}$/.test(part)) {
      throw new TypeError("Binary input must contain 8-bit bytes separated by spaces.");
    }
    return Number.parseInt(part, 2);
  });
  return Buffer.from(bytes).toString("utf8");
}

function encodeBase64(text) {
  requireString(text, "text");
  return Buffer.from(text, "utf8").toString("base64");
}

function decodeBase64(text) {
  requireString(text, "text");
  if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(text)) {
    throw new TypeError("Input must be valid standard Base64.");
  }
  return Buffer.from(text, "base64").toString("utf8");
}

function imageEffect(path, image) {
  return apiUrl(path, { avatar: requireImageUrl(image) }).toString();
}

function animalImage(animal) {
  return async function getAnimalImage() {
    const data = await requestJson(apiUrl(`/img/${ANIMALS[animal]}`));
    if (!data || typeof data.link !== "string") {
      throw new TypeError(`The animal API returned no image for ${animal}.`);
    }
    return data.link;
  };
}

function animalFact(animal) {
  return async function getAnimalFact() {
    const data = await requestJson(apiUrl(`/facts/${FACTS[animal]}`));
    if (!data || typeof data.fact !== "string") {
      throw new TypeError(`The animal API returned no fact for ${animal}.`);
    }
    return data.fact;
  };
}

async function apiLink(path) {
  const data = await requestJson(apiUrl(path));
  if (!data || typeof data.link !== "string") {
    throw new TypeError(`The API returned no image for ${path}.`);
  }
  return data.link;
}

function hexColor(value) {
  requireString(value, "color");
  const color = value.replace(/^#/, "");
  if (!/^[\da-fA-F]{6}$/.test(color)) {
    throw new TypeError("color must be a 6-digit hexadecimal value.");
  }
  return color.toUpperCase();
}

function splitMessage(text, limit = 2000) {
  requireString(text, "text");
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > 2000) {
    throw new RangeError("Message limit must be an integer from 1 to 2000.");
  }
  if (text === "") {
    return [];
  }

  const chunks = [];
  let chunk = "";
  for (const character of text) {
    if (character.length > limit) {
      throw new RangeError("Message limit must fit each Unicode code point.");
    }
    if (chunk.length + character.length > limit) {
      chunks.push(chunk);
      chunk = "";
    }
    chunk += character;
  }
  if (chunk !== "") {
    chunks.push(chunk);
  }
  return chunks;
}

const api = {
  dog: animalImage("dog"),
  dogfact: animalFact("dog"),
  cat: animalImage("cat"),
  catfact: animalFact("cat"),
  fox: animalImage("fox"),
  foxfact: animalFact("fox"),
  bird: animalImage("bird"),
  birdfact: animalFact("bird"),
  panda: animalImage("panda"),
  pandafact: animalFact("panda"),
  redpanda: animalImage("redpanda"),
  redpandafact: animalFact("redpanda"),
  koala: animalImage("koala"),
  koalafact: animalFact("koala"),
  bear: async () => "https://placebear.com/640/480",
  bearfact: () => BEAR_FACTS[randomInt(BEAR_FACTS.length)],
  password: randomPassword,
  fliptext(text) {
    return Array.from(requireString(text, "text")).reverse().join("");
  },
  splitmessage: splitMessage,
  binary: encodeBinary,
  decodebinary: decodeBinary,
  eightball() {
    const answers = [
      "It is certain",
      "It is decidedly so",
      "Without a doubt",
      "Yes, definitely",
      "You may rely on it",
      "As I see it, yes",
      "Most likely",
      "Outlook good",
      "Yes",
      "Signs point to yes",
      "Reply hazy, try again",
      "Ask again later",
      "Better not tell you now",
      "Cannot predict now",
      "Concentrate and ask again",
      "Don't count on it",
      "My reply is no",
      "My sources say no",
      "Outlook not so good",
      "Very doubtful",
    ];
    return answers[randomInt(answers.length)];
  },
  hug: () => apiLink("/animu/hug"),
  kiss: () => apiLink("/animu/kiss"),
  wink: () => apiLink("/animu/wink"),
  pat: () => apiLink("/animu/pat"),
  pokedex: async (pokemon) => {
    requireString(pokemon, "pokemon");
    if (!pokemon.trim()) {
      throw new TypeError("pokemon must not be empty.");
    }
    return requestJson(apiUrl("/pokemon/pokedex", { pokemon: pokemon.trim() }));
  },
  base64: encodeBase64,
  decodebase64: decodeBase64,
  color: async (color) => {
    const hex = hexColor(color);
    return apiUrl("/canvas/colorviewer", { hex }).toString();
  },
  gradientcolor: async (color) => {
    const hex = hexColor(color);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="200"><defs><linearGradient id="g"><stop stop-color="#${hex}"/><stop offset="1" stop-color="#ffffff"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`;
    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
  },
  gay: async (image) => imageEffect("/canvas/overlay/gay", image),
  glass: async (image) => imageEffect("/canvas/overlay/glass", image),
  wasted: async (image) => imageEffect("/canvas/overlay/wasted", image),
  triggered: async (image) => imageEffect("/canvas/overlay/triggered", image),
  pixelate: async (image) => imageEffect("/canvas/filter/pixelate", image),
  sepia: async (image) => imageEffect("/canvas/filter/sepia", image),
  invert: async (image) => imageEffect("/canvas/filter/invert", image),
  grayscale: async (image) => imageEffect("/canvas/filter/greyscale", image),
  youtubecomment: async (comment, username, image) => {
    requireString(comment, "comment");
    requireString(username, "username");
    if (!comment.trim() || !username.trim()) {
      throw new TypeError("comment and username must not be empty.");
    }
    return apiUrl("/canvas/misc/youtube-comment", {
      comment,
      username,
      avatar: requireImageUrl(image),
    }).toString();
  },
  discordbottoken: async () => `FAKE_DISCORD_TOKEN_DO_NOT_USE_${randomUUID()}`,
  version: () => version,
};

api.ApiError = ApiError;

module.exports = api;
