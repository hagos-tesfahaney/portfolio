import { useState } from 'react';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import { resolveAssetUrl } from '../api/client';
import { GitHubIcon } from './TechIcons';
import ProjectModal from './ProjectModal';
import styles from './ProjectsSection.module.css';

export default function ProjectsSection({ projects = [] }) {
  const [activeProject, setActiveProject] = useState(null);

  const openProjectPage = (project) => {
    if (project.live_url) {
      window.open(project.live_url, '_blank', 'noopener,noreferrer');
    } else {
      setActiveProject(project);
    }
  };

  return (
    <section id="projects" className="section section-sand">
      <div className="container">
        <div className={styles.header}>
          <h2 className="section-title">MY PROJECTS</h2>
          <p className={styles.subtitle}>
            Explore a selection of projects where I combine full-stack development,
            problem-solving, and AI to build practical solutions. Each project highlights the
            technologies, architecture, and engineering decisions behind it.
          </p>
        </div>

        {projects.length === 0 ? (
          <div className={styles.empty}>No projects available yet.</div>
        ) : (
          <div className={styles.grid}>
            {projects.map((project) => (
              <article
                key={project.id || project.slug}
                className={styles.card}
                role="link"
                tabIndex={0}
                aria-label={`Open ${project.title}`}
                onClick={() => openProjectPage(project)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openProjectPage(project);
                  }
                }}
              >
                <div className={styles.thumb}>
                    <img
                      src={
                        resolveAssetUrl(project.image_url) || '/images/project-evangadi-forum.jpeg'
                      }
                      alt={project.title}
                    />
                    <div className={styles.hoverOverlay}>
                      <span className={styles.visitCta}>
                        Visit Live Site <ArrowUpRight size={15} />
                      </span>
                    </div>
                  </div>

                  <div className={styles.body}>
                    <div className={styles.footer} onClick={(e) => e.stopPropagation()}>
                      <div className={styles.links}>
                        {project.live_url && (
                          <a
                            href={project.live_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.liveLink}
                          >
                            <ExternalLink size={14} /> Open Site
                          </a>
                        )}
                        {project.github_url && (
                          <a
                            href={project.github_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.codeLink}
                          >
                            <GitHubIcon size={15} /> Code
                          </a>
                        )}
                      </div>

                      <button
                        type="button"
                        className={styles.detailsBtn}
                        onClick={() => setActiveProject(project)}
                      >
                        Details <ArrowUpRight size={14} />
                      </button>
                    </div>
                  </div>
                </article>
            ))}
          </div>
        )}
      </div>

      {activeProject && (
        <ProjectModal project={activeProject} onClose={() => setActiveProject(null)} />
      )}
    </section>
  );
}
