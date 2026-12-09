import { ChevronDown } from "lucide-react";
import "./timeline.css";

export default function Timeline({ experience, t }) {
  return (
    <ol
      className="career-timeline"
      aria-label={t("Work history", "Histórico profissional")}
    >
      {experience.map(({ title, period, role, bullets, tech }) => {
        // Only the final parenthesis is a location. Some employers include an acronym.
        const [, employer, location] = title.match(/^(.*) \(([^()]+)\)$/) ?? [
          title,
          title,
        ];
        const skills = tech
          ?.split(/[,()]/)
          .map((name) => name.trim())
          .filter(Boolean)
          .slice(0, 2);
        const current = /(?:present|atual)$/i.test(period);
        return (
          <li
            key={title + period}
            className={current ? "is-current" : undefined}
          >
            <details>
              <summary>
                <span className="period">{period}</span>
                <span className="career-node" aria-hidden="true" />
                <span className="career-title">
                  <strong>{employer}</strong>
                  <span>{role}</span>
                </span>
                {skills && (
                  <span className="career-skills">
                    {skills.map((name) => (
                      <span key={name}>{name}</span>
                    ))}
                  </span>
                )}
                <ChevronDown size={18} aria-hidden="true" />
              </summary>
              <div className="career-body">
                {location && <p className="career-location">{location}</p>}
                <ul>
                  {bullets.map((text) => (
                    <li key={text}>{text}</li>
                  ))}
                </ul>
                {tech && (
                  <p className="career-stack">
                    <strong>{t("Technologies", "Tecnologias")}</strong> {tech}
                  </p>
                )}
              </div>
            </details>
          </li>
        );
      })}
    </ol>
  );
}
