"use strict";

const API_BASE_URL = "https://api.some-random-api.com";
const REQUEST_TIMEOUT_MS = 10_000;

class ApiError extends Error {
  constructor(message, options = {}) {
    super(message, options.cause ? { cause: options.cause } : undefined);
    this.name = "ApiError";
    if (options.statusCode !== undefined) {
      this.statusCode = options.statusCode;
    }
  }
}

function apiUrl(path, parameters = {}) {
  const url = new URL(path, API_BASE_URL);
  for (const [key, value] of Object.entries(parameters)) {
    if (value !== undefined && value !== null) {
      url.searchParams.set(key, String(value));
    }
  }
  return url;
}

async function requestJson(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      headers: { accept: "application/json" },
      signal: controller.signal,
    });

    let data;
    try {
      data = await response.json();
    } catch (error) {
      throw new ApiError(`The API returned invalid JSON for ${url.pathname}.`, {
        cause: error,
        statusCode: response.status,
      });
    }

    if (!response.ok) {
      const message =
        data && typeof data.error === "string"
          ? data.error
          : `The API request failed with status ${response.status}.`;
      throw new ApiError(message, { statusCode: response.status });
    }

    if (data && typeof data.error === "string") {
      throw new ApiError(data.error, { statusCode: response.status });
    }

    return data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    if (error.name === "AbortError") {
      throw new ApiError(`The API request timed out for ${url.pathname}.`, {
        cause: error,
      });
    }
    throw new ApiError(`The API request failed for ${url.pathname}.`, {
      cause: error,
    });
  } finally {
    clearTimeout(timeout);
  }
}

module.exports = { ApiError, apiUrl, requestJson };
