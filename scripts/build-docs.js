"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { version } = require("../package.json");

const source = path.join(__dirname, "..", "docs");
const destination = path.join(__dirname, "..", "site-dist");

fs.rmSync(destination, { recursive: true, force: true });
fs.cpSync(source, destination, { recursive: true });

function injectVersion(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      injectVersion(entryPath);
    } else if (entry.name.endsWith(".html")) {
      const html = fs.readFileSync(entryPath, "utf8");
      fs.writeFileSync(entryPath, html.replaceAll("{{packageVersion}}", version));
    }
  }
}

injectVersion(destination);
