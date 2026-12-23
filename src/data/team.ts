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
  phone?: string
  instagram?: string
  linkedin?: string
  github?: string
  twitter?: string
  favoriteLanguage?: string | string[]
  favoriteTechnology?: string
  favoriteSubject?: string
  quote?: string
  interests?: string
}

export const team: TeamMember[] = [
  {
    id: 'tareq-khalil',
    name: 'Tareq Khalil',
    studentId: '10260526',
    university: 'EJUST 1st Year',
    email: 'tareqkhalil1514@gmail.com',
    phone: '+201012439278',
    github: 'https://github.com/Tareq-Khalil',
    linkedin: 'https://www.linkedin.com/in/tarek-abdellatif-9b34502b4',
    twitter: 'https://x.com/Tareq_Khalil281',
    instagram: 'https://www.instagram.com/tareqkhalil_281?cnvx=a2VidWYxMG02bnNy',
    introduction:
      'Full-Stack Web Developer who spends most of his time leveling up different tech skill trees: Machine Learning Engineer, Game Developer, App Developer, and Data Analyst. Think of it like grinding multiple classes in an RPG until the build becomes slightly overpowered. I’m also an otaku, hack clubber and animator, so most of my inspiration comes from anime, late-night coding arcs, and the belief that every project deserves at least a little main-character energy.',
    favoriteLanguage: ['Japanese', 'Javascript', 'Python', 'Typescript', 'Markdown'],
    quote:
      "The more you understand this world, the more you destroy yourself. That's why fools are happy, and intelligent people live in loneliness.",
  },
  {
    id: 'member-2',
    name: 'Team Member 2',
  },
  {
    id: 'member-3',
    name: 'Team Member 3',
  },
  {
    id: 'member-4',
    name: 'Team Member 4',
  },
]
