/* =========================================================================
   CONTENT.JS — THE SINGLE SOURCE OF TRUTH FOR ALL PORTFOLIO DATA.
   Edit everything here. No other file needs to change when you update
   your name, skills, projects, experience, links, etc.
   ========================================================================= */

const CONTENT = {

  /* ------------------------------------------------ PROFILE */
  profile: {
    name:        'TAHMID ALI',
    role:        'Creative Developer',
    tagline:     'Explore my world. Discover my work.',
    location:    'Sylhet, Bangladesh',                 // ← EDIT: your city
    availability: 'Open to freelance & full-time opportunities',
    email:       'tahmidali789@gmail.com',             // ← EDIT: real email
    short:       'I build playful, high-performance web experiences — ' +
                 'part engineer, part designer, part game-maker.',
    links: [                                          // ← EDIT: real URLs
      { label: 'GitHub',    link: 'https://github.com/tahmid-ali' },
      { label: 'LinkedIn',  link: 'https://linkedin.com/in/tahmid-ali' },
      { label: 'X / Twitter', link: 'https://x.com/tahmid_ali' },
      { label: 'Dribbble',  link: 'https://dribbble.com/tahmid-ali' },
    ],
  },

  /* ------------------------------------------- 1. HOME (Witcher world start) */
  home: {
    heading: 'Welcome, Traveler',
    intro: [
      'My name is Tahmid Ali and this island realm is my portfolio in disguise.',
      'Run, jump and explore three connected worlds. Walk up to glowing ' +
      'objects and press E to open each portfolio section.',
      'Nothing here is gated — every world, portal and section is open to you.'
    ],
    controls: [
      ['A / D',         'Move left / right'],
      ['SPACE',         'Jump (also W / ↑ · hold for a floaty arc)'],
      ['E',             'Look at / inspect the glowing object next to you'],
      ['X / LEFT CLICK','Attack — strike enemies to drain their health'],
      ['M',             'Open the world map'],
      ['P',             'Open the classic portfolio index'],
      ['ESC',           'Close panels'],
    ],
  },

  /* ------------------------------------------------------- 2. ABOUT ME */
  about: {
    heading: 'About Me',
    paragraphs: [
      'I am a creative developer with 6 years of experience building ' +
      'websites, web-apps and browser games. I started as a graphic designer, ' +
      'fell in love with code, and now live somewhere between pixels and ' +
      'pull requests.',
      'My background is frontend-heavy: real-time interfaces, animations and ' +
      'interactive storytelling — but I ship full-stack features when the ' +
      'project calls for it.',
      'Outside of work I draw pixel art, speedrun roguelikes, and compose ' +
      'chiptune loops for small games.'
    ],
    facts: [
      ['Professional background', '6 years · frontend developer → creative developer'],
      ['Interests',               'Game design, pixel art, motion design, teaching'],
      ['Creative philosophy',     'Make it playful, make it fast, make it inclusive'],
      ['Long-term goal',          'Ship a commercial indie game made in HTML + Canvas'],
      ['Short-term goal',         'Master shaders & generative art in WebGL'],
    ],
  },

  /* ------------------------------------------------------- 3. SKILLS */
  skills: [
    {
      group: 'Programming languages',
      items: ['JavaScript (ES2024)', 'TypeScript', 'HTML5 & CSS3', 'PHP', 'SQL', 'GLSL basics'],
    },
    {
      group: 'Frontend technologies',
      items: ['React', 'Vue 3', 'Canvas 2D', 'WebGL / Three.js', 'Web Animations API', 'Vite', 'Accessibility (WCAG)'],
    },
    {
      group: 'Backend technologies',
      items: ['Node.js', 'Express', 'REST & WebSocket APIs', 'Supabase', 'PostgreSQL', 'Basic Docker'],
    },
    {
      group: 'Frameworks & libraries',
      items: ['Next.js', 'Nuxt', 'Phaser 3', 'Tailwind CSS', 'GSAP'],
    },
    {
      group: 'Design tools',
      items: ['Aseprite', 'Figma', 'Blender (3D basics)', 'Krita'],
    },
    {
      group: 'Development tools',
      items: ['Git & GitHub Actions', 'Playwright', 'Lighthouse & profiling', 'Storybook'],
    },
    {
      group: 'Soft skills',
      items: ['Clear async communication', 'Mentoring juniors', 'Scope-safe estimation', 'Design–dev bridge'],
    },
  ],

  /* ------------------------------------------------------ 4. PROJECTS */
  projects: [
    {
      name: 'Realms Portfolio (this site)',
      thumb: '🎮', // emoji placeholder or image URL — swap freely
      desc: 'A playable 2D platformer portfolio: three connected pixel-art worlds holding all twelve portfolio sections.',
      problem: 'Classic long-scroll portfolios bore visitors within seconds. I wanted something people *remember*.',
      role: 'Solo project — game engine, pixel art, level design, chiptune audio, content.',
      tech: ['Vanilla JS', 'Canvas 2D', 'Web Audio API', 'localStorage'],
      features: ['Three interconnected worlds', 'Real platformer physics', 'Procedural pixel art & audio', 'Full classic portfolio fallback'],
      results: 'Demo scenes shared around small dev circles; noticeably longer visitor sessions than my old site.',
      links: { source: 'https://github.com/your-username/realms-portfolio', demo: null },
    },
    {
      name: 'Skycastle — browser roguelike platformer',
      thumb: '🪶',
      desc: 'Weekly-updated roguelike platformer played by thousands in the browser, zero install.',
      problem: 'Web games in this genre felt either heavy (multi-MB bundles) or shallow. Skycastle targets <1 MB and 60 fps on a mid-range phone.',
      role: 'Engine architecture, content pipeline, community, monetization experiments.',
      tech: ['JavaScript', 'Canvas 2D', 'Procedural generation', 'Sapphira backend (Node)'],
      features: ['Procedural biomes', 'Daily seeded runs', 'Replay sharing via URL hash', 'Controller + touch support'],
      results: '60k sessions, average run length 9 minutes, featured on two indie-game newsletters.',
      links: { source: 'https://github.com/your-username/skycastle', demo: 'https://your-username.itch.io/skycastle' },
    },
    {
      name: 'Kestrel Design System',
      thumb: '🪁',
      desc: 'A compact component library with motion-first defaults for a fintech revamp.',
      problem: 'Five product teams shipped five kinds of buttons and inconsistent loading states.',
      role: 'Lead frontend dev (3-person core team): tokens, docs site, migration tooling.',
      tech: ['TypeScript', 'React', 'Storybook', 'Figma API', 'GitHub Actions'],
      features: ['Design tokens synced from Figma', 'Bundle < 22 kB core', 'Motion reduced automatically per OS setting'],
      results: 'Adopted by 4 of 5 teams in 2 months; UI bug reports about consistency dropped ~40%.',
      links: { source: 'https://github.com/your-username/kestrel', demo: null },
    },
  ],

  /* --------------------------------------------- 5. WORK EXPERIENCE (Elden) */
  experience: [
    {
      org: 'Freelance — self-employed',
      title: 'Creative Developer',
      dates: '2023 · present',
      duties: [
        'Design & build interactive marketing sites and micro-games for agencies',
        'Performance budgets: every site shipped under 300 kB JS',
      ],
      tech: ['JavaScript/TS', 'Canvas & WebGL', 'GSAP', 'Node'],
      achievements: ['4 sites won Awwwards Honorable Mentions', 'Grew a 2-person studio partnership'],
      link: 'https://your-username.dev/freelance',
    },
    {
      org: 'Brightcloud Studio',
      title: 'Frontend Developer',
      dates: '2021 · 2023',
      duties: [
        'Owned the real-time dashboard for 40k daily users',
        'Led accessibility overhaul to WCAG AA across the product',
      ],
      tech: ['React', 'TypeScript', 'WebSocket', 'Storybook'],
      achievements: ['Cut dashboard Time-to-Interactive from 4.1s to 1.2s', 'Mentored two junior developers'],
      link: null,
    },
    {
      org: 'Pixelry Agency',
      title: 'Web Developer',
      dates: '2019 · 2021',
      duties: [
        'Built 20+ client sites on WordPress & custom stacks',
        'Introduced a shared build pipeline and lint standards',
      ],
      tech: ['JavaScript', 'PHP', 'SCSS', 'Webpack'],
      achievements: ['Agency delivery time per site dropped from 3 weeks → 8 days'],
      link: null,
    },
  ],

  /* ----------------------------------------------- 6. EDUCATION (Elden) */
  education: [
    {
      school: 'Boğaziçi University',
      degree: 'B.Sc.',
      field: 'Computer Engineering',
      dates: '2015 · 2019',
      coursework: ['Data structures & algorithms', 'Computer graphics', 'Human–computer interaction', 'Databases'],
      honors: ['Graduation project: physics sandbox for kids (best demo award)'],
    },
    {
      school: 'GameDev.tv / European independent courses',
      degree: 'Certificates & self-study',
      field: '2D game art & workshop sound design',
      dates: '2019 · ongoing',
      coursework: ['Pixel art fundamentals (Aseprite)', 'Foley & chiptune arrangement'],
      honors: [],
    },
  ],

  /* ------------------------------------------- 7. CERTIFICATIONS (Elden) */
  certifications: [
    { name: 'AWS Certified Cloud Practitioner', org: 'Amazon Web Services', date: '2022', id: 'AWS-CP-7F41', link: null },
    { name: 'Google UX Design Professional Certificate', org: 'Google · Coursera', date: '2021', id: 'GOOGLE-UX-2291', link: 'https://coursera.org/verify/fake-id-2291' },
    { name: 'Microsoft Certified: Azure Fundamentals (AZ-900)', org: 'Microsoft', date: '2020', id: 'MS-900-1183', link: null },
    { name: 'freeCodeCamp Responsive Web Design', org: 'freeCodeCamp', date: '2019', id: null, link: null },
  ],

  /* -------------------------------------------- 8. ACHIEVEMENTS (Elden) */
  achievements: [
    { name: 'Awwwards — Honorable Mention', desc: 'For the “Kraft” interactive product site (creative dev & motion).', date: '2024', org: 'Awwwards', link: null },
    { name: 'Game Jam Winner — “Tiny Realms”', desc: '1st place / 87 teams at Global Game Jam local site; built a 2-player co-op puzzle platformer in 48h.', date: '2023', org: 'Global Game Jam', link: null },
    { name: 'Speaker — FrontendFest 2023', desc: 'Talk: “Scroll-driven storytelling with zero libraries”.', date: '2023', org: 'FrontendFest', link: 'https://your-username.dev/talks/frontendfest-2023' },
    { name: 'Open-source maintainer of the year nominee', desc: 'For kestrel-ui, a lightweight accessible component set (community nomination).', date: '2022', org: 'OpenStack Community Summit (local)', link: null },
  ],

  /* ----------------------------------------------- 9. SERVICES (Cyber) */
  services: [
    { title: 'Web development', blurb: 'Full websites & apps — from architecture to deploy, accessible and fast by default.' },
    { title: 'Frontend engineering', blurb: 'Component systems, real-time UIs, animation and performance budgets.' },
    { title: 'Backend development', blurb: 'APIs, realtime data (WebSocket), auth and databases on Node & Postgres stacks.' },
    { title: 'UI / UX design', blurb: 'Wireframes → polished UI kits, prototypes in Figma, design tokens that survive contact with code.' },
    { title: 'Game development', blurb: 'Browser games in Canvas/Phaser — marketing minigames, interactive ads, playable demos.' },
    { title: 'Creative coding', blurb: 'Generative visuals, scrollytelling, WebGL experiments and data-art installations.' },
  ],

  /* ------------------------------------------- 10. TESTIMONIALS (Cyber) */
  testimonials: [
    { quote: 'Alex turned our brief into a playable world. The launch got more shares than our paid campaign.', name: 'Mira K.', role: 'Marketing Lead, Nimbus Toys' },
    { quote: 'Rare mix: ships like an engineer, designs like an artist. Our design system finally stuck.', name: 'Tomasz W.', role: 'Product Manager, Kestrel' },
    { quote: 'Handed over a game jam concept; Alex had it running 60fps on school tablets within two weeks.', name: 'Leyla A.', role: 'EdTech Founder' },
  ],

  /* ------------------------------------------------ 11. BLOG (Cyber) */
  blog: [
    { title: 'A platformer physics engine in 300 lines', date: '2025-08-14', tags: ['JavaScript', 'Game dev'], excerpt: 'The exact collision, coyote-time and jump-buffering trick set that powers this website.' },
    { title: 'Choosing pixel-art constraints before you open Aseprite', date: '2025-05-02', tags: ['Pixel art', 'Design'], excerpt: 'Why picking 3 shades and a 16px grid first makes your sprites 10× faster to draw.' },
    { title: 'Scroll storytelling without libraries', date: '2024-11-21', tags: ['Creative coding'], excerpt: 'A tiny IntersectionObserver pattern that powers scrollytelling sites under 60 kB.' },
  ],

  /* ---------------------------------------------- 12. CONTACT (Cyber) */
  contact: {
    heading: 'Open a Channel',
    note: 'The best way to reach me is email — I answer within 48 hours. For anything urgent, ping me on X.',
    email: 'hello@tahmidali.dev',
    socials: [
      { label: 'GitHub',    link: 'https://github.com/tahmid-ali' },
      { label: 'LinkedIn',  link: 'https://linkedin.com/in/tahmid-ali' },
      { label: 'X / Twitter', link: 'https://x.com/tahmid_ali' },
      { label: 'Dribbble',  link: 'https://dribbble.com/tahmid-ali' },
    ],
    availability: 'Booking freelance projects for Q1 next year.',
  },
};
