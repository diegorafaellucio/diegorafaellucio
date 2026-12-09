import React, { useState, useEffect } from "react";
import { hydrateRoot, createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import App from "./App";
import { base, pages } from "./locales";

function updateMetadata(br) {
  const page = pages[Number(br)];
  const url = base + page.path;
  document.documentElement.lang = page.lang;
  document.title = page.title;
  document.querySelector('link[rel="canonical"]')?.setAttribute("href", url);
  const meta = {
    description: page.description,
    "og:title": page.title,
    "twitter:title": page.title,
    "og:description": page.description,
    "twitter:description": page.description,
    "og:locale": page.locale,
    "og:locale:alternate": pages[Number(!br)].locale,
    "og:url": url,
  };
  for (const [name, content] of Object.entries(meta)) {
    document
      .querySelector(`meta[name="${name}"],meta[property="${name}"]`)
      ?.setAttribute("content", content);
  }
  const script = document.querySelector('script[type="application/ld+json"]');
  if (script) {
    const schema = JSON.parse(script.textContent);
    const graph = schema["@graph"];
    Object.assign(
      graph.find((x) => x["@type"] === "ProfilePage"),
      {
        "@id": url + "#profile",
        url,
        name: page.title,
        description: page.description,
        inLanguage: page.lang,
      },
    );
    graph.find((x) => x["@type"] === "Person").jobTitle = page.job;
    script.textContent = JSON.stringify(schema);
  }
}

function isPortuguese() {
  return location.pathname.startsWith("/pt-br/");
}

function Portfolio() {
  const [br, setBr] = useState(isPortuguese);
  useEffect(() => {
    const sync = () => {
      setBr(isPortuguese());
      updateMetadata(isPortuguese());
    };
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  function changeLanguage(event) {
    if (
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    // Anchor the visible content, not the last navigation hash. Translations can reflow the page.
    const y = window.scrollY;
    const atEnd = y + innerHeight >= document.documentElement.scrollHeight - 2;
    const edge =
      document.querySelector("header").getBoundingClientRect().bottom + 40;
    const anchor = Array.from(
      document.querySelectorAll(
        ".hero, .metrics, section, .card, .highlights, .career-timeline > li, .degree, .skills > div, .paper, footer",
      ),
    )
      .filter(
        (el) =>
          el.getClientRects().length && el.getBoundingClientRect().top <= edge,
      )
      .at(-1);
    const top = anchor?.getBoundingClientRect().top;
    history.replaceState(
      history.state,
      "",
      event.currentTarget.pathname + location.search + location.hash,
    );
    updateMetadata(!br);
    flushSync(() => setBr(!br));
    const delta = anchor?.isConnected
      ? anchor.getBoundingClientRect().top - top
      : 0;
    const target = atEnd
      ? document.documentElement.scrollHeight
      : window.scrollY + delta;
    window.scrollTo({ top: target, behavior: "instant" });
  }
  return <App br={br} onLanguageChange={changeLanguage} />;
}
const root = document.getElementById("root");
if (root.hasChildNodes()) hydrateRoot(root, <Portfolio />);
else {
  updateMetadata(isPortuguese());
  createRoot(root).render(<Portfolio />);
}
