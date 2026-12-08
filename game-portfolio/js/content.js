/* =========================================================================
   CONTENT.JS — THE SINGLE SOURCE OF TRUTH FOR ALL PORTFOLIO DATA.
   Edit everything here. No other file needs to change when you update
   your name, skills, projects, experience, links, etc.
   Empty lists ( [] ) show a friendly "nothing here yet" message in-game.
   ========================================================================= */

const CONTENT = {

  /* ------------------------------------------------ PROFILE */
  profile: {
    name:        "TAHMID ALI",
    role:        "Computer Science Student",
    tagline:     "Vibecoding through my life, making efficient decisions",
    location:    "Sylhet, Bangladesh",
    availability: "Open to freelance projects",
    email:       "tahmidali789@gmail.com",
    short:       "Larper",
    links: [
      { label: "GitHub",      link: "https://github.com/Tahmid-Ali-787" },
      { label: "LinkedIn",    link: "https://www.linkedin.com/in/tahmid-ali-6465b5423" },
      { label: "X / Twitter", link: "https://x.com/kingwoodsSPKN" },
    ],
  },

  /* ------------------------------------------- 1. HOME (Witcher world start) */
  home: {
    heading: "Welcome, Traveler",
    intro: [
      "My name is Tahmid Ali, a Computer Science and Engineering student from Sylhet, Bangladesh. This realm is my portfolio in disguise.",
      "Run, jump and explore three connected worlds. Walk up to glowing " +
      "objects and press E to open each portfolio section.",
      "Nothing here is gated — every world, portal and section is open to you."
    ],
    controls: [
      ["A / D",         "Move left / right"],
      ["SPACE",         "Jump (also W / ↑ · hold for a floaty arc)"],
      ["E",             "Look at / inspect the glowing object next to you"],
      ["X / LEFT CLICK","Attack — strike enemies to drain their health"],
      ["M",             "Open the world map"],
      ["P",             "Open the classic portfolio index"],
      ["ESC",           "Close panels"],
    ],
  },

  /* ------------------------------------------------------- 2. ABOUT ME */
  about: {
    heading: "About Me",
    paragraphs: [
      "I'm a passionate developer exploring many different technologies. I love trying out new tools often.",
      "I also do competitive programming."
    ],
    facts: [
      ["Background",      "Computer Science and Engineering"],
      ["Interests",       "GameDev, Vibe Coding, Artificial Intelligence"],
      ["Short-term goal", "To improve my knowledge, develop new skills, and gain practical experience in my field. I also want to improve my communication, problem-solving, and time-management abilities. I aim to complete my academic tasks successfully and participate in activities that help me grow."],
      ["Long-term goal",  "To establish myself as a successful professional in my chosen field. I want to gain valuable experience, achieve financial independence, and become an expert in my profession. I also aspire to take on leadership roles, make meaningful contributions to society, and continue improving myself throughout my career."],
    ],
  },

  /* ------------------------------------------------------- 3. SKILLS */
  skills: [
    { group: "Programming languages", items: ["Java", "JavaScript", "Python", "C++"] },
    { group: "Frontend technologies", items: ["HTML", "CSS"] },
    { group: "Backend technologies",  items: ["Node.js"] },
    { group: "Frameworks & libraries", items: ["React", "Next.js"] },
    { group: "Design tools",          items: ["Figma", "Canva"] },
    { group: "Development tools",     items: ["Git", "GitHub", "VS Code"] },
    { group: "Soft skills",           items: ["Problem Solving", "Leadership"] },
  ],

  /* ------------------------------------------------------ 4. PROJECTS */
  projects: [
    {
      name: "Game Inventory Management",
      thumb: "🎒",
      desc: "Categorize your inventory to select the best item quickly without hassle.",
      problem: "A messy inventory with no description of what an item does. This clears the confusion and shows everything an item does.",
      role: "Whole project",
      tech: ["HTML", "Python"],
      features: ["Add items", "Delete items", "Rank items", "Make builds"],
      results: "",
      links: { source: null, demo: null },
    },
    {
      name: "ilmpath",
      thumb: "📖",
      desc: "A guide to a near-perfect life, the way the Almighty willed us to live.",
      problem: "Teaches people about Islam, clears confusion about certain things, and shares a vast amount of knowledge about Islam and its way of life.",
      role: "Frontend",
      tech: ["HTML", "CSS", "JavaScript"],
      features: [
        "Track your salah, Quran recitation and good deeds",
        "Authentic teachings of Islam through lessons",
        "Ask any question to a Mufti for clarification",
      ],
      results: "",
      links: { source: null, demo: null },
    },
  ],

  /* --------------------------------------------- 5. WORK EXPERIENCE (Elden) */
  experience: [],

  /* ----------------------------------------------- 6. EDUCATION (Elden) */
  education: [
    {
      school: "Metropolitan University",
      degree: "Undergraduate",
      field: "Computer Science and Engineering",
      dates: "2024 · present",
      coursework: ["Database", "AI", "Operating system"],
      honors: [],
    },
  ],

  /* ------------------------------------------- 7. CERTIFICATIONS (Elden) */
  certifications: [],

  /* -------------------------------------------- 8. ACHIEVEMENTS (Elden) */
  achievements: [],

  /* ----------------------------------------------- 9. SERVICES (Cyber) */
  services: [
    { title: "Front end dev", blurb: "Responsive interfaces built with HTML, CSS, JavaScript and React." },
    { title: "Web design",    blurb: "Page layouts and UI designs made in Figma and Canva." },
    { title: "Cybersecurity", blurb: "Security-minded practices for web projects." },
  ],

  /* ------------------------------------------- 10. TESTIMONIALS (Cyber) */
  testimonials: [],

  /* ------------------------------------------------ 11. BLOG (Cyber) */
  blog: [],

  /* ---------------------------------------------- 12. CONTACT (Cyber) */
  contact: {
    heading: "Open a Channel",
    note: "Best reached by email. Expected reply time: within a year.",
    email: "tahmidali789@gmail.com",
    socials: [
      { label: "GitHub",      link: "https://github.com/Tahmid-Ali-787" },
      { label: "LinkedIn",    link: "https://www.linkedin.com/in/tahmid-ali-6465b5423" },
      { label: "X / Twitter", link: "https://x.com/kingwoodsSPKN" },
    ],
    availability: "Open to freelance projects.",
  },
};
