
const bcrypt = require('bcryptjs');
const { pool, closePool } = require('../database');
const env = require('../../config/env');

async function seed() {
  const connection = await pool.getConnection();

  try {
    console.log('🌱 Seeding database...');

    // 1. Admin account
    const passwordHash = await bcrypt.hash(env.adminSeed.password, 12);

    await connection.execute(
      `INSERT INTO admins (name, email, password_hash, role)
       VALUES (?, ?, ?, 'admin')
       ON DUPLICATE KEY UPDATE name = VALUES(name)`,
      [env.adminSeed.name, env.adminSeed.email.toLowerCase(), passwordHash]
    );

    // 2. About profile
    await connection.execute(
      `INSERT INTO about_profile (
        id, greeting, full_name, hero_badge_text, headline_prefix,
        headline_highlight, short_bio, about_heading, about_summary,
        extended_bio, cv_url, cv_filename, profile_image_url, location,
        years_experience, projects_completed, technologies_used
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE id = id`,
      [
        "Hello, I'm",
        'Hagos Tesfahaney',
        'Full-Stack Development & AI Integration',
        'Building digital experiences through',
        'code & AI.',
        "I'm a full-stack developer passionate about creating innovative solutions, exploring artificial intelligence, and solving real-world problems.",
        'A little about what I do.',
        "I'm a developer who loves building useful software, exploring AI, and turning ideas into impactful digital products.",
        'Over the past several years I have designed and shipped full-stack web applications, REST APIs, and AI-assisted workflows end to end — from normalized MySQL schemas and clean layered Node.js architectures to crisp, responsive React interfaces. I care deeply about maintainability, thoughtful UX, and solving measurable problems for real users.',
        null,
        null,
        '/images/hagos-portrait.jpg',
        'Addis Ababa, Ethiopia · Remote Worldwide',
        3,
        18,
        20,
      ]
    );

    // 3. Focus Areas
    const [existingFocus] = await connection.execute(
      'SELECT COUNT(*) AS count FROM focus_areas'
    );

    if (Number(existingFocus[0].count) === 0) {
      const focusAreas = [
        [
          'Software Development',
          'End-to-end web apps built with React, Node.js, and clean layered APIs.',
          'Laptop',
          1,
        ],
        [
          'Artificial Intelligence',
          'Integrating LLMs, semantic search, and Python ML pipelines into real products.',
          'Cpu',
          2,
        ],
        [
          'Problem Solving',
          'Turning complex business requirements into reliable, scalable digital tools.',
          'Lightbulb',
          3,
        ],
      ];

      for (const area of focusAreas) {
        await connection.execute(
          `INSERT INTO focus_areas
           (title, description, icon, sort_order, is_active)
           VALUES (?, ?, ?, ?, 1)`,
          area
        );
      }
    }

    // 4. Skills
    const skills = [
      [
        'React',
        'Frontend',
        'Functional components, hooks, state & props, context, routing, and reusable UI architecture.',
        94,
        'Atom',
        1,
        1,
      ],
      [
        'Node.js',
        'Backend',
        'Event-driven server runtime, async/await patterns, file streams, modules, and scalable backend services.',
        92,
        'Server',
        1,
        2,
      ],
      [
        'MySQL',
        'Database',
        'Relational schema design, joins, indexing, transactions, prepared statements, and query optimization.',
        90,
        'Database',
        1,
        3,
      ],
      [
        'JavaScript',
        'programming',
        'ES6+ syntax, closures, promises, DOM manipulation, fetch API, and modular code patterns.',
        95,
        'FileCode',
        0,
        4,
      ],
      [
        'TypeScript',
        'programming',
        'Static typing, interfaces, generics, type narrowing, and safer full-stack codebases.',
        86,
        'Braces',
        0,
        5,
      ],
      [
        'Express.js',
        'Backend',
        'Middleware pipelines, modular routers, JWT auth, Zod validation, and centralized error handling.',
        92,
        'Route',
        0,
        6,
      ],
      [
        'REST APIs',
        'Backend',
        'Clean resource endpoints, HTTP status codes, pagination, filtering, rate limiting, and CORS security.',
        94,
        'Webhook',
        0,
        7,
      ],
      [
        'LLM Integration',
        'Artificial intelligence',
        'Prompt engineering, API orchestration, context retrieval, structured outputs, and AI-assisted workflows.',
        85,
        'Sparkles',
        0,
        8,
      ],
      [
        'Git & GitHub',
        'Tools',
        'Branching workflows, pull requests, merge conflict resolution, versioning, and collaborative code reviews.',
        91,
        'GitBranch',
        0,
        9,
      ],
    ];

    for (const skill of skills) {
      await connection.execute(
        `INSERT INTO skills (
          name, category, description, proficiency, icon,
          is_featured_hero, sort_order
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          category = VALUES(category),
          description = VALUES(description),
          proficiency = VALUES(proficiency),
          icon = VALUES(icon),
          is_featured_hero = VALUES(is_featured_hero),
          sort_order = VALUES(sort_order)`,
        skill
      );
    }

    console.log('✅ Skills seeded.');

    // 5. Projects
    const projects = [
      {
        title: 'Evangadi Forum',
        slug: 'evangadi-forum',
        short_description:
          'Learn together. Ask with context. Technical Q&A forum with keyword and AI similarity search, markdown, code blocks, and peer-review threads.',
        full_description:
          'Built for coursework and peer review, Evangadi Forum combines a low-friction workflow for asking and answering technical questions with both keyword and AI similarity search modes. Readable markdown threads, code blocks, and structured replies build a searchable cohort knowledge base.',
        category: 'Full-Stack',
        tech_stack: ['React', 'Node.js', 'Express.js', 'MySQL', 'AI Search'],
        image_url: '/images/project-evangadi-forum.jpeg',
        live_url: 'https://hagosaiforum.netlify.app/',
        github_url: null,
        highlights: [
          'Dual keyword and AI similarity search modes for finding relevant threads',
          'Visible reasoning with markdown formatting, code blocks, and clear replies',
          'Low-friction single layout for asking, answering, and browsing results',
        ],
        is_featured: 1,
        status: 'completed',
        sort_order: 1,
      },
      {
        title: 'ChatGPT Clone',
        slug: 'chatgpt-clone',
        short_description:
          'A responsive conversational AI workspace featuring a clean chat composer, prompt/response threads, and streamlined LLM interaction flows.',
        full_description:
          'Built to deliver a fast, familiar AI assistant experience in the browser, this ChatGPT Clone pairs a minimalist sidebar-and-thread layout with smooth React state handling and structured API-driven message rendering.',
        category: 'AI & ML',
        tech_stack: ['React', 'JavaScript', 'REST APIs', 'LLM Integration'],
        image_url: '/images/project-chatgpt-clone.jpeg',
        live_url: 'https://hagosgptclone.netlify.app/',
        github_url: null,
        highlights: [
          'Conversation-first UI with clear prompt bubbles and AI responses',
          'Interactive message state and smooth scrolling with React hooks',
          'Deployed live on Netlify for quick access across devices',
        ],
        is_featured: 1,
        status: 'completed',
        sort_order: 2,
      },
      {
        title: 'Zoyel Bookkeeping',
        slug: 'zoyel-bookkeeping',
        short_description:
          'Virtual bookkeeping website for small and mid-size businesses covering monthly bookkeeping, catch-up & clean-up, P&L reports, and QuickBooks Online.',
        full_description:
          'Zoyel Bookkeeping is a production business website showcasing virtual financial management services: monthly transaction recording and bank reconciliations, catch-up and clean-up for historical backlogs, monthly P&L statements and balance sheets, and QuickBooks Online integration.',
        category: 'Frontend',
        tech_stack: ['React', 'JavaScript', 'QuickBooks', 'Responsive UI'],
        image_url: '/images/project-zoyel.jpeg',
        live_url: 'https://zoyelbookkeeping.com/',
        github_url: null,
        highlights: [
          'Monthly bookkeeping, bank/card reconciliations, and tax-ready statements',
          'Catch-up & clean-up services for historical backlogs and chart of accounts',
          'Profit & Loss (P&L) reporting, balance sheets, and QuickBooks Online workflows',
        ],
        is_featured: 1,
        status: 'completed',
        sort_order: 3,
      },
    ];

    for (const project of projects) {
      await connection.execute(
        `INSERT INTO projects (
          title, slug, short_description, full_description, category,
          tech_stack, image_url, live_url, github_url, highlights,
          is_featured, status, sort_order
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          title = VALUES(title),
          short_description = VALUES(short_description),
          full_description = VALUES(full_description),
          tech_stack = VALUES(tech_stack),
          image_url = VALUES(image_url),
          live_url = VALUES(live_url),
          github_url = VALUES(github_url),
          highlights = VALUES(highlights),
          sort_order = VALUES(sort_order)`,
        [
          project.title,
          project.slug,
          project.short_description,
          project.full_description,
          project.category,
          JSON.stringify(project.tech_stack),
          project.image_url,
          project.live_url,
          project.github_url,
          JSON.stringify(project.highlights),
          project.is_featured,
          project.status,
          project.sort_order,
        ]
      );
    }

    console.log('✅ Projects seeded.');

    // 6. Experiences
    const [existingExp] = await connection.execute(
      'SELECT COUNT(*) AS count FROM experiences'
    );

    if (Number(existingExp[0].count) === 0) {
      const experiences = [
        [
          'Full-Stack Software Developer',
          'Independent & Freelance',
          'Remote',
          'Full-time',
          '2024-01-01',
          null,
          1,
          'Architecting and delivering full-stack web products and AI-enhanced internal tools for startups and small businesses.',
          JSON.stringify([
            'Delivered end-to-end React, Node.js, Express, and MySQL platforms from database design to deployment.',
            'Integrated LLM-powered search and summarization workflows using Python APIs.',
            'Improved API reliability with Zod validation, centralized error handling, and JWT security.',
          ]),
          1,
        ],
        [
          'Software Engineering Intern',
          'Abyssinia Digital Labs',
          'Addis Ababa, Ethiopia',
          'Internship',
          '2023-03-01',
          '2023-12-15',
          0,
          'Collaborated with a cross-functional engineering team to build responsive client portals and modernize REST endpoints.',
          JSON.stringify([
            'Refactored legacy endpoints into layered services and repositories, cutting bug regressions.',
            'Built reusable React UI components aligned with the team design system.',
            'Optimized MySQL queries to reduce dashboard load times by 40%.',
          ]),
          2,
        ],
      ];

      for (const exp of experiences) {
        await connection.execute(
          `INSERT INTO experiences (
            role, company, location, employment_type, start_date,
            end_date, is_current, description, highlights, sort_order
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          exp
        );
      }
    }

    // 7. Education
    const [existingEdu] = await connection.execute(
      'SELECT COUNT(*) AS count FROM educations'
    );

    if (Number(existingEdu[0].count) === 0) {
      const educations = [
        [
          'B.Sc. in Computer Science / Software Engineering',
          'Addis Ababa University',
          'Addis Ababa, Ethiopia',
          'Software Engineering & Artificial Intelligence',
          2020,
          2024,
          'First Class Honors',
          'Focused on algorithms, database systems, distributed web architectures, and applied machine learning.',
          1,
        ],
      ];

      for (const edu of educations) {
        await connection.execute(
          `INSERT INTO educations (
            degree, institution, location, field_of_study, start_year,
            end_year, grade, description, sort_order
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          edu
        );
      }
    }

    // 8. Site settings
    const settings = [
      ['brand_name', 'HAGOS.', 'branding'],
      ['site_title', 'Hagos Tesfahaney — Full-Stack Developer & AI Builder', 'seo'],
      [
        'site_description',
        'Portfolio of Hagos Tesfahaney, a full-stack software developer specializing in React, Node.js, Python, MySQL, and AI integration.',
        'seo',
      ],
      ['availability_status', 'true', 'hero'],
      ['availability_text', 'Open to opportunities', 'hero'],
      ['contact_email', 'hagoskebedom2002@gmail.com', 'contact'],
      ['contact_phone', '+251975562230', 'contact'],
      ['github_url', 'https://github.com/hagostesfahaney', 'social'],
      ['linkedin_url', 'https://linkedin.com/in/hagostesfahaney', 'social'],
      ['twitter_url', '', 'social'],
      ['location', 'Addis Ababa, Ethiopia', 'contact'],
      ['footer_note', 'Designed & built with React, Node.js, and MySQL.', 'branding'],
    ];

    for (const [key, value, group] of settings) {
      await connection.execute(
        `INSERT INTO site_settings (setting_key, setting_value, setting_group)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE setting_group = VALUES(setting_group)`,
        [key, value, group]
      );
    }

    console.log(`✅ Seed completed. Admin email: ${env.adminSeed.email}`);
  } finally {
    connection.release();
    await closePool();
  }
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err.message);
  process.exit(1);
});
