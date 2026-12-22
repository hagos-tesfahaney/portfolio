import { ArrowRight, Sparkles } from 'lucide-react';
import { resolveAssetUrl } from '../api/client';
import { MySqlLogo, NodeLogo, ReactLogo } from './TechIcons';
import styles from './Hero.module.css';

export default function Hero({ profile }) {
  const fullName = profile?.full_name || 'Hagos Tesfahaney';
  const nameParts = fullName.trim().split(' ');
  const firstName = nameParts[0] || 'Hagos';
  const lastName = nameParts.slice(1).join(' ');

  const portraitSrc = resolveAssetUrl(profile?.profile_image_url) || '/images/hagos-portrait.jpg';

  return (
    <section id="home" className={styles.hero}>
      <div className={`container ${styles.grid}`}>
        <div className={styles.content}>
          <p className={styles.greeting}>
            {profile?.greeting || "Hello, I'm"}{' '}
            <span className={styles.nameFirst}>{firstName}</span>{' '}
            {lastName && <span className={styles.nameLast}>{lastName}</span>}
          </p>

          <p className={styles.subtitle}>
            {profile?.short_bio ||
              "I'm a full-stack developer passionate about building innovative, user-focused digital solutions that make a meaningful impact. I enjoy transforming ideas into functional applications by combining creativity, problem-solving, and modern technologies across frontend development, backend engineering, and database design. I'm particularly interested in artificial intelligence and its potential to simplify complex tasks, improve everyday experiences, and address real-world challenges. I continuously explore new technologies, strengthen my technical skills, and take on challenges that push me to grow as a developer while creating solutions that are practical, scalable, and impactful."}
          </p>

          <div className={styles.buttons}>
            <a href="#projects" className="btn btn-primary">
              Explore My Work
              <ArrowRight size={17} />
            </a>
            <a href="#contact" className="btn btn-outline">
              Contact Me
            </a>
          </div>
        </div>

        <div className={styles.visual}>
          <div className={styles.dots} aria-hidden="true" />

          <div className={`${styles.floatCard} ${styles.floatReact}`}>
            <ReactLogo size={36} />
            <span>React</span>
          </div>

          <div className={`${styles.floatCard} ${styles.floatNode}`}>
            <NodeLogo size={36} />
            <span>Node.js</span>
          </div>

          <div className={`${styles.floatCard} ${styles.floatAi}`}>
            <Sparkles size={32} strokeWidth={2} className={styles.aiIcon} />
            <span>AI Integration</span>
          </div>

          <div className={`${styles.floatCard} ${styles.floatMysql}`}>
            <MySqlLogo size={36} />
            <span>MySQL</span>
          </div>

          <div className={styles.portraitWrap}>
            <img
              src={portraitSrc}
              alt={`${fullName} — Full-Stack Developer`}
              className={styles.portrait}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
