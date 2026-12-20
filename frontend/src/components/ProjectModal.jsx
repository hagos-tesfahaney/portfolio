import { useEffect } from 'react';
import { CheckCircle2, ExternalLink, X } from 'lucide-react';
import { resolveAssetUrl } from '../api/client';
import { GitHubIcon } from './TechIcons';
import styles from './ProjectModal.module.css';

export default function ProjectModal({ project, onClose }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div className={styles.backdrop} onClick={onClose} role="dialog" aria-modal="true">
      <div className={styles.card} onClick={(e) => e.stopPropagation()}>
        <button type="button" className={styles.close} onClick={onClose} aria-label="Close modal">
          <X size={18} />
        </button>

        <img
          src={resolveAssetUrl(project.image_url) || '/images/project-evangadi-forum.jpeg'}
          alt={project.title}
          className={styles.cover}
        />

        <div className={styles.body}>
          <div className={styles.badges}>
            <span className="chip chip-blue">{project.category}</span>
            <span className={`chip ${project.status === 'completed' ? 'chip-green' : 'chip-amber'}`}>
              {project.status === 'in_progress' ? 'In Progress' : 'Completed'}
            </span>
          </div>

          <h2 className={styles.title}>{project.title}</h2>
          <p className={styles.description}>
            {project.full_description || project.short_description}
          </p>

          {Array.isArray(project.highlights) && project.highlights.length > 0 && (
            <div className={styles.highlightsWrap}>
              <h3 className={styles.highlightsTitle}>Engineering Highlights</h3>
              <ul className={styles.highlightsList}>
                {project.highlights.map((item) => (
                  <li key={item} className={styles.highlightItem}>
                    <CheckCircle2 size={17} className={styles.highlightIcon} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className={`tech-tags ${styles.tags}`}>
            {(project.tech_stack || []).map((tech) => (
              <span key={tech} className="tech-tag">
                {tech}
              </span>
            ))}
          </div>

          <div className={styles.actions}>
            {project.live_url && (
              <a
                href={project.live_url}
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary btn-sm"
              >
                Live Demo <ExternalLink size={15} />
              </a>
            )}
            {project.github_url && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline btn-sm"
              >
                <GitHubIcon size={16} /> View Source
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
