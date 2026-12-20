// Mirrors backend/src/database/seeds/runSeed.js for instant preview when MySQL is not started yet.
// Live API responses from /api/* always take precedence once connected.

export const FALLBACK_PORTFOLIO = {
  settings: {
    brand_name: 'HAGOS.',
    site_title: 'Hagos Tesfahaney — Full-Stack Developer & AI Builder',
    availability_status: 'true',
    availability_text: 'Open to opportunities',
    contact_email: 'hagoskebedom2002@gmail.com',
    contact_phone: '+251975562230',
    github_url: 'https://github.com/hagos-tesfahaney',
    linkedin_url: 'https://www.linkedin.com/in/hagos-tesfahaney',
    twitter_url: '',
    location: 'Addis Ababa, Ethiopia',
    footer_note: 'Designed & built with React, Node.js, and MySQL.',
  },
  profile: {
    greeting: "Hello, I'm",
    full_name: 'Hagos Tesfahaney',
    hero_badge_text: 'Full-Stack Development & AI Integration',
    headline_prefix: 'Building digital experiences through',
    headline_highlight: 'code & AI.',
    short_bio:
      "I'm a full-stack developer passionate about creating innovative solutions, exploring artificial intelligence, and solving real-world problems.",
    about_heading: 'A little about what I do.',
    about_summary:
      "I'm a developer who loves building useful software, exploring AI, and turning ideas into impactful digital products.",
    extended_bio:
      'Over the past several years I have designed and shipped full-stack web applications, REST APIs, and AI-assisted workflows end to end — from normalized MySQL schemas and clean layered Node.js architectures to crisp, responsive React interfaces. I care deeply about maintainability, thoughtful UX, and solving measurable problems for real users.',
    cv_url: null,
    profile_image_url: '/images/hagos-portrait.jpg',
    location: 'Addis Ababa, Ethiopia · Remote Worldwide',
    years_experience: 3,
    projects_completed: 18,
    technologies_used: 20,
  },
  focusAreas: [
    {
      id: 1,
      title: 'Software Development',
      description: 'End-to-end web apps built with React, Node.js express, mysql, and clean layered APIs.',
      icon: 'Laptop',
      is_active: true,
    },
    {
      id: 2,
      title: 'Artificial Intelligence',
      description: 'Integrating LLMs, semantic search, and RAG into real products.',
      icon: 'Cpu',
      is_active: true,
    },
    {
      id: 3,
      title: 'Problem Solving',
      description: 'Turning complex business requirements into reliable, scalable digital tools.',
      icon: 'Lightbulb',
      is_active: true,
    },
  ],
  skills: [
    {
      id: 1,
      name: 'React',
      category: 'Frontend',
      description:
        'Functional components, hooks, state & props, context, routing, and reusable UI architecture.',
      icon: 'Atom',
      is_featured_hero: true,
    },
    {
      id: 2,
      name: 'Node.js',
      category: 'Backend',
      description:
        'Event-driven server runtime, async/await patterns, file streams, modules, and scalable backend services.',
      icon: 'Server',
      is_featured_hero: true,
    },
    {
      id: 4,
      name: 'MySQL',
      category: 'Database',
      description:
        'Relational schema design, joins, indexing, transactions, prepared statements, and query optimization.',
      icon: 'Database',
      is_featured_hero: true,
    },
    {
      id: 5,
      name: 'JavaScript',
      category: 'Frontend',
      description:
        'ES6+ syntax, closures, promises, DOM manipulation, fetch API, and modular code patterns.',
      icon: 'FileCode',
      is_featured_hero: false,
    },
    {
      id: 6,
      name: 'TypeScript',
      category: 'Frontend',
      description:
        'Static typing, interfaces, generics, type narrowing, and safer full-stack codebases.',
      icon: 'Braces',
      is_featured_hero: false,
    },
    {
      id: 7,
      name: 'Express.js',
      category: 'Backend',
      description:
        'Middleware pipelines, modular routers, JWT auth, Zod validation, and centralized error handling.',
      icon: 'Route',
      is_featured_hero: false,
    },
    {
      id: 8,
      name: 'REST APIs',
      category: 'Backend',
      description:
        'Clean resource endpoints, HTTP status codes, pagination, filtering, rate limiting, and CORS security.',
      icon: 'Webhook',
      is_featured_hero: false,
    },
    {
      id: 9,
      name: 'LLM Integration',
      category: 'AI & Data',
      description:
        'Prompt engineering, API orchestration, context retrieval, structured outputs, and AI-assisted workflows.',
      icon: 'Sparkles',
      is_featured_hero: false,
    },
    {
      id: 11,
      name: 'Git & GitHub',
      category: 'Tools',
      description:
        'Branching workflows, pull requests, merge conflict resolution, versioning, and collaborative code reviews.',
      icon: 'GitBranch',
      is_featured_hero: false,
    },
  ],
  projects: [
    {
      id: 1,
      title: 'Evangadi Forum',
      slug: 'evangadi-forum',
      short_description:
        'Learn together. Ask with context. Technical Q&A forum with keyword and AI similarity search, markdown, code blocks, and peer-review threads.',
      full_description:
        'Built for coursework and peer review, Evangadi Forum combines a low-friction workflow for asking and answering technical questions with both keyword and AI similarity search modes. Readable markdown threads, code blocks, and structured replies build a searchable cohort knowledge base.',
      category: 'Full-Stack',
      tech_stack: ['React', 'Node.js', 'Express.js', 'MySQL', 'AI Search'],
      image_url: '/images/project-evangadi-forum.jpeg',
      live_url: 'https://ai-powered-evangadi-forum-lemon.vercel.app/',
      github_url: null,
      highlights: [
        'Dual keyword and AI similarity search modes for finding relevant threads',
        'Visible reasoning with markdown formatting, code blocks, and clear replies',
        'Low-friction single layout for asking, answering, and browsing results',
      ],
      is_featured: true,
      status: 'completed',
    },
    {
      id: 2,
      title: 'ChatGPT Clone',
      slug: 'chatgpt-clone',
      short_description:
        'A responsive conversational AI workspace featuring a clean chat composer, prompt/response threads, and streamlined LLM interaction flows.',
      full_description:
        'Built to deliver a fast, familiar AI assistant experience in the browser, this ChatGPT Clone pairs a minimalist sidebar-and-thread layout with smooth React state handling and structured API-driven message rendering.',
      category: 'AI & ML',
      tech_stack: ['React', 'JavaScript', 'REST APIs', 'LLM Integration'],
      image_url: '/images/project-chatgpt-clone.jpeg',
      live_url: 'https://hagosgptclone.vercel.app/',
      github_url: null,
      highlights: [
        'Conversation-first UI with clear prompt bubbles and AI responses',
        'Interactive message state and smooth scrolling with React hooks',
        'Deployed live on Netlify for quick access across devices',
      ],
      is_featured: true,
      status: 'completed',
    },
    {
      id: 3,
      title: 'Zoyel Bookkeeping',
      slug: 'zoyel-bookkeeping',
      short_description:
        'Virtual bookkeeping website for small and mid-size businesses covering monthly bookkeeping, catch-up & clean-up, P&L reports, and QuickBooks Online.',
      full_description:
        'Zoyel Bookkeeping is a production business website showcasing virtual financial management services: monthly transaction recording and bank reconciliations, catch-up and clean-up for historical backlogs, monthly P&L statements and balance sheets, and QuickBooks Online integration.',
      category: 'Business Web',
      tech_stack: ['React', 'JavaScript', 'QuickBooks', 'Responsive UI'],
      image_url: '/images/project-zoyel.jpeg',
      live_url: 'https://zoyelbookkeeping.com/',
      github_url: null,
      highlights: [
        'Monthly bookkeeping, bank/card reconciliations, and tax-ready statements',
        'Catch-up & clean-up services for historical backlogs and chart of accounts',
        'Profit & Loss (P&L) reporting, balance sheets, and QuickBooks Online workflows',
      ],
      is_featured: true,
      status: 'completed',
    },
  ],
  experiences: [
    {
      id: 1,
      role: 'Full-Stack Software Developer',
      company: 'Independent & Freelance',
      location: 'Remote',
      employment_type: 'Full-time',
      start_date: '2024-01-01',
      end_date: null,
      is_current: true,
      description:
        'Architecting and delivering full-stack web products and AI-enhanced internal tools for startups and small businesses.',
      highlights: [
        'Delivered end-to-end React, Node.js, Express, and MySQL platforms from database design to deployment.',
        'Integrated LLM-powered search and summarization workflows using Python APIs.',
        'Improved API reliability with Zod validation, centralized error handling, and JWT security.',
      ],
    },
    {
      id: 2,
      role: 'Software Engineering Intern',
      company: 'Abyssinia Digital Labs',
      location: 'Addis Ababa, Ethiopia',
      employment_type: 'Internship',
      start_date: '2023-03-01',
      end_date: '2023-12-15',
      is_current: false,
      description:
        'Collaborated with a cross-functional engineering team to build responsive client portals and modernize REST endpoints.',
      highlights: [
        'Refactored legacy endpoints into layered services and repositories, cutting bug regressions.',
        'Built reusable React UI components aligned with the team design system.',
        'Optimized MySQL queries to reduce dashboard load times by 40%.',
      ],
    },
  ],
  educations: [
    {
      id: 1,
      degree: 'B.Sc. in Computer Science / Software Engineering',
      institution: 'Addis Ababa University',
      location: 'Addis Ababa, Ethiopia',
      field_of_study: 'Software Engineering & Artificial Intelligence',
      start_year: 2020,
      end_year: 2024,
      grade: 'First Class Honors',
      description:
        'Focused on algorithms, database systems, distributed web architectures, and applied machine learning.',
    },
  ],
};
