/* =========================================================================
   CONTENT.JS — THE SINGLE SOURCE OF TRUTH FOR ALL PORTFOLIO DATA.
   Edit everything here. No other file needs to change when you update
   your name, skills, projects, experience, links, etc.
   ========================================================================= */

const CONTENT = {

  /* ------------------------------------------------ PROFILE */
  profile: {
    name:        'TAHMID ALI',
    role:        'Computer Science Student',
    tagline:     'Vibecoding through my life, making efficient decisions',
    location:    'Sylhet, Bangladesh',
    availability: 'Open to freelance projects',
    email:       'tahmidali789@gmail.com',
    short:       'Larper',
    links: [
      { label: 'GitHub',      link: 'https://github.com/Tahmid-Ali-787' },
      { label: 'LinkedIn',    link: 'https://www.linkedin.com/in/tahmid-ali-6465b5423' },
      { label: 'X / Twitter', link: 'https://x.com/kingwoodsSPKN' },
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
      'I am a Computer Science and Engineering student at Metropolitan ' +
      'University and a developer who loves exploring many different ' +
      'technologies.',
      'I enjoy trying out new tools and I also do competitive programming. ' +
      'Game development, vibe coding and artificial intelligence are the ' +
      'areas I am most curious about.'
    ],
    facts: [
      ['Background',      'Computer Science & Engineering'],
      ['Interests',       'Game development, vibe coding, artificial intelligence'],
      ['Also into',       'Competitive programming'],
      ['Short-term goal', 'Improve my knowledge, develop new skills and gain practical ' +
                          'experience in my field. I also want to grow my communication, ' +
                          'problem-solving and time-management abilities, complete my academic ' +
                          'tasks successfully, and take part in activities that help me grow.'],
      ['Long-term goal',  'Establish myself as a successful professional in my field, gain ' +
                          'valuable experience, achieve financial independence and become an ' +
                          'expert in my profession. I also aspire to take on leadership roles, ' +
                          'make meaningful contributions to society, and keep improving ' +
                          'throughout my career.'],
    ],
  },

  /* ------------------------------------------------------- 3. SKILLS */
  skills: [
    {
      group: 'Programming languages',
      items: ['Java', 'JavaScript', 'Python', 'C++'],
    },
    {
      group: 'Frontend',
      items: ['HTML', 'CSS'],
    },
    {
      group: 'Backend',
      items: ['Node.js'],
    },
    {
      group: 'Frameworks & libraries',
      items: ['React', 'Next.js'],
    },
    {
      group: 'Design tools',
      items: ['Figma', 'Canva'],
    },
    {
      group: 'Development tools',
      items: ['Git', 'GitHub', 'VS Code'],
    },
    {
      group: 'Soft skills',
      items: ['Problem solving', 'Leadership'],
    },
  ],

  /* ------------------------------------------------------ 4. PROJECTS */
  projects: [
    {
      name: 'Game Inventory Management',
      thumb: '🎒',
      desc: 'Categorize your inventory to select the best item quickly without hassle.',
      problem: 'A messy inventory with no description of what an item does creates confusion; this shows everything an item does.',
      role: 'Solo project — the whole project.',
      tech: ['HTML', 'Python'],
      features: ['Add items', 'Delete items', 'Rank items', 'Make builds'],
      results: 'No public metrics recorded yet.',
      links: { source: null, demo: null },
    },
    {
      name: 'ilmpath',
      thumb: '🕌',
      desc: 'A guide to a near-perfect life as willed by the Almighty.',
      problem: 'Teaches people about Islam, clears confusion about certain matters, and builds a vast amount of knowledge about Islam and its way of life.',
      role: 'Frontend',
      tech: ['HTML', 'CSS', 'JavaScript'],
      features: [
        'Track salah, Quran recitation and good deeds',
        'Authentic Islamic teachings through lessons',
        'Ask a Mufti any question for clarification',
      ],
      results: 'No public metrics recorded yet.',
      links: { source: null, demo: null },
    },
  ],

  /* --------------------------------------------- 5. WORK EXPERIENCE (Elden) */
  experience: [],

  /* ----------------------------------------------- 6. EDUCATION (Elden) */
  education: [
    {
      school: 'Metropolitan University',
      degree: 'B.Sc.',
      field: 'Computer Science and Engineering',
      dates: '2024 · present',
      coursework: ['Database', 'Artificial Intelligence', 'Operating Systems'],
      honors: [],
    },
  ],

  /* ------------------------------------------- 7. CERTIFICATIONS (Elden) */
  certifications: [],

  /* -------------------------------------------- 8. ACHIEVEMENTS (Elden) */
  achievements: [],

  /* ----------------------------------------------- 9. SERVICES (Cyber) */
  services: [
    { title: 'Frontend development', blurb: 'Responsive, accessible interfaces built with HTML, CSS, JavaScript, React and Next.js.' },
    { title: 'Web design', blurb: 'Clean, usable layouts and UI in Figma and Canva — from wireframe to polished screens.' },
    { title: 'Cybersecurity', blurb: 'Security-minded development with secure coding practices and basic hardening for web projects.' },
  ],

  /* ------------------------------------------- 10. TESTIMONIALS (Cyber) */
  testimonials: [],

  /* ------------------------------------------------ 11. BLOG (Cyber) */
  blog: [],

  /* ---------------------------------------------- 12. CONTACT (Cyber) */
  contact: {
    heading: 'Open a Channel',
    note: 'The best way to reach me is email — expected reply time: within a year.',
    email: 'tahmidali789@gmail.com',
    socials: [
      { label: 'GitHub',      link: 'https://github.com/Tahmid-Ali-787' },
      { label: 'LinkedIn',    link: 'https://www.linkedin.com/in/tahmid-ali-6465b5423' },
      { label: 'X / Twitter', link: 'https://x.com/kingwoodsSPKN' },
    ],
    availability: 'Open to freelance projects',
  },
};
