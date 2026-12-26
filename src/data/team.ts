export interface TeamProject {
  name: string
  description: string
  url?: string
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
  favoriteLanguage?: string | string[]
  favoriteTechnology?: string
  favoriteSubject?: string
  quote?: string
  interests?: string
  projects?: TeamProject[]
}

export const team: TeamMember[] = [
  {
    id: 'tareq-khalil',
    name: 'Tareq Khalil',
    studentId: '10260526',
    university: 'E-JUST · 1st Year FoE',
    email: 'tareqkhalil1514@gmail.com',
    github: 'https://github.com/Tareq-Khalil',
    linkedin: 'https://www.linkedin.com/in/tarek-abdellatif-9b34502b4',
    twitter: 'https://x.com/Tareq_Khalil281',
    instagram: 'https://www.instagram.com/tareqkhalil_281?cnvx=a2VidWYxMG02bnNy',
    introduction:
      'Full-Stack Web Developer who spends most of his time leveling up different tech skill trees: Machine Learning Engineer, Game Developer, App Developer, and Data Analyst. Think of it like grinding multiple classes in an RPG until the build becomes slightly overpowered. I’m also an otaku, hack clubber and animator, so most of my inspiration comes from anime, late-night coding arcs, and the belief that every project deserves at least a little main-character energy.',
    favoriteLanguage: ['Japanese', 'JavaScript', 'Python', 'TypeScript', 'Markdown'],
    quote:
      "The more you understand this world, the more you destroy yourself. That's why fools are happy, and intelligent people live in loneliness.",
  },
  {
    id: 'fares-elzouhiry',
    name: 'Fares Elzouhiry',
    studentId: '120260526',
    university: 'E-JUST · 1st Year FoE',
    email: 'fares@faress.dev',
    github: 'https://github.com/FaresElzouhiry/',
    linkedin: 'https://www.linkedin.com/in/fareselzouhiry',
    introduction:
      "I build websites and web apps in Arabic and English. I'm an engineering student at E-JUST. Open to freelance projects: fares@faress.dev",
    favoriteLanguage: ['Arabic', 'English'],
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
  },
]
