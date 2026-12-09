import React from "react";
import { hydrateRoot, createRoot } from "react-dom/client";
import App from "./App";
const root = document.getElementById("root");
const br = location.pathname.startsWith("/pt-br/");
document.documentElement.lang = br ? "pt-BR" : "en";
const app = <App br={br} />;
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
