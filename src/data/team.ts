export interface TeamProject {
  name: string
  description: string
  url?: string
  note?: string
}

export interface TeamMember {
  id: string
  name: string
  studentId?: string
  university?: string
  role?: string
  introduction?: string
  photo?: string
  personality?: string
  email?: string
  instagram?: string
  linkedin?: string
  github?: string
  twitter?: string
  languages?: string[]
  favoriteLanguage?: string | string[]
  favoriteTechnology?: string
  favoriteSubject?: string
  quote?: string
  interests?: string
  projects?: TeamProject[]
}

// Order: 1. Tareq Khalil → 2. Yasmin Yasser → 3. Malak Abdelazem → 4. Fares Elzouhiry
export const team: TeamMember[] = [
  {
    id: 'tareq-khalil',
    name: 'Tareq Khalil',
    studentId: '120260526',
    university: 'E-JUST · 1st Year FoE',
    email: 'tareqkhalil1514@gmail.com',
    github: 'https://github.com/Tareq-Khalil',
    linkedin: 'https://www.linkedin.com/in/tarek-abdellatif-9b34502b4',
    twitter: 'https://x.com/Tareq_Khalil281',
    instagram: 'https://www.instagram.com/tareqkhalil_281?cnvx=a2VidWYxMG02bnNy',
    introduction:
      'Full-Stack Web Developer who spends most of his time leveling up different tech skill trees: Machine Learning Engineer, Game Developer, App Developer, and Data Analyst. Think of it like grinding multiple classes in an RPG until the build becomes slightly overpowered. I’m also an otaku, hack clubber and animator, so most of my inspiration comes from anime, late-night coding arcs, and the belief that every project deserves at least a little main-character energy.',
    languages: ['Arabic', 'English', 'German', 'Japanese'],
    favoriteLanguage: ['JavaScript', 'Python', 'TypeScript', 'Markdown'],
    interests: 'Problem Solving • Scientific Research • Anime, Manga & Light Novels',
    quote:
      "The more you understand this world, the more you destroy yourself. That's why fools are happy, and intelligent people live in loneliness.",
    projects: [
      {
        name: 'Otomo Platform',
        description: 'A student platform for academic management, organization, and productivity.',
        url: 'https://ejust-otomo.vercel.app/',
      },
      {
        name: 'LunaSlip',
        description: 'An interactive tool for exploring lunar landing opportunities and mission conditions, developed for NASA Space Apps 2026.',
        url: 'https://lunaslip.vercel.app/',
      },
      {
        name: 'MOYA — Water Conservation Platform',
        description: 'A platform promoting water awareness, conservation, and community engagement in Egypt.',
        url: 'https://moyaeg.org/',
      },
      {
        name: 'OVAC — October Visual Arts Club Platform',
        description: 'A digital platform supporting creative expression, animation, and student artwork.',
        note: 'Originally octvisualartsclub.org',
        url: 'https://ovac-demo.vercel.app/',
      },
      {
        name: 'Kaze AI Hub',
        description: 'A centralized platform for discovering and exploring AI-powered tools.',
        url: 'https://kaze-ai-hub.vercel.app/',
      },
    ],
  },
  {
    id: 'yasmin-yasser',
    name: 'Yasmin Yasser',
    studentId: '120260535',
    university: 'E-JUST · 1st Year FoE',
  },
  {
    id: 'malak-abdelazem',
    name: 'Malak Abdelazem',
    studentId: '120260528',
    university: 'E-JUST · 1st Year FoE',
    email: 'malak1729admissions@gmail.com',
    linkedin: 'https://www.linkedin.com/in/malak-saad-1915b6322',
    introduction:
      'Scientific research: Experience in scientific and academic research across interdisciplinary topics, including a systematic review exploring the intersection of artificial intelligence and astronomy in healthcare applications, through IYRC; HUEtopia, a color-identification project developed to assist people with color vision deficiencies; and research on AI-based traffic management, focusing on intelligent traffic systems and ambulance prioritization.\n\nMathematics: Completed Stanford Pre-Collegiate Studies Online courses in Mathematics and Physics, including Number Theory, Linear Algebra, and Real Analysis.\n\nProgramming & computer science: Participated in Stanford Code in Place (CS106A), gaining experience in Python programming. Also attended a UC San Diego summer credit-bearing academic course and the Girls Who Code AI & Data Science program, with practical experience through programming projects.',
    languages: ['Arabic', 'English', 'Japanese'],
    interests: 'Mathematics • Chess • Scientific Research • Problem Solving',
  },
  {
    id: 'fares-elzouhiry',
    name: 'Fares Elzouhiry',
    studentId: '120260516',
    university: 'E-JUST · 1st Year FoE',
    email: 'fares@faress.dev',
    github: 'https://github.com/FaresElzouhiry/',
    linkedin: 'https://www.linkedin.com/in/fareselzouhiry',
    introduction:
      "I build websites and web apps in Arabic and English. I'm an engineering student at E-JUST. Open to freelance projects: fares@faress.dev",
    languages: ['Arabic', 'English'],
    projects: [
      {
        name: 'alliance.sa',
        description: 'A nine-language website for an investment holding in Riyadh.',
        url: 'https://alliance.sa',
      },
      {
        name: 'BBQ Fest',
        description: 'The website for a five-day festival in Riyadh.',
      },
      {
        name: 'Juster',
        description: 'A schedule and tasks app for students at E-JUST.',
      },
      {
        name: 'faress.dev',
        description: 'Personal portfolio showcasing recent web apps and client work.',
        url: 'https://faress.dev',
      },
    ],
  },
]
