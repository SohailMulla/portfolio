import type { CSSProperties } from "react";
import DitherScenes from "@/components/DitherScenes";
import GitHubLive from "@/components/GitHubLive";
import HeroScene from "@/components/HeroScene";
import { Parallax, Reveal } from "@/components/Motion";
import {
  education,
  experience,
  facts,
  games,
  languages,
  profile,
  projects,
  skills,
  ticker,
  type Project,
} from "@/lib/content";

/** The GitHub section refetches on its own; the page is rebuilt hourly. */
export const revalidate = 3600;

const QR_PATTERN = [
  "eeeee.e",
  "e...e..",
  "e.e.e.d",
  "e...e..",
  "eeeee.d",
  ".......",
  "dd.d.dd",
];

const BAR_HEIGHTS = ["34%", "58%", "42%", "78%", "50%"];

function ProjectArt({ kind }: { kind: Project["art"] }) {
  if (kind === "qr") {
    return (
      <div className="qr" aria-hidden="true">
        {QR_PATTERN.flatMap((row, y) =>
          row.split("").map((cell, x) => (
            <span key={`${y}-${x}`} className={cell === "e" ? "e" : cell === "d" ? "d" : undefined} />
          )),
        )}
      </div>
    );
  }

  if (kind === "repair") {
    return (
      <div className="repair" aria-hidden="true">
        <b>IN REPAIR</b>
        <i />
        <i />
        <i />
        <i />
      </div>
    );
  }

  if (kind === "bubble") {
    return (
      <div className="bubble" aria-hidden="true">
        <b>!</b>
        <i>tagged @faculty</i>
      </div>
    );
  }

  if (kind === "card") {
    return (
      <div className="card-tap" aria-hidden="true">
        <b>RFID</b>
        <i />
        <i />
      </div>
    );
  }

  return (
    <div className="bars" aria-hidden="true">
      {BAR_HEIGHTS.map((height) => (
        <i key={height} style={{ "--h": height } as CSSProperties} />
      ))}
    </div>
  );
}

export default function Page() {
  return (
    <main id="main">
      <section className="hero" id="top">
        <div className="hero__glow" aria-hidden="true" />
        <div className="hero__grid" aria-hidden="true" />

        <div className="hero__sceneWrap">
          <HeroScene />
          <Parallax className="hero__badge" speed={0.18}>
            <b>three.js</b> / webgl scene
          </Parallax>
        </div>

        <div className="hero__inner">
          <Reveal className="hero__eyebrow">
            <span className="dot" aria-hidden="true" />
            {profile.shortLocation}
            <span aria-hidden="true"> / </span>
            {profile.status}
          </Reveal>

          <h1 className="hero__title">
            <span className="line">
              <span>{profile.first}</span>
            </span>
            <span className="line line--accent">
              <span>{profile.last}</span>
              <Parallax as="em" className="hero__script" speed={0.2}>
                engineer
              </Parallax>
            </span>
          </h1>

          <Reveal className="hero__foot" delay={0.1}>
            <p className="hero__lede">{profile.lede}</p>
            <div className="hero__actions">
              <a className="btn btn--gold" href="#work">
                See the work ↓
              </a>
              <a className="btn btn--ghost" href={profile.cv} target="_blank" rel="noreferrer noopener">
                Résumé (PDF)
              </a>
            </div>
          </Reveal>
        </div>

        <div className="hero__side" aria-hidden="true">
          Software engineer <b>/</b> Portfolio 2026
        </div>

        <div className="hero__scroll" aria-hidden="true">
          <i />
          scroll
        </div>
      </section>

      <div className="ticker" aria-hidden="true">
        <div className="ticker__track">
          {[...ticker, ...ticker].map((item, index) => (
            <span key={`${item}-${index}`}>
              {item} <b>◆</b>
            </span>
          ))}
        </div>
      </div>

      <section className="section" id="work">
        <Reveal className="sec__head">
          <p className="sec__label">
            <i>01</i> Selected work
          </p>
          <h2 className="sec__title">
            Things I actually <em>shipped</em>
          </h2>
        </Reveal>

        <div className="projects">
          {projects.map((project) => (
            <Reveal as="article" className="proj" key={project.title}>
              <div className="proj__meta">
                <span className="proj__num">{project.num}</span>
                <span className="proj__year">{project.kind}</span>
              </div>

              <div className="proj__body">
                <h3 className="proj__title">{project.title}</h3>
                <p className="proj__sub">{project.sub}</p>
                <ul className="proj__list">
                  {project.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                <ul className="tags">
                  {project.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
                <div className="proj__links">
                  {project.links.map((link) =>
                    link.href ? (
                      <a
                        className="link"
                        key={link.label}
                        href={link.href}
                        target="_blank"
                        rel="noreferrer noopener"
                      >
                        {link.label}
                      </a>
                    ) : (
                      <span className="link link--muted" key={link.label}>
                        {link.label}
                      </span>
                    ),
                  )}
                </div>
              </div>

              <Parallax className="proj__art" speed={0.07}>
                <ProjectArt kind={project.art} />
              </Parallax>
            </Reveal>
          ))}
        </div>
      </section>

      <DitherScenes />

      <section className="games" id="games">
        <div className="games__glow" aria-hidden="true" />
        <Reveal className="sec__head">
          <p className="sec__label">
            <i>02</i> Side quests
          </p>
          <h2 className="sec__title">
            Games in <em>the browser</em>
          </h2>
        </Reveal>
        <Reveal as="p" className="games__lede">
          Two games I built with Instinct, the AI agent I work with. I set the brief, directed the builds and
          playtested every round. Both play right here in the tab.
        </Reveal>

        <div className="gamegrid">
          {games.map((game) => (
            <Reveal as="article" className="game" key={game.title}>
              <a
                className="game__hit"
                href={game.play ?? game.repo}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={`${game.title} — ${game.play ? "play in the browser" : "open the repository"}`}
              />
              <div className="game__top">
                <span className="game__kind">{game.kind}</span>
                <span className="game__arrow" aria-hidden="true">
                  ↗
                </span>
              </div>
              <h3 className="game__title">{game.title}</h3>
              <p className="game__desc">{game.desc}</p>
              <p className="game__credit">{game.credit}</p>
              <ul className="tags tags--game">
                {game.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
              <div className="game__links">
                <a className="link" href={game.repo} target="_blank" rel="noreferrer noopener">
                  Repo
                </a>
                {game.play ? (
                  <a className="link link--play" href={game.play} target="_blank" rel="noreferrer noopener">
                    Play ▶
                  </a>
                ) : null}
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <GitHubLive />

      <section className="section about" id="about">
        <div className="about__blob" aria-hidden="true" />
        <Reveal className="sec__head">
          <p className="sec__label">
            <i>04</i> About
          </p>
        </Reveal>

        <div className="about__grid">
          <Reveal className="about__portrait">
            <img src="/avatar.jpg" alt="Sohail Mulla" width={800} height={1000} />
            <span className="about__badge">B.E. CSE · 2027</span>
          </Reveal>

          <Reveal className="about__copy" delay={0.08}>
            <h2 className="about__title">{profile.name}</h2>
            <p className="about__quote">I design the data, then the interface.</p>
            <p>
              Computer Science &amp; Engineering student with hands-on experience designing and building web
              applications in React.js, Next.js, MongoDB and Supabase, a mobile app in Flutter and Firebase, and
              IoT systems on ESP32 and RFID. I have built QRGrow, an AI-powered multi-language Google review
              platform for local businesses, along with ERP, campus-issue and RFID attendance systems.
            </p>
            <p>
              Before code, I spent four months selling mobile loans on the ground for IDFC FIRST Bank, which is
              where I learned to explain complicated things to people who do not care about the jargon. I am
              looking for a software developer or web developer role where I can build reliable, user-focused
              products.
            </p>

            <ul className="facts">
              {facts.map((fact) => (
                <li key={fact.label}>
                  <b>{fact.value}</b>
                  <span>{fact.label}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <Reveal className="skills">
          <h3 className="skills__title">Stack</h3>
          <div className="skills__grid">
            {skills.map((group) => (
              <div className="skill" key={group.title}>
                <h4>{group.title}</h4>
                <ul>
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="section split" id="experience">
        <Reveal className="sec__head">
          <p className="sec__label">
            <i>05</i> Experience &amp; education
          </p>
          <h2 className="sec__title">
            Where I have <em>worked</em>
          </h2>
        </Reveal>

        <div className="split__grid">
          <Reveal>
            <h3 className="col__title">Experience</h3>
            <div className="tl">
              {experience.map((job) => (
                <div className="tl__item" key={job.role}>
                  <p className="tl__when">{job.when}</p>
                  <h4 className="tl__role">{job.role}</h4>
                  <p className="tl__org">{job.org}</p>
                  <ul>
                    {job.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <h3 className="col__title">Education</h3>
            <div className="tl">
              {education.map((school) => (
                <div className="tl__item" key={school.role}>
                  <p className="tl__when">{school.when}</p>
                  <h4 className="tl__role">{school.role}</h4>
                  <p className="tl__org">{school.org}</p>
                  {school.note ? <p className="tl__note">{school.note}</p> : null}
                </div>
              ))}
            </div>

            <h3 className="col__title col__title--lang">Languages</h3>
            <ul className="langs">
              {languages.map((language) => (
                <li key={language.name}>
                  {language.name} <i>{language.level}</i>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="contact" id="contact">
        <Parallax className="contact__glow" speed={0.12} />
        <Reveal className="sec__head">
          <p className="sec__label">
            <i>06</i> Contact
          </p>
        </Reveal>
        <Reveal as="h2" className="contact__title">
          Let&apos;s <em>build</em> something
        </Reveal>
        <Reveal as="p" className="contact__lede">
          Open to software developer and web developer roles. If you have a product that needs building, or a
          team that needs a fast learner, my inbox is open.
        </Reveal>

        <div className="contact__grid">
          <a className="ccard" href={`mailto:${profile.email}`}>
            <span className="ccard__k">Email</span>
            <span className="ccard__v">{profile.email}</span>
            <span className="ccard__a" aria-hidden="true">
              ↗
            </span>
          </a>
          <a className="ccard" href={`tel:${profile.phoneHref}`}>
            <span className="ccard__k">Phone</span>
            <span className="ccard__v">{profile.phone}</span>
            <span className="ccard__a" aria-hidden="true">
              ↗
            </span>
          </a>
          <a className="ccard" href={profile.github} target="_blank" rel="noreferrer noopener">
            <span className="ccard__k">GitHub</span>
            <span className="ccard__v">/SohailMulla</span>
            <span className="ccard__a" aria-hidden="true">
              ↗
            </span>
          </a>
          <a className="ccard" href={profile.linkedin} target="_blank" rel="noreferrer noopener">
            <span className="ccard__k">LinkedIn</span>
            <span className="ccard__v">in/sohail-mulla</span>
            <span className="ccard__a" aria-hidden="true">
              ↗
            </span>
          </a>
        </div>
      </section>

      <footer className="foot">
        <p>
          © 2026 {profile.name} · {profile.location}
        </p>
        <p>
          Built with Next.js, TypeScript &amp; Three.js ·{" "}
          <a href={profile.repo} target="_blank" rel="noreferrer noopener">
            Source
          </a>{" "}
          · <a href="#top">Back to top ↑</a>
        </p>
      </footer>
    </main>
  );
}
