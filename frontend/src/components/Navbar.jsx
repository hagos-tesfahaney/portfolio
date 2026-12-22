import { useEffect, useState } from 'react';
import { ArrowRight, Menu, Moon, Sun, X } from 'lucide-react';
import { GitHubIcon, LinkedInIcon } from './TechIcons';
import styles from './Navbar.module.css';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
];

export default function Navbar({ brandName = 'HAGOS.', settings }) {
  const [active, setActive] = useState('home');
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState(
    () => document.documentElement.dataset.theme || localStorage.getItem('hagos_theme') || 'light'
  );

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.dataset.theme = next;
    localStorage.setItem('hagos_theme', next);
  };

  const githubUrl = settings?.github_url || 'https://github.com/hagos-tesfahaney';
  const linkedinUrl = settings?.linkedin_url || 'https://www.linkedin.com/in/hagos-tesfahaney';

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 18);

      const scrollPos = window.scrollY + 140;
      for (let i = NAV_ITEMS.length - 1; i >= 0; i -= 1) {
        const el = document.getElementById(NAV_ITEMS[i].id);
        if (el && el.offsetTop <= scrollPos) {
          setActive(NAV_ITEMS[i].id);
          break;
        }
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <div className={styles.topBar}>
        <div className={`container ${styles.topBarInner}`}>
          {githubUrl && (
            <a
              href={githubUrl}
              target="_blank"
              rel="noreferrer"
              className={styles.topSocialLink}
              aria-label="GitHub profile"
              title="GitHub"
            >
              <GitHubIcon size={19} />
            </a>
          )}
          {linkedinUrl && (
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className={styles.topSocialLink}
              aria-label="LinkedIn profile"
              title="LinkedIn"
            >
              <LinkedInIcon size={19} />
            </a>
          )}
        </div>
      </div>

      <header className={`${styles.navbar} ${scrolled ? styles.scrolled : ''}`}>

      <div className={styles.mainBar}>
        <div className={`container ${styles.inner}`}>
          <a href="#home" className="brand-logo" aria-label={brandName}>
            <img src="/images/hagos-logo.png" alt={brandName} className="brand-logo-img" />
          </a>

          <nav aria-label="Primary navigation">
            <ul className={styles.links}>
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className={`${styles.link} ${active === item.id ? styles.active : ''}`}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className={styles.actions}>
            <a href="#contact" className={`btn btn-primary ${styles.cta}`}>
              Request project
              <ArrowRight size={16} />
            </a>

            <button
              type="button"
              className={styles.themeBtn}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              onClick={toggleTheme}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <button
              type="button"
              className={styles.mobileMenuBtn}
              aria-label="Toggle menu"
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {menuOpen && (
        <div className={styles.mobileDrawer}>
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={() => setMenuOpen(false)}
              className={active === item.id ? styles.mobileActive : styles.mobileInactive}
            >
              {item.label}
            </a>
          ))}
          <a
            href="#contact"
            className={`btn btn-primary ${styles.mobileCta}`}
            onClick={() => setMenuOpen(false)}
          >
             Request project <ArrowRight size={16} />
          </a>
        </div>
      )}
      </header>
    </>
  );
}
