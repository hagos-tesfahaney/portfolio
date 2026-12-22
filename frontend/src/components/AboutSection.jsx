import { Download } from 'lucide-react';
import { getCvDownloadUrl } from '../api/client';
import styles from './AboutSection.module.css';

export default function AboutSection({ profile, focusAreas = [] }) {
  const hasUploadedCv = Boolean(profile?.cv_url);

  const handleCvFallback = () => {
    window.print();
  };

  return (
    <section id="about" className={styles.band}>
      <div className="container">
        <div className={styles.strip}>
          <div>
            <h2 className={styles.title}>
              {profile?.about_heading || 'A little about what I do.'}
            </h2>
            <p className={styles.text}>
              {profile?.about_summary ||
                "I'm a developer who loves building useful software, exploring AI, and turning ideas into impactful digital products."}
            </p>

            {hasUploadedCv ? (
              <a
                href={getCvDownloadUrl()}
                download={profile?.cv_filename || 'Hagos_Tesfahaney_CV.pdf'}
                className="btn btn-dark"
              >
                Download CV
                <Download size={16} />
              </a>
            ) : (
              <button type="button" onClick={handleCvFallback} className="btn btn-dark">
                Download CV
                <Download size={16} />
              </button>
            )}
          </div>

          <div className={styles.divider} aria-hidden="true" />

          <div className={styles.focusGrid}>
            {focusAreas.slice(0, 3).map((area) => (
              <article key={area.id || area.title} className={styles.focusCard}>
                <h3>{area.title}</h3>
                {area.description && <p>{area.description}</p>}
              </article>
            ))}
          </div>
        </div>

        <div className={styles.detailsGrid}>
          {profile?.extended_bio && <p className={styles.extended}>{profile.extended_bio}</p>}

          <div className={styles.eduCard}>
            <div className={styles.eduTitle}>Student at Addis Ababa University</div>
            <div className={styles.eduMeta}>Addis Ababa, Ethiopia</div>
          </div>
        </div>
      </div>
    </section>
  );
}
