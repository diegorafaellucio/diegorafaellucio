import React, { useState, useEffect, useRef } from "react";
import Timeline from "./Timeline";
import {
  CodeXml,
  ArrowUpRight,
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  GraduationCap,
  Menu,
  X,
  Search,
  Plus,
  Pause,
  Play,
  Move,
  MapPin,
  Download,
  Globe2,
  Sun,
  Moon,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import { faGithub, faLinkedin } from "@fortawesome/free-brands-svg-icons";
import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/manrope/index.css";
import "./style.css";
import data from "../data/content.json";
import pt from "../data/pt.json";
import portrait from "../img/profile.jpg";
import Highlights from "./Highlights";
import Sculpture from "./Sculpture";
import { projects } from "./projects";

const { about, sections } = data;
const { email, phone, phoneHref } = about.details;
const scholar = about.quickLinks[2].href;
const papers = [
  ...new Map(
    sections.publications
      .filter((p) => !p.venue.startsWith("(vol "))
      .slice()
      .reverse()
      .map((p) => [p.title.toLowerCase(), p]),
  ).values(),
].reverse();
papers.sort((a, b) => b.year - a.year);
function Socials() {
  return (
    <div className="socials">
      {about.quickLinks.map(({ href, label }, i) => {
        const [w, h, , , path] = [faGithub, faLinkedin][i]?.icon ?? [];
        return (
          <a
            key={label}
            href={href.replace("www.github", "github")}
            target="_blank"
            rel="noreferrer"
            aria-label={label}
            title={label}
          >
            {i === 2 ? (
              <GraduationCap size={26} />
            ) : (
              <svg
                width="21"
                height="21"
                viewBox={`0 0 ${w} ${h}`}
                fill="currentColor"
              >
                <path d={path} />
              </svg>
            )}
          </a>
        );
      })}
    </div>
  );
}
function Artwork({ t, dark }) {
  const [paused, set] = useState(true);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => set(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return (
    <div className="art">
      <div
        className="field"
        role="img"
        aria-label={t(
          "An interactive iris made of blue and violet particles",
          "Íris interativa feita de partículas azuis e violetas",
        )}
      >
        <Sculpture paused={paused} dark={dark} />
      </div>
      <div className="caption">
        <Move size={14} />
        {t("Drag to rotate", "Arraste para girar")}
        <button
          className="round"
          onClick={() => set(!paused)}
          aria-label={
            paused
              ? t("Play animation", "Iniciar animação")
              : t("Pause animation", "Pausar animação")
          }
        >
          {paused ? <Play size={14} /> : <Pause size={14} />}
        </button>
      </div>
    </div>
  );
}
function Metrics({ t }) {
  const metrics = [
    [
      "10+",
      t("Years in software engineering", "Anos em engenharia de software"),
    ],
    [
      t("5M+", "5 mi+"),
      t("Biometric requests per month", "Requisições de biometria por mês"),
    ],
    [
      t("99.9%", "99,9%"),
      t("Biometric platform uptime", "Disponibilidade da plataforma"),
    ],
    ["73%", t("Lower API latency", "Redução da latência da API")],
  ];
  return (
    <dl
      className="metrics"
      aria-label={t("Career in numbers", "Carreira em números")}
    >
      {metrics.map(([n, label]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{n}</dd>
        </div>
      ))}
    </dl>
  );
}
function Work({ t }) {
  const [active, select] = useState(null);
  const dialog = useRef(null);
  const projectBody = useRef(null);
  const [group, setGroup] = useState("all");
  const filters = [
    ["all", t("All", "Todos")],
    ["vision", t("Computer vision", "Visão computacional")],
    ["gen", t("Generative AI", "IA generativa")],
    ["systems", t("Software & data", "Software e dados")],
    ["research", t("Research", "Pesquisa")],
  ];
  const all = projects(t);
  const list = all.filter((p) => group === "all" || p.group === group);
  const sample = all.find((p) => p.link.startsWith("https://github.com/"));
  const item = list[active];
  function step(delta) {
    select((i) => (i + delta + list.length) % list.length);
    projectBody.current.scrollTop = 0;
  }
  return (
    <section id="work">
      <h2>{t("Selected work", "Projetos em destaque")}</h2>
      <div
        className="work-filters"
        role="group"
        aria-label={t("Filter projects", "Filtrar projetos")}
      >
        {filters.map(([key, label]) => (
          <button
            key={key}
            aria-pressed={key === group}
            onClick={() => setGroup(key)}
          >
            {label}{" "}
            <span>
              {key === "all"
                ? all.length
                : all.filter((p) => p.group === key).length}
            </span>
          </button>
        ))}
      </div>
      <div className="cards">
        {list.map((p, i) => (
          <button
            className="card"
            aria-haspopup="dialog"
            key={p.image}
            onClick={() => {
              select(i);
              dialog.current.showModal();
            }}
          >
            <span className="thumb">
              <img
                src={p.image}
                alt=""
                width="900"
                height="600"
                loading="lazy"
                decoding="async"
              />
              <span className="open">
                <ArrowUpRight size={21} />
              </span>
            </span>
            <small>{p.category}</small>
            <strong>{p.title}</strong>
            <span className="project-summary">{p.summary}</span>
          </button>
        ))}
      </div>
      <div className="code-samples">
        <strong>
          <CodeXml size={21} />
          {t("Public code", "Código público")}
        </strong>
        <a href={sample.link}>
          {sample.title} <ArrowUpRight size={16} />
        </a>
        <a href="https://github.com/diegorafaellucio/diegorafaellucio">
          {t("This portfolio in React", "Este portfólio em React")}{" "}
          <ArrowUpRight size={16} />
        </a>
      </div>
      <dialog
        ref={dialog}
        aria-labelledby="project-title"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        onClose={() => select(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current.close();
        }}
      >
        {item && (
          <>
            <button
              className="close round"
              aria-label={t("Close", "Fechar")}
              onClick={() => dialog.current.close()}
            >
              <X />
            </button>
            <article
              ref={projectBody}
              tabIndex={0}
              aria-labelledby="project-title"
            >
              <img src={item.image} alt="" />
              <div>
                <small>{item.org}</small>
                <h2 aria-live="polite" id="project-title">
                  {item.title}
                </h2>
                <p>{item.body}</p>
                {item.outcome && (
                  <p className="result">
                    <strong>{t("Result", "Resultado")}</strong> {item.outcome}
                  </p>
                )}
                <div className="tags">
                  {item.tags.map((s) => (
                    <span key={s}>{s}</span>
                  ))}
                </div>
                <a
                  className="more"
                  href={item.link}
                  onClick={() => dialog.current.close()}
                >
                  {item.label}
                  <ArrowUpRight size={17} />
                </a>
              </div>
            </article>
            <div className="pager">
              <button onClick={() => step(-1)}>
                <ArrowLeft size={17} />
                {t("Previous", "Anterior")}
              </button>
              <span>
                {active + 1} / {list.length}
              </span>
              <button onClick={() => step(1)}>
                {t("Next", "Próximo")}
                <ArrowRight size={17} />
              </button>
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
function History({ t, br }) {
  const { experience, education } = br ? pt : sections;
  return (
    <section id="experience">
      <h2>{t("Experience", "Experiência")}</h2>
      <Timeline experience={experience} t={t} />
      <h3>{t("Education", "Formação")}</h3>
      {education.map((e) => (
        <div className="degree" key={e.period}>
          <span className="period">{e.period}</span>
          <div>
            <strong>{e.title}</strong>
            <p>{e.desc}</p>
          </div>
        </div>
      ))}
      <h3>{t("Technical skills", "Competências técnicas")}</h3>
      <div className="skills">
        <div>
          <strong>
            {t("Generative AI & agents", "IA generativa e agentes")}
          </strong>
          <p>
            GPT-4 · Claude · LangChain · LlamaIndex · RAG ·{" "}
            {t("Vector search", "Busca vetorial")}
          </p>
        </div>
        <div>
          <strong>{t("Computer vision", "Visão computacional")}</strong>
          <p>
            {t(
              "Biometrics · Facial recognition · Segmentation · OCR",
              "Biometria · Reconhecimento facial · Segmentação · OCR",
            )}
          </p>
        </div>
        <div>
          <strong>MLOps</strong>
          <p>
            {t(
              "Model serving · Monitoring · Inference optimization",
              "Implantação de modelos · Monitoramento · Otimização de inferência",
            )}
          </p>
        </div>
        {sections.skills.map((s, i) => (
          <div key={s.group}>
            <strong>{br ? pt.skillGroups[i] : s.group}</strong>
            <p>{s.items.map((x) => x.label).join(" · ")}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
function Research({ t }) {
  const [q, query] = useState(""),
    [year, setYear] = useState("");
  const filtered = papers.filter(
    (p) =>
      (!year || p.year === year) &&
      (p.title + " " + p.venue).toLowerCase().includes(q.trim().toLowerCase()),
  );
  const paper = (p) => (
    <a
      className="paper"
      key={p.title}
      href={
        "https://scholar.google.com/scholar?q=" + encodeURIComponent(p.title)
      }
      target="_blank"
      rel="noreferrer"
    >
      <span className="period">{p.year}</span>
      <div>
        <strong>{p.title}</strong>
        {p.venue !== "—" && <p>{p.venue}</p>}
      </div>
      <ArrowUpRight size={21} />
    </a>
  );
  return (
    <section id="research">
      <div className="row">
        <h2>{t("Publications", "Publicações")}</h2>
        <a href={scholar} className="more">
          Google Scholar <ArrowUpRight size={18} />
        </a>
      </div>
      <div className="filters">
        <label>
          <Search size={19} />
          <input
            type="search"
            aria-label={t("Search publications", "Buscar publicações")}
            placeholder={t(
              "Search by title or journal",
              "Buscar por título ou revista",
            )}
            value={q}
            onChange={(e) => {
              query(e.target.value);
            }}
          />
        </label>
        <select
          aria-label={t("Year", "Ano")}
          value={year}
          onChange={(e) => {
            setYear(e.target.value);
          }}
        >
          <option value="">{t("All years", "Todos os anos")}</option>
          {[...new Set(papers.map((p) => p.year))].map((y) => (
            <option key={y}>{y}</option>
          ))}
        </select>
      </div>
      {filtered.slice(0, 4).map(paper)}
      {!filtered.length && (
        <p role="status">
          {t(
            "No matches. Try another title or year.",
            "Nenhum resultado. Tente outro título ou ano.",
          )}
        </p>
      )}
      {filtered.length > 4 && (
        <details className="more-papers" key={q + year}>
          <summary className="more">
            <Plus size={17} />
            <span>
              {t("All results", "Todos os resultados")} ({filtered.length})
            </span>
          </summary>
          {filtered.slice(4).map(paper)}
        </details>
      )}
    </section>
  );
}
function Contact({ t }) {
  const [status, setStatus] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus(t("Copied", "Copiado"));
    } catch {
      setStatus(
        t("Select the email to copy it", "Selecione o e-mail para copiar"),
      );
    }
    setTimeout(() => setStatus(""), 2400);
  }
  return (
    <footer id="contact">
      <div className="wrap">
        <h2>{t("Get in touch", "Entre em contato")}</h2>
        <div className="email">
          <a href={"mailto:" + email}>{email}</a>
          <button
            className="round"
            aria-label={t("Copy email", "Copiar e-mail")}
            onClick={copy}
          >
            {status ? <Check size={17} /> : <Copy size={17} />}
          </button>
          <span role="status">{status}</span>
        </div>
        <a href={phoneHref}>{phone}</a>
        <div className="row">
          <Socials />
          <a href="#top">
            {t("Back to top", "Voltar ao topo")}
            <ArrowUp size={16} />
          </a>
        </div>
      </div>
    </footer>
  );
}
export default function App({ br, onLanguageChange }) {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    setDark(document.documentElement.dataset.theme === "dark");
  }, []);
  function switchTheme() {
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("portfolio-theme", next);
    setDark(!dark);
  }
  const [menu, toggle] = useState(false);
  const t = (en, pt) => (br ? pt : en);

  const links = [
    ["top", t("About", "Sobre")],
    ["work", t("Work", "Projetos")],
    ["experience", t("Experience", "Experiência")],
    ["research", t("Research", "Pesquisa")],
  ];
  return (
    <div id="top">
      <header>
        <div className="wrap bar">
          <a href="#top" className="brand" onClick={() => toggle(false)}>
            <img src="/mark.svg" alt="" />
            Diego Lucio
          </a>
          <nav className={menu ? "visible" : ""}>
            {links.map(([id, label]) => (
              <a key={id} href={"#" + id} onClick={() => toggle(false)}>
                {label}
              </a>
            ))}
          </nav>
          <div className="actions">
            <button
              className="theme"
              aria-label={
                dark
                  ? t("Use light theme", "Usar tema claro")
                  : t("Use dark theme", "Usar tema escuro")
              }
              onClick={switchTheme}
            >
              {dark ? <Sun size={19} /> : <Moon size={19} />}
            </button>
            <a
              className="lang"
              href={br ? "/" : "/pt-br/"}
              hrefLang={br ? "en" : "pt-BR"}
              lang={br ? "en" : "pt-BR"}
              aria-label={t("Mudar para português", "Switch to English")}
              onClick={onLanguageChange}
            >
              <Globe2 size={16} />
              {br ? "EN" : "PT"}
            </a>
            <a
              className="button dark"
              href="#contact"
              onClick={() => toggle(false)}
            >
              {t("Contact", "Contato")}
              <ArrowUpRight size={17} />
            </a>
            <button
              className="menu"
              aria-expanded={menu}
              aria-label="Menu"
              onClick={() => toggle(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        <div className="hero">
          <div className="intro">
            <div className="location">
              <img
                src={portrait}
                alt={about.name}
                width="400"
                height="400"
                fetchPriority="high"
              />
              <div className="location-copy">
                <span>
                  <MapPin size={15} />
                  Maringá, {t("Brazil", "Brasil")} · UTC−3
                </span>
                <span>
                  <Globe2 size={15} />
                  {t(
                    "Remote work with international teams",
                    "Trabalho remoto com equipes internacionais",
                  )}
                </span>
              </div>
            </div>
            <h1>
              Diego Rafael <br />
              Lucio<span>.</span>
            </h1>
            <p className="role">
              {t(
                "Senior AI Engineer · PhD in Computer Science",
                "Engenheiro sênior de IA · Doutor em Computação",
              )}
            </p>
            <p>
              {t(
                "I turn AI research into production systems that handle millions of requests. I build LLM agents, document search tools with RAG, and computer vision systems for biometrics and industry.",
                "Levo a pesquisa em IA para sistemas que processam milhões de requisições. Desenvolvo agentes com LLMs, ferramentas de busca com RAG e soluções de visão computacional para biometria e indústria.",
              )}
            </p>
            <div className="cta">
              <a className="button" href="#work">
                {t("Explore work", "Ver projetos")} <ArrowDown size={18} />
              </a>
              <a
                className="button cv"
                href="/Diego-Rafael-Lucio-CV.pdf"
                download="Diego-Rafael-Lucio-CV.pdf"
                type="application/pdf"
                hrefLang="en"
                title={t("English résumé · PDF", "Currículo em inglês · PDF")}
              >
                <Download size={17} />
                {t("Download CV", "Baixar CV")}
                <span>{t("PDF", "EN")}</span>
              </a>
              <Socials />
            </div>
          </div>
          <Artwork t={t} dark={dark} />
        </div>
        <Metrics t={t} />
        <Work t={t} />
        <Highlights t={t} />
        <History t={t} br={br} />
        <Research t={t} />
      </main>
      <Contact t={t} />
    </div>
  );
}
