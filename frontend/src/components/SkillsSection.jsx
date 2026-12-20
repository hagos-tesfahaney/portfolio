import styles from './SkillsSection.module.css';

const EXCLUDED_SKILLS = new Set(['python', 'fastapi', 'docker']);

export default function SkillsSection({ skills = [] }) {
  const visibleSkills = skills.filter(
    (skill) => !EXCLUDED_SKILLS.has(String(skill.name || '').trim().toLowerCase())
  );

  return (
    <section id="skills" className="section section-warm">
      <div className="container">
        <div className={styles.header}>
          <h2 className="section-title">Skills &amp; Technologies</h2>
          <p className={styles.subtitle}>
            My technical skill set spans full-stack development, backend architecture, database
            management, and AI integration. I use modern technologies to build responsive
            interfaces, scalable APIs, intelligent applications, and reliable data-driven systems.
          </p>
        </div>

        <div className={styles.grid}>
          {visibleSkills.map((skill) => (
            <article key={skill.id || skill.name} className={styles.card}>
              <div className={styles.name}>{skill.name}</div>
              <div className={styles.cat}>{skill.category}</div>
              {skill.description && <p className={styles.desc}>{skill.description}</p>}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
