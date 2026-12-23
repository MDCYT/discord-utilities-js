declare namespace utils {
  class ApiError extends Error {
    readonly statusCode?: number;

    constructor(
      message: string,
      options?: {
        statusCode?: number;
        cause?: unknown;
      },
    );
  }

  interface PokedexEntry {
    name: string;
    id: string;
    type: string[];
    species: string[] | null;
    abilities: string[];
    height: string;
    weight: string;
    base_experience: string | null;
    gender: string[];
    egg_groups: string[];
    stats: {
      hp: string;
      attack: string;
      defense: string;
      sp_atk: string;
      sp_def: string;
      speed: string;
      total: string;
    };
    family: {
      evolutionStage: number;
      evolutionLine: string[];
    };
    sprites: {
      normal: string | null;
      animated: string | null;
    };
    description: string | null;
    generation: string;
  }

  function dog(): Promise<string>;
  function dogfact(): Promise<string>;
  function cat(): Promise<string>;
  function catfact(): Promise<string>;
  function fox(): Promise<string>;
  function foxfact(): Promise<string>;
  function bird(): Promise<string>;
  function birdfact(): Promise<string>;
  function panda(): Promise<string>;
  function pandafact(): Promise<string>;
  function redpanda(): Promise<string>;
  function redpandafact(): Promise<string>;
  function koala(): Promise<string>;
  function koalafact(): Promise<string>;
  function bear(): Promise<string>;
  function bearfact(): string;
  function password(length?: number | string): string;
  function fliptext(text: string): string;
  function splitmessage(text: string, limit?: number): string[];
  function binary(text: string): string;
  function decodebinary(binary: string): string;
  function eightball(): string;
  function hug(): Promise<string>;
  function kiss(): Promise<string>;
  function wink(): Promise<string>;
  function pat(): Promise<string>;
  function pokedex(pokemon: string): Promise<PokedexEntry>;
  function base64(text: string): string;
  function decodebase64(text: string): string;
  function color(color: string): Promise<string>;
  function gradientcolor(color: string): Promise<string>;
  function gay(image: string): Promise<string>;
  function glass(image: string): Promise<string>;
  function wasted(image: string): Promise<string>;
  function triggered(image: string): Promise<string>;
  function pixelate(image: string): Promise<string>;
  function sepia(image: string): Promise<string>;
  function invert(image: string): Promise<string>;
  function grayscale(image: string): Promise<string>;
  function youtubecomment(
    comment: string,
    username: string,
    image: string,
  ): Promise<string>;
  function discordbottoken(): Promise<string>;
  function version(): string;
}

export = utils;
