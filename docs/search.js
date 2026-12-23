"use strict";

const searchInput = document.getElementById("doc-search");
const searchResults = document.getElementById("search-results");
const pageToc = document.getElementById("page-toc");
const pages = ["./index.html", "./quick-start.html", "./discordjs.html", "./api.html"];

function normalize(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function buildPageContents() {
  if (!pageToc) return;

  for (const section of document.querySelectorAll("main section[id]")) {
    const heading = section.querySelector("h2");
    if (!heading) continue;

    const link = document.createElement("a");
    link.href = `#${section.id}`;
    link.textContent = heading.textContent.trim();
    pageToc.append(link);
  }
}

function makeSearchIndex() {
  return Promise.all(
    pages.map(async (page) => {
      const response = await fetch(page);
      if (!response.ok) {
        throw new Error(`Could not load documentation page ${page}: ${response.status}`);
      }

      const source = new DOMParser().parseFromString(await response.text(), "text/html");
      const entries = [];
      for (const section of source.querySelectorAll("main section[id]")) {
        const heading = section.querySelector("h2");
        if (!heading) continue;

        const sectionUrl = new URL(`${page}#${section.id}`, window.location.href).href;
        const title = heading.textContent.trim();
        entries.push({
          title,
          text: section.textContent,
          url: sectionUrl,
        });

        for (const row of section.querySelectorAll("tbody tr")) {
          const rowTitle = row.cells[0]?.textContent.trim();
          if (!rowTitle) continue;
          entries.push({
            title: `${rowTitle} · ${title}`,
            text: row.textContent,
            url: sectionUrl,
          });
        }
      }
      return entries;
    }),
  ).then((groups) => groups.flat());
}

function showResults(items) {
  searchResults.replaceChildren();

  if (!items.length) {
    const empty = document.createElement("p");
    empty.className = "search-empty";
    empty.textContent = "No matching documentation found.";
    searchResults.append(empty);
    searchResults.hidden = false;
    return;
  }

  for (const item of items) {
    const link = document.createElement("a");
    link.href = item.url;
    link.setAttribute("role", "option");

    const title = document.createElement("strong");
    title.textContent = item.title;
    const excerpt = document.createElement("span");
    excerpt.textContent = item.text.replace(/\s+/g, " ").trim().slice(0, 150);
    link.append(title, excerpt);
    searchResults.append(link);
  }
  searchResults.hidden = false;
}

buildPageContents();

if (searchInput && searchResults) {
  let indexPromise;

  searchInput.addEventListener("input", async () => {
    const query = normalize(searchInput.value);
    if (query.length < 2) {
      searchResults.hidden = true;
      searchResults.replaceChildren();
      return;
    }

    try {
      indexPromise ||= makeSearchIndex();
      const index = await indexPromise;
      if (normalize(searchInput.value) !== query) return;
      const matches = index
        .filter((item) => normalize(`${item.title} ${item.text}`).includes(query))
        .slice(0, 12);
      showResults(matches);
    } catch (error) {
      console.error("Documentation search failed:", error);
      searchResults.replaceChildren();
      const status = document.createElement("p");
      status.className = "search-empty";
      status.textContent = "Search could not load the documentation pages.";
      searchResults.append(status);
      searchResults.hidden = false;
    }
  });

  searchInput.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      searchResults.hidden = true;
      searchInput.blur();
    }
  });

  document.addEventListener("click", (event) => {
    if (!searchResults.contains(event.target) && event.target !== searchInput) {
      searchResults.hidden = true;
    }
  });
}
