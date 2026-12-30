/**
 * CENTRAL PORTFOLIO CONFIGURATION & VERIFIED RESUME DATA
 * --------------------------------------------------------
 * Edit this file to update any personal details, resume content,
 * or asset paths without touching any animation or 3D scene code.
 */

export const ASSETS = {
  tapAcademyPhoto: '/tapacademy.jpg',
  resumePdf: '/resume.pdf',
};

export const RESUME = {
  name: 'PREETHESH P NAYAK',
  shortName: 'PREETHESH',
  title: 'Software Developer & Data Analyst',
  tagline: 'MCA Graduate • Full-Stack Web • Python & Power BI • IoT Systems',
  summary:
    'MCA graduate with a strong foundation in software development, programming, and database management. Hands-on experience in Python, PHP, SQL, Power BI, and IoT through internships and academic projects. Seeking an entry-level Software Developer or Data Analyst role to apply technical skills and contribute to organizational growth.',
  contact: {
    phone: '+91 9480253717',
    email: 'preetheshnayak61@gmail.com',
    linkedin: 'https://www.linkedin.com/in/preethesh-p-nayak-819914328',
    linkedinDisplay: 'linkedin.com/in/preethesh-p-nayak-819914328',
    location: 'Kumuda house, Oldgate, Sullia D K, Karnataka - 574239',
  },
  education: [
    {
      degree: 'MCA',
      fullDegree: 'Master of Computer Applications',
      institution: 'Vivekananda College of Engineering and Technology',
      period: '2024 – 2026',
      highlight: 'Postgraduate Focus: Software Engineering, Data Analytics & IoT Research',
    },
    {
      degree: 'BCA',
      fullDegree: 'Bachelor of Computer Applications',
      institution: 'Sri Rama First Grade College, Kalladka',
      period: '2021 – 2024',
      highlight: 'Core Foundation: Programming, Databases & Web Development',
    },
    {
      degree: 'PUC',
      fullDegree: 'Pre-University Course',
      institution: 'Rotary Pre University College',
      period: '2020 – 2021',
      highlight: 'Higher Secondary Education',
    },
    {
      degree: 'SSLC',
      fullDegree: 'Secondary School Leaving Certificate',
      institution: 'Rotary High School, Sullia',
      period: '2018 – 2019',
      highlight: 'Secondary Education',
    },
  ],
  internships: [
    {
      company: 'Spherenex – A Unit of Nexspyder Technologies Pvt. Ltd',
      location: 'Bengaluru',
      period: '02/2026 to 05/2026',
      role: 'Data Analytics & Reporting Intern',
      description:
        'Worked on a Vendor Performance Data Analytics and Reporting project using Python, SQL, and Power BI, focusing on data analysis, KPI tracking, and dashboard development.',
      tech: ['Python', 'SQL', 'Power BI', 'KPI Tracking', 'Dashboarding'],
    },
    {
      company: 'CodeLab Systems',
      location: 'Mangaluru',
      period: '03/2024 to 05/2024',
      role: 'Web Development Intern',
      description:
        'Developed the Fertilizer Management System, a PHP-based web application, managed MySQL databases, implemented CRUD functionality, and supported backend development and debugging.',
      tech: ['PHP', 'MySQL', 'CRUD', 'Backend', 'Debugging'],
    },
  ],
  projects: [
    {
      id: 'fertilizer-ms',
      category: 'Web Project',
      title: 'Fertilizer Management System',
      description:
        'Developed a full-stack web application for managing fertilizer records, with features including CRUD operations, database management, backend development, and debugging.',
      tech: ['PHP', 'MySQL', 'HTML', 'CSS', 'JavaScript'],
      accent: '#22d3ee',
    },
    {
      id: 'smart-tank-cleaner',
      category: 'IoT Project',
      title: 'Smart Sintex Tank Cleaner',
      description:
        'Developed an IoT-based Smart Sintex Tank Cleaner to monitor water quality and water level, enabling automated tank cleaning and real-time monitoring through a mobile application.',
      tech: ['ESP32', 'Sensors', 'Blynk', 'IoT Automation'],
      accent: '#34d399',
    },
  ],
  skills: {
    programming: ['PHP', 'Python', 'C', 'C++'],
    web: ['HTML', 'CSS', 'JavaScript', 'Bootstrap', 'REST APIs'],
    databases: ['MySQL', 'SQL'],
    tools: ['GitHub', 'VS Code', 'Power BI', 'MS Office'],
    soft: [
      'Problem-Solving',
      'Leadership',
      'Communication Skills',
      'Time Management',
      'Teamwork & Collaboration',
    ],
  },
  certificates: [
    {
      issuer: 'ISRO',
      title: 'Remote Sensing Data Analytics and Crop Production Forecasting',
      type: 'Certification',
    },
    {
      issuer: 'ISRO',
      title: 'Geodata Processing using Python and Machine Learning',
      type: 'Certification',
    },
    {
      issuer: 'DRISHTI-2025 (3rd International Conference)',
      title: 'Presented a paper titled "KrishiMitra" at Vivekananda College of Engineering & Technology',
      type: 'Research Paper',
    },
    {
      issuer: 'VTU',
      title: 'Research Methodology and Intellectual Property Rights (IPR)',
      type: 'Certification',
    },
    {
      issuer: 'TECHNOVA 2025',
      title: 'Presented a paper "Smart Water Tank Management System Using IoT"',
      type: 'Research Paper',
    },
  ],
};

export const STORY_CHAPTERS = [
  { id: 'chapter-space', label: '01 · Earth to Karnataka' },
  { id: 'chapter-arrival', label: '02 · Tap Academy' },
  { id: 'chapter-interview', label: '03 · Interview Room' },
  { id: 'chapter-report', label: '04 · Report Review' },
  { id: 'chapter-offer', label: '05 · Offer Selected' },
];
