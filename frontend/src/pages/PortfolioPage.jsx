import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { FALLBACK_PORTFOLIO } from '../data/fallbackData';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import AboutSection from '../components/AboutSection';
import SkillsSection from '../components/SkillsSection';
import ProjectsSection from '../components/ProjectsSection';
import ContactSection from '../components/ContactSection';
import Footer from '../components/Footer';

export default function PortfolioPage() {
  const [data, setData] = useState(FALLBACK_PORTFOLIO);

  useEffect(() => {
    let active = true;

    async function loadPortfolio() {
      const results = await Promise.allSettled([
        api.getSettings(),
        api.getAbout(),
        api.getSkills(),
        api.getProjects(),
      ]);

      if (!active) return;

      const [settingsRes, aboutRes, skillsRes, projectsRes] = results;

      setData((prev) => ({
        settings:
          settingsRes.status === 'fulfilled' && Object.keys(settingsRes.value.data || {}).length > 0
            ? settingsRes.value.data
            : prev.settings,
        profile:
          aboutRes.status === 'fulfilled' && aboutRes.value.data?.profile
            ? aboutRes.value.data.profile
            : prev.profile,
        focusAreas:
          aboutRes.status === 'fulfilled' && aboutRes.value.data?.focusAreas?.length > 0
            ? aboutRes.value.data.focusAreas
            : prev.focusAreas,
        skills:
          skillsRes.status === 'fulfilled' && skillsRes.value.data?.length > 0
            ? skillsRes.value.data
            : prev.skills,
        projects:
          projectsRes.status === 'fulfilled' && projectsRes.value.data?.length > 0
            ? projectsRes.value.data
            : prev.projects,
      }));
    }

    loadPortfolio();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (data.settings?.site_title) {
      document.title = data.settings.site_title;
    }
  }, [data.settings?.site_title]);

  return (
    <>
      <Navbar brandName={data.settings?.brand_name} />
      <main>
        <Hero profile={data.profile} settings={data.settings} />
        <AboutSection profile={data.profile} focusAreas={data.focusAreas} />
        <SkillsSection skills={data.skills} />
        <ProjectsSection projects={data.projects} />
        <ContactSection settings={data.settings} />
      </main>
      <Footer settings={data.settings} />
    </>
  );
}
