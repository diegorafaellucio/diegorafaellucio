import { mkdir, writeFile, readFile, access } from "node:fs/promises";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import App from "./.ssr/App.js";
import data from "./data/content.json" with { type: "json" };

const base = "https://diegorafaellucio.com/";
const pages = [
  {
    lang: "en",
    locale: "en_US",
    path: "",
    title: "Diego Rafael Lucio, PhD | Senior Machine Learning Engineer",
    description:
      "Explore Diego Rafael Lucio’s work in AI agents, computer vision and biometrics, from production ML systems to research published in Nature Communications.",
    job: "Senior Machine Learning Engineer",
  },
  {
    lang: "pt-BR",
    locale: "pt_BR",
    path: "pt-br/",
    title: "Diego Rafael Lucio, PhD | Engenheiro de Machine Learning",
    description:
      "Conheça os projetos de Diego Rafael Lucio em agentes de IA, visão computacional e biometria, sua experiência profissional e artigos na Nature Communications.",
    job: "Engenheiro sênior de machine learning",
  },
];
const template = await readFile("dist/index.html", "utf8");
const alternates = [...pages, { lang: "x-default", path: "" }]
  .map(
    (p) =>
      `<link rel="alternate" hreflang="${p.lang}" href="${base + p.path}">`,
  )
  .join("\n");
for (const page of pages) {
  const { lang, locale, path, title, description, job } = page;
  const url = base + path;
  const html = renderToString(createElement(App, { br: lang === "pt-BR" }));
  const assets = [...html.matchAll(/<img src="(\/[^"]+)"/g)].map((m) => m[1]);
  for (const src of assets) await access("dist" + src);
  const image = new URL(
    assets.find((src) => src.includes("/profile-")),
    base,
  ).href;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": base + "#website",
        url: base,
        name: data.about.name,
        inLanguage: ["en", "pt-BR"],
      },
      {
        "@type": "ProfilePage",
        "@id": url + "#profile",
        url,
        name: title,
        description,
        inLanguage: lang,
        isPartOf: { "@id": base + "#website" },
        mainEntity: { "@id": base + "#person" },
      },
      {
        "@type": "Person",
        "@id": base + "#person",
        name: data.about.name,
        url: base,
        image,
        jobTitle: job,
        honorificSuffix: "PhD",
        sameAs: data.about.quickLinks.map((link) =>
          link.href.replace("www.github.com", "github.com"),
        ),
        knowsAbout: [
          "Machine learning",
          "Computer vision",
          "Biometrics",
          "AI agents",
          "MLOps",
          "Retrieval-augmented generation",
        ],
        alumniOf: [
          "Universidade Federal do Paraná",
          "Universidade Estadual de Maringá",
          "Universidade Tecnológica Federal do Paraná",
        ].map((name) => ({ "@type": "CollegeOrUniversity", name })),
      },
    ],
  };
  const head = `<title>${title}</title>
<meta name="description" content="${description}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${url}">
${alternates}
<meta property="og:type" content="profile">
<meta property="og:site_name" content="Diego Rafael Lucio">
<meta property="og:locale" content="${locale}">
<meta property="og:locale:alternate" content="${pages.find((p) => p.lang !== lang).locale}">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${image}">
<meta property="og:image:width" content="400">
<meta property="og:image:height" content="400">
<meta property="og:image:alt" content="Diego Rafael Lucio">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${image}">
<meta name="twitter:image:alt" content="Diego Rafael Lucio">
<script type="application/ld+json">${JSON.stringify(schema).replaceAll("<", "\\u003c")}</script>`;
  const result = template
    .replace('<html lang="en">', `<html lang="${lang}">`)
    .replace(/<title>[\s\S]*?<\/title>/, () => head)
    .replace('<div id="root"></div>', () => `<div id="root">${html}</div>`);
  if (!result.includes("application/ld+json") || !result.includes("<h1>"))
    throw new Error("Check prerender placeholders");
  await mkdir("dist/" + path, { recursive: true });
  await writeFile("dist/" + path + "index.html", result);
}
await writeFile(
  "dist/robots.txt",
  `User-agent: *
Allow: /

Sitemap: ${base}sitemap.xml
`,
);
await writeFile(
  "dist/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url><loc>${base + p.path}</loc></url>`).join("\n")}
</urlset>
`,
);
