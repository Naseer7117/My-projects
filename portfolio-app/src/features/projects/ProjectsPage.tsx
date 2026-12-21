/*
 * ProjectsPage.tsx — the PROJECTS page.
 *
 * Content comes from portfolioData.projects. It renders:
 *   - "Published on Google Play": one card per app (screenshot, icon, what it
 *     does, how it's built, store link) — only when `apps` is set,
 *   - the featured project cards. A project with an `image` renders as a
 *     full-width SPOTLIGHT card (preview beside the text); one with `flows`
 *     (a "how it works" diagram) gets a half-width card; the rest sit in the
 *     3-column grid. `tag` replaces the "Featured" badge text,
 *   - smaller "labs" cards,
 *   - a 3-step "how I build" process row.
 * A "View code"/"Live demo" link only appears if the project has a `repoUrl`/
 * `liveUrl`; `codeNote` explains why there's no repo link (client/employer code).
 */
import React from 'react';
import { FeaturedProject, ProjectsContent } from 'types';
import { useCompanionContextBeat } from 'hooks/interactions/useCompanionContextBeat';
import { useRequestCompanionCelebration } from 'hooks/interactions/CompanionContext';

type ProjectsPageProps = {
  data: ProjectsContent;
  /** False when STACKED on long-scroll Home — see AboutPage. */
  beatEnabled?: boolean;
};

const BulletList: React.FC<{ title: string; items: string[] }> = ({ title, items }) => (
  <div className="mt-3">
    <h4 className="h6 text-uppercase text-muted">{title}</h4>
    <ul className="small text-secondary ps-3 mb-0">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  </div>
);

const TechRow: React.FC<{ tech: string[] }> = ({ tech }) => (
  <div className="d-flex flex-wrap gap-2 mt-3 project-tech-row">
    {tech.map((item) => (
      <span className="tech-tag" key={item}>
        {item}
      </span>
    ))}
  </div>
);

/** The text side of a featured card — shared by grid and spotlight cards. */
const ProjectBody: React.FC<{ project: FeaturedProject; onOutbound: () => void }> = ({ project, onOutbound }) => (
  <div className="card-body d-flex flex-column">
    <span className="badge rounded-pill text-bg-primary align-self-start">{project.tag ?? 'Featured'}</span>
    <h3 className="h5 mt-3">{project.title}</h3>
    <p className="text-accent fw-semibold mb-2">{project.subtitle}</p>
    <p className="text-secondary">{project.description}</p>
    {project.flows?.map((flow) => (
      <div className="project-flow" key={flow.label}>
        <h4 className="h6 text-uppercase text-muted">{flow.label}</h4>
        <ol className="project-flow__steps">
          {flow.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </div>
    ))}
    <BulletList title="Contributions" items={project.contributions} />
    <BulletList title="Outcomes" items={project.outcomes} />
    <div className="mt-auto">
      <TechRow tech={project.tech} />
      {project.repoUrl || project.liveUrl || project.codeNote ? (
        <div className="project-links mt-3">
          {project.repoUrl ? (
            <a className="project-link" href={project.repoUrl} target="_blank" rel="noreferrer" onClick={onOutbound}>
              <span aria-hidden="true">↗</span> View code
            </a>
          ) : null}
          {project.liveUrl ? (
            <a className="project-link" href={project.liveUrl} target="_blank" rel="noreferrer" onClick={onOutbound}>
              <span aria-hidden="true">↗</span> Live demo
            </a>
          ) : null}
          {project.codeNote ? <span className="project-code-note">{project.codeNote}</span> : null}
        </div>
      ) : null}
    </div>
  </div>
);

const ProjectsPage: React.FC<ProjectsPageProps> = ({ data, beatEnabled = true }) => {
  // Context beat (§5): walk over and peek near the first featured project.
  useCompanionContextBeat('projects', '.project-card--featured', 'peeking', { expression: 'happy', ms: 1800 }, beatEnabled);
  // The mascot cheers when a visitor actually opens a repo / live demo / store
  // page — real outbound intent, not hover noise.
  const celebrate = useRequestCompanionCelebration();

  return (
  <section className="page py-5">
    <div className="container">
      {data.apps?.length ? (
        <div className="projects-apps">
          <h2 className="section-title text-center mb-3" data-reveal>Published on Google Play</h2>
          {data.appsIntro ? (
            <p className="projects-apps-intro text-secondary text-center mx-auto mb-5" data-reveal>
              {data.appsIntro}
            </p>
          ) : null}
          <div className="row g-4 projects-apps-grid">
            {data.apps.map((app) => (
              <div className="col-xl-6" key={app.name} data-reveal>
                <article className="card project-card project-card--featured app-card h-100" data-tilt="3">
                  <div className="app-card__layout">
                    <div className="app-card__media">
                      <img
                        className="app-card__shot"
                        src={app.screenshot.src}
                        alt={app.screenshot.alt}
                        width={app.screenshot.width}
                        height={app.screenshot.height}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                    <div className="card-body d-flex flex-column">
                      <div className="app-card__head">
                        {/* Decorative: the app's name sits right beside it. */}
                        <img className="app-card__icon" src={app.icon} alt="" width={56} height={56} loading="lazy" decoding="async" />
                        <div>
                          <h3 className="h5 mb-1">{app.name}</h3>
                          <span className="app-card__meta">
                            {app.category} · {app.release}
                          </span>
                        </div>
                      </div>
                      <span className="app-card__status">
                        <span className="app-card__dot" aria-hidden="true" />
                        Live on Google Play
                      </span>
                      <p className="text-accent fw-semibold mb-2">{app.tagline}</p>
                      <p className="text-secondary">{app.description}</p>
                      <BulletList title="What it does" items={app.features} />
                      <BulletList title="How it's built" items={app.engineering} />
                      <div className="mt-auto">
                        <TechRow tech={app.tech} />
                        <div className="project-links mt-3">
                          <a className="project-link" href={app.storeUrl} target="_blank" rel="noreferrer" onClick={celebrate}>
                            <span aria-hidden="true">↗</span> View on Google Play
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <h2 className="section-title text-center mb-5" data-reveal>Selected work</h2>
      <div className="row g-4 justify-content-center projects-featured-grid">
        {data.featured.map((project) =>
          project.image ? (
            <div className="col-12" key={project.title} data-reveal>
              <article className="card project-card project-card--featured project-card--spotlight" data-tilt="2">
                <div className="project-spotlight">
                  <div className="project-spotlight__media">
                    <div className="browser-frame">
                      <img
                        src={project.image.src}
                        alt={project.image.alt}
                        width={project.image.width}
                        height={project.image.height}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                  </div>
                  <ProjectBody project={project} onOutbound={celebrate} />
                </div>
              </article>
            </div>
          ) : (
            <div className={project.flows ? 'col-lg-6' : 'col-lg-4'} key={project.title} data-reveal>
              <div className="card project-card project-card--featured h-100" data-tilt="5">
                <ProjectBody project={project} onOutbound={celebrate} />
              </div>
            </div>
          )
        )}
      </div>

      <div className="row g-4 mt-1 projects-labs-grid">
        {data.labs.map((lab) => (
          <div className="col-md-6" key={lab.title} data-reveal>
            <div className="card soft-card project-card--lab h-100" data-tilt="4">
              <div className="card-body">
                <h3 className="h5">{lab.title}</h3>
                <p className="text-secondary">{lab.description}</p>
                <a className="link-accent" href={lab.linkHref}>
                  {lab.linkLabel}
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-4 mt-1 projects-process-grid">
        {data.process.map((step) => (
          <div className="col-md-4" key={step.title} data-reveal>
            <div className="card project-card--process h-100">
              <div className="card-body">
                <h3 className="h6 text-uppercase text-accent">{step.title}</h3>
                <p className="text-secondary mb-0">{step.description}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
  );
};

export default ProjectsPage;
