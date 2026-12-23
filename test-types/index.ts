import utils = require("discord-utilities-js");

const chunks: string[] = utils.splitmessage("A bot response", 1800);
const dogImage: Promise<string> = utils.dog();
const pokemonData: Promise<utils.PokedexEntry> = utils.pokedex("pikachu");
const password: string = utils.password(24);
const version: string = utils.version();
const apiError = new utils.ApiError("Service unavailable", {
  statusCode: 503,
  cause: new Error("upstream"),
});
const statusCode: number | undefined = apiError.statusCode;
async function checkPokedexTypes() {
  const entry = await pokemonData;
  const entryName: string = entry.name;
  const species: string[] | null = entry.species;
  const sprite: string | null = entry.sprites.animated;
  void [entryName, species, sprite];
}
const publicExports = [
  utils.dog, utils.dogfact, utils.cat, utils.catfact, utils.fox, utils.foxfact,
  utils.bird, utils.birdfact, utils.panda, utils.pandafact, utils.redpanda,
  utils.redpandafact, utils.koala, utils.koalafact, utils.bear, utils.bearfact,
  utils.password, utils.fliptext, utils.splitmessage, utils.binary,
  utils.decodebinary, utils.eightball, utils.hug, utils.kiss, utils.wink,
  utils.pat, utils.pokedex, utils.base64, utils.decodebase64, utils.color,
  utils.gradientcolor, utils.gay, utils.glass, utils.wasted, utils.triggered,
  utils.pixelate, utils.sepia, utils.invert, utils.grayscale,
  utils.youtubecomment, utils.discordbottoken, utils.version, utils.ApiError,
];

void [
  chunks,
  dogImage,
  pokemonData,
  password,
  version,
  statusCode,
  publicExports,
  checkPokedexTypes,
];
