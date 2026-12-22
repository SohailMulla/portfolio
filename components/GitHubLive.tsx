import type { CSSProperties } from "react";
import { Reveal } from "@/components/Motion";
import { getGitHubActivity, type Contributions, type Day } from "@/lib/github";
import { profile } from "@/lib/content";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function dayLabel(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

function relative(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const hours = Math.floor(diff / 3_600_000);
  if (hours < 1) return "just now";
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return months < 12 ? `${months}mo ago` : `${Math.floor(months / 12)}y ago`;
}

function Calendar({ data }: { data: Contributions }) {
  return (
    <div className="gh__cal" style={{ "--weeks": data.weeks.length } as CSSProperties}>
      <div className="gh__months" aria-hidden="true">
        {data.months.map((month) => (
          <span key={`${month.label}-${month.index}`} style={{ gridColumnStart: month.index + 1 }}>
            {month.label}
          </span>
        ))}
      </div>

      <div
        className="gh__grid"
        role="img"
        aria-label={`${data.total} contributions in the last year, ${data.currentStreak} day current streak`}
      >
        {data.weeks.map((week, index) => (
          <div className="gh__week" key={index}>
            {week.days.map((day: Day | null, offset) =>
              day ? (
                <span
                  key={day.date}
                  className={`gh__cell is-l${day.level}`}
                  title={`${day.count} ${day.count === 1 ? "contribution" : "contributions"} · ${dayLabel(day.date)}`}
                />
              ) : (
                <span className="gh__cell is-empty" key={`pad-${index}-${offset}`} />
              ),
            )}
          </div>
        ))}
      </div>

      <div className="gh__calFoot">
        <span className="gh__calSpan">
          {dayLabel(data.firstDate)} → {dayLabel(data.lastDate)}
        </span>
        <span className="gh__legend" aria-hidden="true">
          Less
          <i className="gh__cell is-l0" />
          <i className="gh__cell is-l1" />
          <i className="gh__cell is-l2" />
          <i className="gh__cell is-l3" />
          <i className="gh__cell is-l4" />
          More
        </span>
      </div>
    </div>
  );
}

export default async function GitHubLive() {
  const activity = await getGitHubActivity();
  if (!activity) return null;

  const { contributions, repos, languages, totalStars, publicRepos, fetchedAt } = activity;

  const stats = [
    contributions ? { value: contributions.total.toLocaleString("en-IN"), label: "Contributions, last year" } : null,
    contributions ? { value: `${contributions.currentStreak}`, label: "Day current streak" } : null,
    contributions ? { value: `${contributions.longestStreak}`, label: "Longest streak" } : null,
    { value: `${totalStars}`, label: `Stars · ${publicRepos} repos` },
  ].filter((stat): stat is { value: string; label: string } => stat !== null);

  const synced = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Kolkata",
  }).format(new Date(fetchedAt));

  return (
    <section className="section gh" id="github">
      <div className="gh__blob" aria-hidden="true" />

      <Reveal className="sec__head">
        <p className="sec__label">
          <i>03</i> Live from GitHub
        </p>
        <h2 className="sec__title">
          Always <em>shipping</em>
        </h2>
      </Reveal>

      <Reveal as="p" className="gh__lede">
        Pulled straight from{" "}
        <a className="link" href={profile.github} target="_blank" rel="noreferrer noopener">
          {profile.githubLabel}
        </a>{" "}
        and refreshed on its own every few hours, so what you see below is what I actually committed, not a
        screenshot.
        <span className="gh__sync">
          <i aria-hidden="true" /> synced {synced} IST
        </span>
      </Reveal>

      <div className={`gh__top${languages.length === 0 ? " gh__top--solo" : ""}`}>
        <div className="gh__main">
          <Reveal className={`gh__stats gh__stats--${stats.length}`}>
            {stats.map((stat) => (
              <div className="gh__stat" key={stat.label}>
                <b>{stat.value}</b>
                <span>{stat.label}</span>
              </div>
            ))}
          </Reveal>

          {contributions ? (
            <Reveal className="gh__calCard" delay={0.05}>
              <div className="gh__calHead">
                <h3>Contribution activity</h3>
                <span>last 12 months</span>
              </div>
              <Calendar data={contributions} />
            </Reveal>
          ) : null}
        </div>

        {languages.length > 0 ? (
          <Reveal className="gh__langs" delay={0.08}>
            <div className="gh__colHead">
              <h3>Languages</h3>
              <span className="gh__colNote">by primary language</span>
            </div>
            <ul>
              {languages.map((language, index) => (
                <li className="gh__lang" key={language.name}>
                  <div className="gh__langTop">
                    <b>{language.name}</b>
                    <span>
                      {language.repos} {language.repos === 1 ? "repo" : "repos"} · {language.pct}%
                    </span>
                  </div>
                  <div className="gh__langBar">
                    <i style={{ width: `${Math.max(language.pct, 2)}%` }} data-index={index} />
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>
        ) : null}
      </div>

      {repos.length > 0 ? (
        <Reveal className="gh__repos" delay={0.04}>
          <div className="gh__colHead">
            <h3>Latest repositories</h3>
            <a className="link" href={`${profile.github}?tab=repositories`} target="_blank" rel="noreferrer noopener">
              All repos ↗
            </a>
          </div>
          <div className="gh__repoGrid">
            {repos.map((repo) => (
              <a className="gh__repo" key={repo.name} href={repo.url} target="_blank" rel="noreferrer noopener">
                <div className="gh__repoTop">
                  <h4>{repo.name}</h4>
                  {repo.stars > 0 ? (
                    <span className="gh__stars" aria-label={`${repo.stars} stars`}>
                      ★ {repo.stars}
                    </span>
                  ) : null}
                </div>
                <p>{repo.description}</p>
                <div className="gh__repoMeta">
                  {repo.language ? (
                    <>
                      <i className="gh__langDot" aria-hidden="true" />
                      <span>{repo.language}</span>
                      <span className="gh__sep">/</span>
                    </>
                  ) : null}
                  <span>pushed {relative(repo.pushedAt)}</span>
                </div>
              </a>
            ))}
          </div>
        </Reveal>
      ) : null}
    </section>
  );
}
