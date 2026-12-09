import { ChevronDown } from "lucide-react";
import "./timeline.css";

function SkillBadge({ name }) {
  return (
    <span className="du-badge du-badge-soft du-badge-primary">{name}</span>
  );
}

export default function Timeline({ experience, t }) {
  return (
    <ol
      className="career-timeline"
      aria-label={t("Work history", "Histórico profissional")}
    >
      {experience.map(({ title, period, role, bullets, tech }, index) => {
        // Only the final parenthesis is a location. Some employers include an acronym.
        const [, employer, location] = title.match(/^(.*) \(([^()]+)\)$/) ?? [
          title,
          title,
        ];
        const skills = tech
          ?.split(/[,()]/)
          .map((name) => name.trim())
          .filter(Boolean);
        const current = /(?:present|atual)$/i.test(period);
        return (
          <li key={index} className={current ? "is-current" : undefined}>
            <details>
              <summary>
                <span className="period">{period}</span>
                <span className="career-node" aria-hidden="true" />
                <span className="career-title">
                  <strong>{employer}</strong>
                  <span>{role}</span>
                </span>
                {skills?.length > 0 && (
                  <span className="career-skills" aria-hidden="true">
                    {skills.slice(0, 2).map((name) => (
                      <SkillBadge key={name} name={name} />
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
                {skills?.length > 0 && (
                  <p className="career-stack">
                    <strong>{t("Technologies", "Tecnologias")}</strong>
                    {skills.map((name) => (
                      <SkillBadge key={name} name={name} />
                    ))}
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
