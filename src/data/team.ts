export interface TeamMember {
  id:string
  name:string
  role:string
  introduction:string
  photo?:string
  personality?:string
  email?:string
  instagram?:string
  linkedin?:string
  github?:string
  favoriteLanguage?:string
  favoriteTechnology?:string
  favoriteSubject?:string
  quote?:string
  interests?:string
}

export const team:TeamMember[]=[
  {id:'member-1',name:'Team Member 1',role:'Role to be confirmed',introduction:'Profile information is awaiting the project owner.',personality:'Placeholder profile',favoriteSubject:'Science'},
  {id:'member-2',name:'Team Member 2',role:'Role to be confirmed',introduction:'Profile information is awaiting the project owner.',personality:'Placeholder profile',favoriteSubject:'Science'},
  {id:'member-3',name:'Team Member 3',role:'Role to be confirmed',introduction:'Profile information is awaiting the project owner.',personality:'Placeholder profile',favoriteSubject:'Science'},
  {id:'member-4',name:'Team Member 4',role:'Role to be confirmed',introduction:'Profile information is awaiting the project owner.',personality:'Placeholder profile',favoriteSubject:'Science'},
]
