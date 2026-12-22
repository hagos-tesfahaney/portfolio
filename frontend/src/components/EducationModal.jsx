import { useEffect } from 'react';
import { Calendar, CheckCircle2, GraduationCap, MapPin, X } from 'lucide-react';
import { formatEducationPeriod } from '../utils/date';
import styles from './EducationModal.module.css';

function parseLearningPoints(description) {
  if (!description || !description.trim()) return { paragraphs: [], bullets: [] };

  const lines = description
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const bullets = [];
  const paragraphs = [];

  for (const line of lines) {
    if (/^[-•*]\s+/.test(line)) {
      bullets.push(line.replace(/^[-•*]\s+/, ''));
    } else {
      paragraphs.push(line);
    }
  }

  return { paragraphs, bullets };
}

export default function EducationModal({ education, onClose }) {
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

  const { paragraphs, bullets } = parseLearningPoints(education.description);
  const period = formatEducationPeriod(education);

  return (
    <div className={styles.backdrop} onClick={onClose} role="dialog" aria-modal="true">
      <div className={styles.card} onClick={(e) => e.stopPropagation()}>
        <button type="button" className={styles.close} onClick={onClose} aria-label="Close modal">
          <X size={18} />
        </button>

        <div className={styles.body}>
          <div className={styles.badges}>
            {education.field_of_study && (
              <span className="chip">{education.field_of_study}</span>
            )}
            <span className="chip">
              <Calendar size={13} /> {period}
            </span>
            {education.grade && <span className="chip">{education.grade}</span>}
          </div>

          <h2 className={styles.title}>{education.degree}</h2>

          <div className={styles.metaLine}>
            <span className={styles.metaItem}>
              <GraduationCap size={16} />
              {education.institution}
            </span>
            {education.location && (
              <span className={styles.metaItem}>
                <MapPin size={15} />
                {education.location}
              </span>
            )}
          </div>

          <div className={styles.learnedWrap}>
            <h3 className={styles.learnedTitle}>What I Learned</h3>

            {paragraphs.length === 0 && bullets.length === 0 ? (
              <p className={styles.description}>
                No detailed learning notes added for this program yet.
              </p>
            ) : (
              <>
                {paragraphs.map((text, idx) => (
                  <p key={idx} className={styles.description}>
                    {text}
                  </p>
                ))}

                {bullets.length > 0 && (
                  <ul className={styles.learnedList}>
                    {bullets.map((item, idx) => (
                      <li key={idx} className={styles.learnedItem}>
                        <CheckCircle2 size={17} className={styles.learnedIcon} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
