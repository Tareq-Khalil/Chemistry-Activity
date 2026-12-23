import type { MoleculeData } from './molecules'

export type ExperimentId = MoleculeData['id'] | 'binary'

export interface ExperimentDefinition {
  id: ExperimentId
  moleculeId?: MoleculeData['id']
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
    id: 'water', moleculeId: 'water', number: '01', formula: 'H₂O',
    title: { en:'Water molecule', ar:'جزيء الماء', ja:'水分子' },
    description: { en:'Move two hydrogen atoms toward oxygen.', ar:'حرّك ذرتي هيدروجين نحو الأكسجين.', ja:'2個の水素原子を酸素に近づけます。' },
    topic:'Molecular composition', difficulty:'Introductory', duration:3,
    fact: { en:'Water is bent: the H–O–H angle is about 104.5°.', ar:'جزء الماء زاويته بين ذرتي الهيدروجين والأكسجين حوالي 104.5°.', ja:'水分子は曲がった形で、H–O–H角は約104.5°です。' },
  },
  {
    id: 'carbon-dioxide', moleculeId: 'carbon-dioxide', number:'02', formula:'CO₂',
    title:{en:'Carbon dioxide',ar:'ثاني أكسيد الكربون',ja:'二酸化炭素'},
    description:{en:'Position two oxygen atoms around carbon.',ar:'ضع ذرتي أكسجين حول الكربون.',ja:'2個の酸素原子を炭素の周囲に配置します。'},
    topic:'Linear geometry',difficulty:'Introductory',duration:4,
    fact:{en:'CO₂ is linear in its equilibrium geometry.',ar:'جزيء CO₂ خطي في بنية الاتزان.',ja:'CO₂は平衡構造では直線形です。'},
  },
  {
    id:'methane',moleculeId:'methane',number:'03',formula:'CH₄',
    title:{en:'Methane',ar:'الميثان',ja:'メタン'},
    description:{en:'Connect four hydrogen atoms to carbon.',ar:'اربط أربع ذرات هيدروجين بالكربون.',ja:'4個の水素原子を炭素に結びます。'},
    topic:'Tetrahedral geometry',difficulty:'Intermediate',duration:5,
    fact:{en:'Methane has tetrahedral geometry.',ar:'الميثان له هندسة رباعية الأوجه.',ja:'メタンは四面体構造です。'},
  },
  {
    id:'oxygen',moleculeId:'oxygen',number:'04',formula:'O₂',
    title:{en:'Oxygen molecule',ar:'جزيء الأكسجين',ja:'酸素分子'},
    description:{en:'Join two oxygen atoms with a double bond.',ar:'صِل ذرتي أكسجين برابطة مزدوجة.',ja:'2個の酸素原子を二重結合でつなぎます。'},
    topic:'Diatomic bonding',difficulty:'Introductory',duration:3,
    fact:{en:'The two oxygen atoms share two pairs of electrons.',ar:'تتشارك ذرتا الأكسجين زوجين من الإلكترونات.',ja:'2個の酸素原子は電子を2組共有します。'},
  },
  {
    id:'nitrogen',moleculeId:'nitrogen',number:'05',formula:'N₂',
    title:{en:'Nitrogen molecule',ar:'جزيء النيتروجين',ja:'窒素分子'},
    description:{en:'Connect nitrogen atoms with a triple bond.',ar:'صِل ذرتي نيتروجين برابطة ثلاثية.',ja:'2個の窒素原子を三重結合でつなぎます。'},
    topic:'Diatomic bonding',difficulty:'Intermediate',duration:3,
    fact:{en:'The strong N≡N triple bond makes atmospheric nitrogen relatively unreactive.',ar:'الرابطة الثلاثية القوية تجعل نيتروجين الهواء قليل التفاعل نسبيًا.',ja:'強いN≡N三重結合により、大気中の窒素は比較的反応しにくいです。'},
  },
  {
    id:'ammonia',moleculeId:'ammonia',number:'06',formula:'NH₃',
    title:{en:'Ammonia',ar:'الأمونيا',ja:'アンモニア'},
    description:{en:'Arrange three hydrogen atoms around nitrogen.',ar:'رتّب ثلاث ذرات هيدروجين حول النيتروجين.',ja:'窒素の周りに3個の水素原子を配置します。'},
    topic:'Trigonal-pyramidal geometry',difficulty:'Intermediate',duration:4,
    fact:{en:'A lone electron pair gives ammonia its trigonal-pyramidal shape.',ar:'يمنح الزوج الإلكتروني المنفرد الأمونيا شكلها الهرمي الثلاثي.',ja:'孤立電子対により、アンモニアは三角錐形になります。'},
  },
  {
    id:'hydrogen-chloride',moleculeId:'hydrogen-chloride',number:'07',formula:'HCl',
    title:{en:'Hydrogen chloride',ar:'كلوريد الهيدروجين',ja:'塩化水素'},
    description:{en:'Join hydrogen and chlorine in a polar bond.',ar:'صِل الهيدروجين والكلور برابطة قطبية.',ja:'水素と塩素を極性結合でつなぎます。'},
    topic:'Polar covalent bond',difficulty:'Introductory',duration:3,
    fact:{en:'Chlorine attracts the shared electrons more strongly than hydrogen.',ar:'يجذب الكلور الإلكترونات المشتركة بقوة أكبر من الهيدروجين.',ja:'塩素は水素よりも共有電子を強く引き寄せます。'},
  },
  {
    id:'hydrogen-peroxide',moleculeId:'hydrogen-peroxide',number:'08',formula:'H₂O₂',
    title:{en:'Hydrogen peroxide',ar:'فوق أكسيد الهيدروجين',ja:'過酸化水素'},
    description:{en:'Build the H–O–O–H chain, then add both hydrogen atoms.',ar:'كوّن سلسلة H–O–O–H ثم أضف ذرتي الهيدروجين.',ja:'H–O–O–Hの鎖を作り、水素原子を2個加えます。'},
    topic:'Peroxide bond',difficulty:'Intermediate',duration:4,
    fact:{en:'The O–O single bond distinguishes peroxides from ordinary oxides.',ar:'تميّز رابطة O–O الأحادية البيروكسيدات عن الأكاسيد العادية.',ja:'O–O単結合が、過酸化物を通常の酸化物と区別します。'},
  },
  {
    id:'ozone',moleculeId:'ozone',number:'09',formula:'O₃',
    title:{en:'Ozone',ar:'الأوزون',ja:'オゾン'},
    description:{en:'Place the three oxygen atoms in a bent arrangement.',ar:'ضع ذرات الأكسجين الثلاث بترتيب منحنٍ.',ja:'3個の酸素原子を折れ曲がった形に配置します。'},
    topic:'Resonance and shape',difficulty:'Intermediate',duration:4,
    fact:{en:'Ozone is bent, and its two O–O bonds are equivalent through resonance.',ar:'الأوزون منحنٍ ورابطتا O–O فيه متكافئتان بسبب الرنين.',ja:'オゾンは折れ曲がった形で、共鳴により2本のO–O結合は等価です。'},
  },
  {
    id:'carbon-monoxide',moleculeId:'carbon-monoxide',number:'10',formula:'CO',
    title:{en:'Carbon monoxide',ar:'أول أكسيد الكربون',ja:'一酸化炭素'},
    description:{en:'Connect carbon and oxygen with a triple bond.',ar:'صِل الكربون والأكسجين برابطة ثلاثية.',ja:'炭素と酸素を三重結合でつなぎます。'},
    topic:'Diatomic bonding',difficulty:'Intermediate',duration:3,
    fact:{en:'Carbon monoxide is a toxic gas; this model is for molecular structure only.',ar:'أول أكسيد الكربون غاز سام؛ هذا النموذج لشرح البنية فقط.',ja:'一酸化炭素は有毒ガスです。このモデルは分子構造の学習用です。'},
  },
  {
    id:'sulfur-dioxide',moleculeId:'sulfur-dioxide',number:'11',formula:'SO₂',
    title:{en:'Sulfur dioxide',ar:'ثاني أكسيد الكبريت',ja:'二酸化硫黄'},
    description:{en:'Arrange two oxygen atoms around sulfur in a bent shape.',ar:'رتّب ذرتي أكسجين حول الكبريت بشكل منحنٍ.',ja:'硫黄の周りに2個の酸素原子を折れ曲がった形に配置します。'},
    topic:'Bent molecular geometry',difficulty:'Intermediate',duration:4,
    fact:{en:'Sulfur dioxide is bent, with equivalent S–O bonds described by resonance.',ar:'ثاني أكسيد الكبريت منحنٍ، وتوصف رابطتا S–O المتكافئتان بالرنين.',ja:'二酸化硫黄は折れ曲がった形で、等価なS–O結合は共鳴で表されます。'},
  },
  {
    id:'sulfur-trioxide',moleculeId:'sulfur-trioxide',number:'12',formula:'SO₃',
    title:{en:'Sulfur trioxide',ar:'ثالث أكسيد الكبريت',ja:'三酸化硫黄'},
    description:{en:'Place three oxygen atoms around sulfur in one plane.',ar:'ضع ثلاث ذرات أكسجين حول الكبريت في مستوى واحد.',ja:'硫黄の周りに3個の酸素原子を同一平面上に配置します。'},
    topic:'Trigonal-planar geometry',difficulty:'Intermediate',duration:4,
    fact:{en:'Sulfur trioxide is trigonal planar, with three equivalent S–O bonds.',ar:'ثالث أكسيد الكبريت مستوٍ ثلاثي، وله ثلاث روابط S–O متكافئة.',ja:'三酸化硫黄は三角平面形で、3本のS–O結合は等価です。'},
  },
  {
    id:'binary',number:'13',formula:'101',
    title:{en:'Molecular binary encoding',ar:'ترميز جزيئي ثنائي',ja:'分子バイナリエンコード'},
    description:{en:'Set three binary positions to 101.',ar:'اضبط ثلاث حلقات لتكون 101.',ja:'3つのバイナリ位置を101に設定します。'},
    topic:'Simplified molecular computing',difficulty:'Intermediate',duration:4,
    fact:{en:'This is a simplified educational model, not a complete molecular memory device.',ar:'هذه محاكاة تعليمية مبسطة وليست جهاز ذاكرة جزيئية كامل.',ja:'これは単純化された教育モデルで、完全な分子メモリー装置ではありません。'},
  },
]
