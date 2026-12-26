import { BriefcaseBusiness, Baby, Coins, Flower2, GraduationCap, HeartPulse, House, Plane, Sparkles } from "lucide-react";

import ChapterShell from "./ChapterShell";

const ICONS = {
  profession: BriefcaseBusiness,
  wealth: Coins,
  family: House,
  children: Baby,
  health: HeartPulse,
  career: GraduationCap,
  travel: Plane,
  religion: Flower2,
  general: Sparkles,
};

const slug = (text, index) => `area-${index}-${text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;

/** The year in outline, then one card per area of life (and the remedies as numbered steps). */
const YearlyChapter = ({ chapter, data }) => {
  const { overview, sections } = data.yearly;

  return (
    <ChapterShell chapter={chapter} className="arv-yearly">
      {overview.length > 0 && (
        <div className="arv-night arv-overview">
          <span className="arv-eyebrow">The planets this year</span>
          {overview.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      )}

      {sections.length > 1 && (
        <nav className="arv-jump" aria-label="Areas of life in this chapter">
          {sections.map((section, i) => (
            <a key={section.title} href={`#${slug(section.title, i)}`}>
              {section.title}
            </a>
          ))}
        </nav>
      )}

      <div className="arv-areas">
        {sections.map((section, i) => {
          const Icon = ICONS[section.icon] ?? ICONS.general;
          return (
            <article
              key={section.title}
              id={slug(section.title, i)}
              className={`arv-area${section.list?.length ? " has-steps" : ""}`}
            >
              <header>
                <span className="arv-area-icon">
                  <Icon size={22} strokeWidth={1.6} aria-hidden="true" />
                </span>
                <h3 className="ar-heading">{section.title}</h3>
              </header>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {section.list?.length > 0 && (
                <ol className="arv-steps">
                  {section.list.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ol>
              )}
            </article>
          );
        })}
      </div>
    </ChapterShell>
  );
};

export default YearlyChapter;