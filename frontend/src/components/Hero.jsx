import { ArrowRight, Mail, Sparkles } from 'lucide-react';
import { resolveAssetUrl } from '../api/client';
import { GitHubIcon, LinkedInIcon, MySqlLogo, NodeLogo, ReactLogo } from './TechIcons';
import styles from './Hero.module.css';

export default function Hero({ profile, settings }) {
  const fullName = profile?.full_name || 'Hagos Tesfahaney';
  const nameParts = fullName.trim().split(' ');
  const firstName = nameParts[0] || 'Hagos';
  const lastName = nameParts.slice(1).join(' ');

  const portraitSrc = resolveAssetUrl(profile?.profile_image_url) || '/images/hagos-portrait.jpeg';
  const email = settings?.contact_email || 'hagoskebedom2002@gmail.com';

  return (
    <section id="home" className={styles.hero}>
      <div className={`container ${styles.grid}`}>
        <div className={styles.content}>
          <p className={styles.greeting}>
            {profile?.greeting || "Hello, I'm"}{' '}
            <span className={styles.nameFirst}>{firstName}</span>{' '}
            {lastName && <span className={styles.nameLast}>{lastName}</span>}
          </p>

          {/* <h1 className={styles.title}>
            {profile?.headline_prefix || 'Building digital experiences through'}{' '}
            <span className={styles.titleAccent}>
              {profile?.headline_highlight || 'code & AI.'}
            </span>
          </h1> */}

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

          <div className={styles.socials}>
            {settings?.github_url && (
              <a
                href={settings.github_url}
                target="_blank"
                rel="noreferrer"
                className={styles.socialBtn}
                aria-label="GitHub profile"
              >
                <GitHubIcon size={22} />
              </a>
            )}
            {settings?.linkedin_url && (
              <a
                href={settings.linkedin_url}
                target="_blank"
                rel="noreferrer"
                className={`${styles.socialBtn} ${styles.socialAccent}`}
                aria-label="LinkedIn profile"
              >
                <LinkedInIcon size={22} />
              </a>
            )}
            <a
              href={`mailto:${email}`}
              className={`${styles.socialBtn} ${styles.socialAccent}`}
              aria-label="Send email"
            >
              <Mail size={21} strokeWidth={2} />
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
