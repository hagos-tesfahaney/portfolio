import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { formatEducationPeriod } from '../utils/date';
import EducationModal from './EducationModal';
import styles from './EducationSection.module.css';

export default function EducationSection({ educations = [] }) {
  const [activeEducation, setActiveEducation] = useState(null);

  if (!educations || educations.length === 0) {
    return null;
  }

  return (
    <section id="education" className="section">
      <div className="container">
        <div className={styles.header}>
          <h2 className="section-title">EDUCATION</h2>
          <p className={styles.subtitle}>
            Degrees, bootcamps, and specialized training programs that shaped my skills in
            software engineering, backend architecture, and AI. Click any card to view what I
            learned.
          </p>
        </div>

        <div className={styles.grid}>
          {educations.map((edu) => {
            const period = formatEducationPeriod(edu);
            const metaParts = [edu.institution, edu.field_of_study].filter(Boolean);

            return (
              <article
                key={edu.id || `${edu.degree}-${edu.institution}`}
                className={styles.card}
                role="button"
                tabIndex={0}
                aria-label={`View details for ${edu.degree}`}
                onClick={() => setActiveEducation(edu)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveEducation(edu);
                  }
                }}
              >
                <div className={styles.title}>{edu.degree}</div>
                <div className={styles.meta}>{metaParts.join(' · ')}</div>

                <p className={styles.desc}>
                  {edu.description ||
                    'Click to view key topics covered, hands-on skills, and takeaways.'}
                </p>

                <div className={styles.footer}>
                  <span className={styles.more}>
                    What I learned <ArrowRight size={14} />
                  </span>
                  <span className={styles.date}>{period}</span>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {activeEducation && (
        <EducationModal education={activeEducation} onClose={() => setActiveEducation(null)} />
      )}
    </section>
  );
}
