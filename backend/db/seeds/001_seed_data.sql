-- Seed data for Hagos Tesfahaney's Portfolio (SQL reference copy)
-- Note: Use `npm run db:seed` to seed the full dataset including the bcrypt-hashed admin account.

INSERT INTO about_profile (
  id, greeting, full_name, hero_badge_text, headline_prefix, headline_highlight,
  short_bio, about_heading, about_summary, extended_bio, cv_url, profile_image_url,
  location, years_experience, projects_completed, technologies_used
) VALUES (
  1,
  'Hello, I''m',
  'Hagos Tesfahaney',
  'AI Integration',
  'Building digital experiences through',
  'code & AI.',
  'I''m a full-stack developer passionate about creating innovative solutions, exploring artificial intelligence, and solving real-world problems. I turn ideas into scalable, user-focused web applications across React frontends, clean Node.js APIs, and MySQL databases — integrating practical AI workflows that simplify complex tasks and deliver lasting impact.',
  'A little about what I do.',
  'I''m a developer who loves building useful software, exploring AI, and turning ideas into impactful digital products.',
  'Over the past several years I have designed and shipped full-stack web applications, REST APIs, and AI-assisted workflows end to end — from normalized MySQL schemas and clean layered Node.js architectures to crisp, responsive React interfaces. I care deeply about maintainability, thoughtful UX, and solving measurable problems for real users.',
  NULL,
  '/images/hagos-portrait.jpg',
  'Addis Ababa, Ethiopia · Remote Worldwide',
  3,
  18,
  20
) ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;

INSERT INTO site_settings (setting_key, setting_value, setting_group) VALUES
  ('brand_name', 'HAGOS.', 'branding'),
  ('site_title', 'Hagos Tesfahaney — Full-Stack Developer & AI Builder', 'seo'),
  ('site_description', 'Portfolio of Hagos Tesfahaney, a full-stack software developer specializing in React, Node.js, Express.js, MySQL, and AI integration.', 'seo'),
  ('availability_status', 'true', 'hero'),
  ('availability_text', 'Open to opportunities', 'hero'),
  ('contact_email', 'hagoskebedom2002@gmail.com', 'contact'),
  ('contact_phone', '+251975562230', 'contact'),
  ('github_url', 'https://github.com/hagos-tesfahaney', 'social'),
  ('linkedin_url', 'https://linkedin.com/in/hagos-tesfahaney', 'social'),
  ('twitter_url', '', 'social'),
  ('location', 'Addis Ababa, Ethiopia', 'contact'),
  ('footer_note', 'Designed & built with React, Node.js, and MySQL.', 'branding')
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;
