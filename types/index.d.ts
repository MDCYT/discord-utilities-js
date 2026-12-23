declare class ApiError extends Error {
  readonly statusCode?: number;

  constructor(
    message: string,
    options?: {
      statusCode?: number;
      cause?: unknown;
    },
  );
}

declare const utils: {
  dog(): Promise<string>;
  dogfact(): Promise<string>;
  cat(): Promise<string>;
  catfact(): Promise<string>;
  fox(): Promise<string>;
  foxfact(): Promise<string>;
  bird(): Promise<string>;
  birdfact(): Promise<string>;
  panda(): Promise<string>;
  pandafact(): Promise<string>;
  redpanda(): Promise<string>;
  redpandafact(): Promise<string>;
  koala(): Promise<string>;
  koalafact(): Promise<string>;
  bear(): Promise<string>;
  bearfact(): string;
  password(length?: number | string): string;
  fliptext(text: string): string;
  splitmessage(text: string, limit?: number): string[];
  binary(text: string): string;
  decodebinary(binary: string): string;
  eightball(): string;
  hug(): Promise<string>;
  kiss(): Promise<string>;
  wink(): Promise<string>;
  pat(): Promise<string>;
  pokedex(pokemon: string): Promise<unknown>;
  base64(text: string): string;
  decodebase64(text: string): string;
  color(color: string): Promise<string>;
  gradientcolor(color: string): Promise<string>;
  gay(image: string): Promise<string>;
  glass(image: string): Promise<string>;
  wasted(image: string): Promise<string>;
  triggered(image: string): Promise<string>;
  pixelate(image: string): Promise<string>;
  sepia(image: string): Promise<string>;
  invert(image: string): Promise<string>;
  grayscale(image: string): Promise<string>;
  youtubecomment(comment: string, username: string, image: string): Promise<string>;
  discordbottoken(): Promise<string>;
  version(): string;
  ApiError: typeof ApiError;
};

export = utils;
