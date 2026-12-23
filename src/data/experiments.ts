export type ExperimentId = 'water' | 'carbon-dioxide' | 'methane' | 'binary'

export interface ExperimentDefinition {
  id: ExperimentId
  number: string
  formula: string
  title: Record<'en' | 'ar' | 'ja', string>
  description: Record<'en' | 'ar' | 'ja', string>
  topic: string
  difficulty: 'Introductory' | 'Intermediate'
  duration: number
  fact: Record<'en' | 'ar' | 'ja', string>
}

export const experiments: ExperimentDefinition[] = [
  {
    id: 'water', number: '01', formula: 'H₂O',
    title: { en:'Water molecule', ar:'جزيء الماء', ja:'水分子' },
    description: { en:'Move two hydrogen atoms toward oxygen.', ar:'حرّك ذرتي هيدروجين نحو الأكسجين.', ja:'2個の水素原子を酸素に近づけます。' },
    topic:'Molecular composition', difficulty:'Introductory', duration:3,
    fact: { en:'Water is bent: the H–O–H angle is about 104.5°.', ar:'جزء الماء زاويته بين ذرتي الهيدروجين والأكسجين حوالي 104.5°.', ja:'水分子は曲がった形で、H–O–H角は約104.5°です。' },
  },
  {
    id: 'carbon-dioxide', number:'02', formula:'CO₂',
    title:{en:'Carbon dioxide',ar:'ثاني أكسيد الكربون',ja:'二酸化炭素'},
    description:{en:'Position two oxygen atoms around carbon.',ar:'ضع ذرتي أكسجين حول الكربون.',ja:'2個の酸素原子を炭素の周囲に配置します。'},
    topic:'Linear geometry',difficulty:'Introductory',duration:4,
    fact:{en:'CO₂ is linear in its equilibrium geometry.',ar:'جزيء CO₂ خطي في بنية الاتزان.',ja:'CO₂は平衡構造では直線形です。'},
  },
  {
    id:'methane',number:'03',formula:'CH₄',
    title:{en:'Methane',ar:'الميثان',ja:'メタン'},
    description:{en:'Connect four hydrogen atoms to carbon.',ar:'اربط أربع ذرات هيدروجين بالكربون.',ja:'4個の水素原子を炭素に結びます。'},
    topic:'Tetrahedral geometry',difficulty:'Intermediate',duration:5,
    fact:{en:'Methane has tetrahedral geometry.',ar:'الميثان له هندسة رباعية الأوجه.',ja:'メタンは四面体構造です。'},
  },
  {
    id:'binary',number:'04',formula:'101',
    title:{en:'Molecular binary encoding',ar:'ترميز جزيئي ثنائي',ja:'分子バイナリエンコード'},
    description:{en:'Set three binary positions to 101.',ar:'اضبط ثلاث حلقات لتكون 101.',ja:'3つのバイナリ位置を101に設定します。'},
    topic:'Simplified molecular computing',difficulty:'Intermediate',duration:4,
    fact:{en:'This is a simplified educational model, not a complete molecular memory device.',ar:'هذه محاكاة تعليمية مبسطة وليست جهاز ذاكرة جزيئية كامل.',ja:'これは単純化された教育モデルで、完全な分子メモリー装置ではありません。'},
  },
]
