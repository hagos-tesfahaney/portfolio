import { Link } from 'react-router-dom';
import styles from './Footer.module.css';

export default function Footer({ settings }) {
  const brandName = settings?.brand_name || 'HAGOS.';

  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.inner}>
          <a href="#home" className={`brand-logo ${styles.logo}`} aria-label={brandName}>
            <img src="/images/hagos-logo.png" alt={brandName} className="brand-logo-img" />
          </a>

          <div className={styles.links}>
            <a href="#about">About</a>
            <a href="#skills">Skills</a>
            <a href="#projects">Projects</a>
            <a href="#contact">Contact</a>
            <Link to="/admin" className={styles.adminLink}>
              Admin
            </Link>
          </div>
        </div>

        <div className={styles.bottom}>
          <span>© {new Date().getFullYear()} Hagos Tesfahaney. All rights reserved.</span>
          <span>{settings?.footer_note || 'Designed & built with React, Node.js, and MySQL.'}</span>
        </div>
      </div>
    </footer>
  );
}
