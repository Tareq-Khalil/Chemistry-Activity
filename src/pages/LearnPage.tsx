import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import {
  AlertTriangle,
  ArrowUpRight,
  Atom,
  BookOpenCheck,
  Calculator,
  CheckCircle2,
  Dna,
  Droplets,
  FlaskConical,
  Layers,
  Orbit,
  Scale,
  Search,
  Share2,
  Sparkles,
} from 'lucide-react'
import { ConceptBadge } from '../components/ConceptBadge'
import { parseFormula } from '../lib/chemistryUtils'

type Lang = 'en' | 'ar' | 'ja'

interface QuizQuestion {
  question: Record<Lang, string>
  options: string[]
  correctIndex: number
  explanation: Record<Lang, string>
}

interface LessonModule {
  id: string
  index: string
  category: 'foundations' | 'bonding' | 'applied'
  readTime: string
  level: 'Core' | 'Intermediate' | 'Advanced'
  icon: typeof Atom
  title: Record<Lang, string>
  tagline: Record<Lang, string>
  copy: Record<Lang, string>
  keyPoints: Array<{ label: string; detail: string }>
  formulaCard?: { label: string; formula: string; note: string }
  comparisonTable?: { headers: string[]; rows: string[][] }
  examples: Array<{ formula: string; name: string; insight: string }>
  commonMistake: string
  note: Record<Lang, string>
  quiz: QuizQuestion
  cta: { label: string; to: string }
}

const lessons: LessonModule[] = [
  {
    id: 'structure',
    index: '01 / 原子構造',
    category: 'foundations',
    readTime: '5 min',
    level: 'Core',
    icon: Atom,
    title: { en: 'Atomic Structure & Quantum Numbers', ar: 'بنية الذرة والأعداد الكمّية', ja: '原子構造と量子数' },
    tagline: {
      en: 'Nucleus, orbitals, and the quantum rules that govern every element.',
      ar: 'النواة والمدارات والقواعد الكمّية التي تحكم كل عنصر.',
      ja: '原子核と軌道、すべての元素を支配する量子ルール。',
    },
    copy: {
      en: 'An atom contains a dense positively charged nucleus (protons + neutrons) surrounded by electrons occupying quantized regions of probability called orbitals (s, p, d, f). While the proton count (atomic number Z) defines the element’s identity, the arrangement of valence electrons determines almost all of its chemical reactivity and bonding behavior.',
      ar: 'تحتوي الذرة على نواة كثيفة موجبة الشحنة (بروتونات ونيوترونات) تحيط بها إلكترونات تشغل مدارات كمّية احتمالية (s, p, d, f). العدد الذري Z يحدّد هوية العنصر، بينما يحدّد توزيع إلكترونات التكافؤ سلوكه الكيميائي.',
      ja: '原子は陽子と中性子からなる原子核と、s/p/d/f軌道に分布する電子から構成されます。陽子数（原子番号Z）が元素を決め、価電子の配置が化学反応性を決定します。',
    },
    keyPoints: [
      { label: 'Atomic Number (Z)', detail: 'Equal to protons; uniquely identifies the element.' },
      { label: 'Mass Number (A)', detail: 'Protons + neutrons; isotopes share Z but differ in A.' },
      { label: 'Aufbau & Hund Rules', detail: 'Electrons fill lowest-energy orbitals first, spreading out with parallel spins.' },
      { label: 'Pauli Exclusion', detail: 'No two electrons in an atom can share all four quantum numbers (n, l, mₗ, mₛ).' },
    ],
    formulaCard: {
      label: 'Energy of Hydrogen Levels',
      formula: 'Eₙ = −13.6 eV / n²',
      note: 'Higher principal quantum number n corresponds to higher energy and larger orbital radius.',
    },
    comparisonTable: {
      headers: ['Subshell', 'l value', 'Orbitals', 'Max electrons', 'Shape'],
      rows: [
        ['s', '0', '1', '2', 'Spherical'],
        ['p', '1', '3', '6', 'Dumbbell'],
        ['d', '2', '5', '10', 'Cloverleaf (mostly)'],
        ['f', '3', '7', '14', 'Complex multi-lobe'],
      ],
    },
    examples: [
      { formula: 'H', name: 'Hydrogen (Z=1)', insight: '1s¹ — single valence electron.' },
      { formula: 'C', name: 'Carbon (Z=6)', insight: '1s² 2s² 2p² — forms up to 4 covalent bonds.' },
      { formula: 'O', name: 'Oxygen (Z=8)', insight: '1s² 2s² 2p⁴ — typically forms 2 bonds + 2 lone pairs.' },
    ],
    commonMistake: 'Thinking electrons orbit the nucleus like planets on flat circular tracks. In reality, orbitals are 3D probability clouds.',
    note: {
      en: 'The nucleus defines mass; the electron arrangement defines chemistry.',
      ar: 'النواة تحدّد الكتلة، بينما يحدّد توزيع الإلكترونات التفاعلات الكيميائية.',
      ja: '原子核が質量を決め、電子配置が化学反応を決めます。',
    },
    quiz: {
      question: {
        en: 'What is the maximum number of electrons that can occupy a p subshell?',
        ar: 'ما أقصى عدد للإلكترونات في تحت المستوى p؟',
        ja: 'pサブシェルに収容できる電子の最大数は？',
      },
      options: ['2 electrons', '6 electrons', '10 electrons', '14 electrons'],
      correctIndex: 1,
      explanation: {
        en: 'A p subshell has 3 orbitals (mₗ = −1, 0, +1), and each holds up to 2 electrons (3 × 2 = 6).',
        ar: 'يضم تحت المستوى p ثلاثة مدارات، كل مدار يتسع لإلكترونين (3 × 2 = 6).',
        ja: 'p軌道は3つあり、それぞれ2個の電子が入るため合計6個です。',
      },
    },
    cta: { label: 'Explore molecules in 3D', to: '/molecules' },
  },
  {
    id: 'periodic',
    index: '02 / 周期表',
    category: 'foundations',
    readTime: '4 min',
    level: 'Core',
    icon: Layers,
    title: { en: 'Periodic Trends & Electronegativity', ar: 'التدرجات الدورية والسالبية الكهربائية', ja: '周期律と電気陰性度' },
    tagline: {
      en: 'Predict atomic size, reactivity, and bond polarity straight from the periodic table.',
      ar: 'توقّع حجم الذرة وتفاعليتها وقطبية الروابط مباشرة من الجدول الدوري.',
      ja: '周期表から原子半径・反応性・結合の極性を予測する。',
    },
    copy: {
      en: 'Effective nuclear charge (Z_eff) increases across a period from left to right because protons are added while electrons enter the same shell. Moving down a group adds new electron shells, shielding the outer electrons from the nucleus.',
      ar: 'تزداد الشحنة النووية الفعّالة عبر الدورة من اليسار إلى اليمين بسبب زيادة البروتونات في نفس المستوى، بينما تزداد الأغلفة عند النزول في المجموعة.',
      ja: '同じ周期で右へ進むと有効核電荷が増加し、原子半径は小さくなります。族を下へ進むと電子殻が増えて大きくなります。',
    },
    keyPoints: [
      { label: 'Atomic Radius', detail: 'Decreases → across a period; increases ↓ down a group.' },
      { label: 'Ionization Energy', detail: 'Increases → across a period; decreases ↓ down a group.' },
      { label: 'Electronegativity (EN)', detail: 'Peaks at Fluorine (3.98); lowest near Francium (0.7).' },
      { label: 'Metallic Character', detail: 'Strongest on the bottom-left; nonmetals sit on the top-right.' },
    ],
    formulaCard: {
      label: 'Pauling Bond Type Estimate',
      formula: 'ΔEN = |EN_A − EN_B|',
      note: 'ΔEN < 0.4 ≈ nonpolar covalent · 0.4–1.7 ≈ polar covalent · > 1.7 ≈ ionic.',
    },
    examples: [
      { formula: 'NaCl', name: 'Sodium Chloride', insight: 'ΔEN = 3.16 − 0.93 = 2.23 → strongly ionic.' },
      { formula: 'HCl', name: 'Hydrogen Chloride', insight: 'ΔEN = 3.16 − 2.20 = 0.96 → polar covalent.' },
      { formula: 'O₂', name: 'Oxygen Gas', insight: 'ΔEN = 0 → strictly nonpolar covalent.' },
    ],
    commonMistake: 'Confusing ionization energy (energy required to remove an electron) with electronegativity (ability to attract shared bonding electrons).',
    note: {
      en: 'Top-right elements love electrons; bottom-left elements give them up easily.',
      ar: 'عناصر أعلى اليمين تجذب الإلكترونات بقوة؛ وعناصر أسفل اليسار تفقدها بسهولة.',
      ja: '右上の元素ほど電子を引きつけ、左下の元素ほど手放しやすい性質があります。',
    },
    quiz: {
      question: {
        en: 'Which element has the highest Pauling electronegativity?',
        ar: 'أي عنصر يمتلك أعلى سالبية كهربائية حسب مقياس باولنغ؟',
        ja: 'ポーリングの電気陰性度が最も高い元素は？',
      },
      options: ['Oxygen (O)', 'Chlorine (Cl)', 'Fluorine (F)', 'Nitrogen (N)'],
      correctIndex: 2,
      explanation: {
        en: 'Fluorine has EN = 3.98 — small radius and high effective nuclear charge make it the strongest electron attractor.',
        ar: 'الفلور يمتلك سالبية 3.98 لصغر حجمه وقوة جذبه النووي الفعّال.',
        ja: 'フッ素は電気陰性度3.98で全元素中最大です。',
      },
    },
    cta: { label: 'Test ΔEN in the calculator', to: '#calculator' },
  },
  {
    id: 'bonds',
    index: '03 / 化学結合',
    category: 'bonding',
    readTime: '5 min',
    level: 'Core',
    icon: Share2,
    title: { en: 'Chemical Bonds & Polarity', ar: 'الروابط الكيميائية والقطبية', ja: '化学結合と極性' },
    tagline: {
      en: 'Why atoms stick together — ionic lattices, covalent sharing, and resonance.',
      ar: 'لماذا تترابط الذرات؟ الروابط الأيونية والتساهمية والرنين.',
      ja: '原子が結びつく理由 — イオン結合・共有結合・共鳴。',
    },
    copy: {
      en: 'Atoms form bonds to reach lower potential energy arrangements, often achieving stable noble-gas-like valence shells. Covalent bonds share electron pairs between atoms, ionic bonds arise from electrostatic attraction between oppositely charged ions, and metallic bonds pool delocalized electrons.',
      ar: 'تكوّن الذرات روابط للوصول إلى حالة طاقة أقل وأكثر استقرارًا. الروابط التساهمية تشارك أزواج الإلكترونات، بينما تعتمد الأيونية على التجاذب الكهروستاتيكي بين الأيونات.',
      ja: '原子はより低いエネルギー状態を目指して結合します。共有結合では電子対を共有し、イオン結合では反対符号のイオンが静電的に引き合います。',
    },
    keyPoints: [
      { label: 'Single / Double / Triple', detail: '1, 2, or 3 shared electron pairs — higher bond order = shorter, stronger bond.' },
      { label: 'Dipole Cancellation', detail: 'Symmetrical molecules like CO₂ and CH₄ can have polar bonds yet be nonpolar overall.' },
      { label: 'Resonance', detail: 'Delocalized electrons spread across bonds (e.g. O₃, SO₂, benzene C₆H₆).' },
      { label: 'Intermolecular Forces', detail: 'Hydrogen bonding > dipole–dipole > London dispersion forces.' },
    ],
    comparisonTable: {
      headers: ['Bond Type', 'Electron Behavior', 'Typical State', 'Example'],
      rows: [
        ['Nonpolar Covalent', 'Shared equally', 'Gas / Liquid', 'CH₄, N₂, O₂'],
        ['Polar Covalent', 'Shared unequally', 'Liquid / Gas', 'H₂O, NH₃, HCl'],
        ['Ionic', 'Transferred (ions)', 'Crystalline solid', 'NaCl, Ca(OH)₂'],
        ['Metallic', 'Delocalized sea', 'Malleable solid', 'Fe, Cu, Au'],
      ],
    },
    examples: [
      { formula: 'N₂', name: 'Nitrogen', insight: 'Triple bond (N≡N), ~945 kJ/mol — extremely stable.' },
      { formula: 'CO₂', name: 'Carbon Dioxide', insight: 'Polar C=O bonds cancel at 180° → nonpolar molecule.' },
      { formula: 'O₃', name: 'Ozone', insight: 'Resonance gives both O–O bonds order 1.5.' },
    ],
    commonMistake: 'Assuming polar bonds automatically mean a polar molecule. Molecular symmetry always has the final say!',
    note: {
      en: 'Bond length and bond energy move inversely: shorter bonds are stronger.',
      ar: 'طول الرابطة وطاقتها علاقة عكسية: كلما قصرت الرابطة زادت قوتها.',
      ja: '結合が短いほど結合エネルギーは大きくなります。',
    },
    quiz: {
      question: {
        en: 'Which molecule has polar covalent bonds but is nonpolar overall?',
        ar: 'أي جزيء يحتوي على روابط قطبية لكنه غير قطبي ككل؟',
        ja: '極性結合を持ちながら分子全体としては無極性なのはどれ？',
      },
      options: ['H₂O', 'NH₃', 'CO₂', 'HCl'],
      correctIndex: 2,
      explanation: {
        en: 'CO₂ is linear (180°), so the two equal and opposite C=O dipoles cancel completely.',
        ar: 'جزيء CO₂ خطي بزاوية 180° فتتعادل القطبيتان تمامًا.',
        ja: 'CO₂は180°の直線形のため双極子が打ち消し合います。',
      },
    },
    cta: { label: 'Build bonds in AR Lab', to: '/laboratory' },
  },
  {
    id: 'geometry',
    index: '04 / 分子幾何',
    category: 'bonding',
    readTime: '6 min',
    level: 'Intermediate',
    icon: Orbit,
    title: { en: 'Molecular Geometry & VSEPR', ar: 'الهندسة الجزيئية ونظرية VSEPR', ja: '分子幾何学とVSEPR理論' },
    tagline: {
      en: 'Predict exact 3D shapes and bond angles from electron-pair repulsion.',
      ar: 'توقّع الأشكال ثلاثية الأبعاد وزوايا الروابط من تنافر أزواج الإلكترونات.',
      ja: '電子対の反発から正確な立体構造と結合角を予測する。',
    },
    copy: {
      en: 'Valence Shell Electron Pair Repulsion (VSEPR) states that electron domains around a central atom arrange themselves as far apart as possible. Lone pairs occupy more space than bonding pairs, compressing bond angles below their ideal values.',
      ar: 'تنص نظرية VSEPR على أن مناطق الإلكترونات حول الذرة المركزية تتوزع بأقصى تباعد ممكن. الأزواج المنفردة تشغل حيزًا أكبر فتقلّص زوايا الروابط.',
      ja: 'VSEPR理論では、中心原子の周りの電子領域が最も遠くなるよう配置されます。孤立電子対は結合電子対より大きく反発するため結合角が狭まります。',
    },
    keyPoints: [
      { label: 'Repulsion Order', detail: 'Lone–Lone > Lone–Bond > Bond–Bond.' },
      { label: 'Electron vs Molecular', detail: 'Electron geometry counts lone pairs; molecular geometry names only atom positions.' },
      { label: 'Angle Compression', detail: 'CH₄ (109.5°) → NH₃ (107°, 1 LP) → H₂O (104.5°, 2 LP).' },
    ],
    comparisonTable: {
      headers: ['Domains', 'Lone Pairs', 'Molecular Shape', 'Ideal / Typical Angle', 'Example'],
      rows: [
        ['2', '0', 'Linear', '180°', 'CO₂, HCN'],
        ['3', '0', 'Trigonal planar', '120°', 'SO₃, CH₂O'],
        ['3', '1', 'Bent', '~117–119°', 'O₃, SO₂'],
        ['4', '0', 'Tetrahedral', '109.5°', 'CH₄'],
        ['4', '1', 'Trigonal pyramidal', '107°', 'NH₃'],
        ['4', '2', 'Bent (V-shaped)', '104.5°', 'H₂O'],
      ],
    },
    examples: [
      { formula: 'H₂O', name: 'Water', insight: 'Tetrahedral electron domain, bent molecular shape (104.5°).' },
      { formula: 'SO₃', name: 'Sulfur Trioxide', insight: 'Flat trigonal planar, 120° angles, nonpolar.' },
      { formula: 'CH₄', name: 'Methane', insight: 'Perfectly symmetric tetrahedral at 109.5°.' },
    ],
    commonMistake: 'Forgetting lone pairs when counting steric number. Always draw the Lewis structure first!',
    note: {
      en: 'Geometry affects polarity, boiling point, solubility, and biological receptor fit.',
      ar: 'تؤثّر الهندسة في القطبية ودرجة الغليان والذائبية والنشاط الحيوي.',
      ja: '分子の形は極性・沸点・溶解性・生体内の認識に直結します。',
    },
    quiz: {
      question: {
        en: 'Why is the bond angle in H₂O (104.5°) smaller than in CH₄ (109.5°)?',
        ar: 'لماذا تكون زاوية الرابطة في الماء (104.5°) أصغر من الميثان (109.5°)؟',
        ja: 'H₂Oの結合角（104.5°）がCH₄（109.5°）より小さい理由は？',
      },
      options: [
        'Hydrogen atoms attract each other',
        'Two lone pairs on oxygen repel bonding pairs more strongly',
        'Oxygen is smaller than carbon',
        'H₂O has double bonds',
      ],
      correctIndex: 1,
      explanation: {
        en: 'Oxygen’s two lone pairs exert stronger repulsion than bonding pairs, pushing the two O–H bonds closer together.',
        ar: 'زوجا الإلكترونات المنفردان على الأكسجين يدفعان رابطتَي O–H نحو الداخل.',
        ja: '酸素の2組の孤立電子対が結合電子対を強く押し下げるためです。',
      },
    },
    cta: { label: 'Assemble H₂O & CH₄ in AR', to: '/laboratory/water' },
  },
  {
    id: 'hybridization',
    index: '05 / 混成軌道',
    category: 'bonding',
    readTime: '5 min',
    level: 'Intermediate',
    icon: Sparkles,
    title: { en: 'Hybridization & σ / π Bonds', ar: 'التهجين وروابط سيجما وباي', ja: '混成軌道とσ/π結合' },
    tagline: {
      en: 'How s and p orbitals blend to build single, double, and triple bonds.',
      ar: 'كيف تمتزج مدارات s و p لتكوين الروابط الأحادية والثنائية والثلاثية.',
      ja: 's軌道とp軌道が混ざり、単結合・二重結合・三重結合を生む仕組み。',
    },
    copy: {
      en: 'Atomic orbitals mix mathematically into equivalent hybrid orbitals that match observed VSEPR geometries. Head-on overlap creates strong sigma (σ) bonds allowing free rotation, while side-by-side overlap of unhybridized p orbitals forms pi (π) bonds that lock geometry rigid.',
      ar: 'تمتزج المدارات الذرية لتكوين مدارات مهجّنة متكافئة تطابق الأشكال الهندسية. التداخل الرأسي ينتج روابط سيجما (σ)، والجانبي ينتج روابط باي (π).',
      ja: '原子軌道が混成してVSEPRと一致する混成軌道を作ります。正面の重なりがσ結合、側面の重なりがπ結合です。',
    },
    keyPoints: [
      { label: 'sp (2 domains)', detail: 'Linear · 180° · 2 unhybridized p orbitals for 2 π bonds.' },
      { label: 'sp² (3 domains)', detail: 'Trigonal planar · 120° · 1 unhybridized p orbital for 1 π bond.' },
      { label: 'sp³ (4 domains)', detail: 'Tetrahedral · 109.5° · all σ bonds.' },
      { label: 'Counting σ / π', detail: 'Single = 1σ · Double = 1σ + 1π · Triple = 1σ + 2π.' },
    ],
    examples: [
      { formula: 'C₂H₆', name: 'Ethane', insight: 'sp³ carbons — free rotation around C–C σ bond.' },
      { formula: 'C₂H₄', name: 'Ethene', insight: 'sp² carbons — rigid planar double bond (1σ + 1π).' },
      { formula: 'C₂H₂', name: 'Ethyne', insight: 'sp carbons — linear triple bond (1σ + 2π).' },
    ],
    commonMistake: 'Counting a double bond as 2 π bonds. Every covalent bond contains exactly one σ bond first!',
    note: {
      en: 'Steric number (bonded atoms + lone pairs) immediately tells you hybridization: 2→sp, 3→sp², 4→sp³.',
      ar: 'عدد المناطق الإلكترونية يكشف التهجين فورًا: 2→sp، 3→sp²، 4→sp³.',
      ja: '立体数（結合原子数＋孤立電子対数）から混成軌道がすぐ分かります。',
    },
    quiz: {
      question: {
        en: 'How many σ and π bonds are in a triple bond (e.g. N≡N)?',
        ar: 'كم عدد روابط σ و π في الرابطة الثلاثية؟',
        ja: '三重結合に含まれるσ結合とπ結合の数は？',
      },
      options: ['3 σ, 0 π', '2 σ, 1 π', '1 σ, 2 π', '0 σ, 3 π'],
      correctIndex: 2,
      explanation: {
        en: 'Every multiple bond starts with one head-on σ bond; the remaining two interactions are side-by-side π bonds.',
        ar: 'تتكون الرابطة الثلاثية من رابطة سيجما واحدة ورابطتي باي.',
        ja: '三重結合は1本のσ結合と2本のπ結合で成り立ちます。',
      },
    },
    cta: { label: 'Inspect unlocked dossiers', to: '/laboratory' },
  },
  {
    id: 'organic',
    index: '06 / 有機化学',
    category: 'applied',
    readTime: '6 min',
    level: 'Intermediate',
    icon: Dna,
    title: { en: 'Organic Chemistry & Functional Groups', ar: 'الكيمياء العضوية والمجموعات الوظيفية', ja: '有機化学と官能基' },
    tagline: {
      en: 'Carbon skeletons and the reactive groups that power life and materials.',
      ar: 'هياكل الكربون والمجموعات الفعّالة التي تصنع الحياة والمواد.',
      ja: '生命と材料を形づくる炭素骨格と官能基。',
    },
    copy: {
      en: 'Carbon can form four strong covalent bonds, creating chains, branched trees, and aromatic rings. Rather than memorizing millions of molecules, organic chemists focus on functional groups — specific atom clusters that give compounds predictable reactivity and properties.',
      ar: 'يستطيع الكربون تكوين أربع روابط تساهمية قوية ليبني سلاسل وحلقات. ولهذا يركّز الكيميائيون على المجموعات الوظيفية لتوقّع خصائص وتفاعلات الجزيئات.',
      ja: '炭素は4本の強い共有結合を作れるため、多様な鎖や環を形成します。有機化学では反応性を決める「官能基」ごとに性質を整理します。',
    },
    comparisonTable: {
      headers: ['Group', 'Pattern', 'Suffix', 'Example in Hanno X'],
      rows: [
        ['Alkane / Alkene / Alkyne', 'C–C / C=C / C≡C', '-ane / -ene / -yne', 'Ethane, Ethene, Ethyne'],
        ['Alcohol', '–OH', '-ol', 'Methanol, Ethanol'],
        ['Aldehyde', '–CHO', '-al', 'Formaldehyde (CH₂O)'],
        ['Ketone', 'R–CO–R′', '-one', 'Acetone (C₃H₆O)'],
        ['Carboxylic Acid', '–COOH', '-oic acid', 'Acetic acid'],
        ['Aromatic Ring', 'Conjugated ring', 'benzene', 'Benzene (C₆H₆)'],
      ],
    },
    keyPoints: [
      { label: 'Hydroxyl (–OH)', detail: 'Enables hydrogen bonding → higher boiling points and water solubility.' },
      { label: 'Carbonyl (C=O)', detail: 'Strongly polar center attacked by nucleophiles in aldehydes and ketones.' },
      { label: 'Aromaticity', detail: 'Benzene’s 6 delocalized π electrons grant exceptional stability.' },
    ],
    examples: [
      { formula: 'C₆H₆', name: 'Benzene', insight: 'Planar hexagonal ring with delocalized π cloud.' },
      { formula: 'C₂H₅OH', name: 'Ethanol', insight: 'Two-carbon alcohol with polar –OH group.' },
      { formula: 'CH₃COOH', name: 'Acetic Acid', insight: 'Weak carboxylic acid found in vinegar.' },
    ],
    commonMistake: 'Confusing –OH in alcohols (covalent, neutral) with OH⁻ hydroxide ions in bases like NaOH (ionic, strongly basic).',
    note: {
      en: 'Functional groups give organic molecules characteristic reactivity and physical properties.',
      ar: 'المجموعات الوظيفية تمنح الجزيئات العضوية خصائصها المميّزة.',
      ja: '官能基が有機分子に特徴的な性質を与えます。',
    },
    quiz: {
      question: {
        en: 'Which functional group defines Acetone (C₃H₆O)?',
        ar: 'ما المجموعة الوظيفية التي تميّز الأسيتون؟',
        ja: 'アセトン（C₃H₆O）に含まれる官能基はどれ？',
      },
      options: ['Alcohol (–OH)', 'Ketone (C=O internal)', 'Carboxylic acid (–COOH)', 'Alkyne (C≡C)'],
      correctIndex: 1,
      explanation: {
        en: 'Acetone has a carbonyl group (C=O) bonded to two carbon groups — making it the simplest ketone.',
        ar: 'يحتوي الأسيتون على مجموعة كربونيل داخلية بين ذرتي كربون.',
        ja: 'アセトンは2つの炭素に挟まれたカルボニル基を持つケトンです。',
      },
    },
    cta: { label: 'Filter Organic in Molecules', to: '/molecules' },
  },
  {
    id: 'stoichiometry',
    index: '07 / 化学量論',
    category: 'applied',
    readTime: '5 min',
    level: 'Core',
    icon: Scale,
    title: { en: 'Moles, Molar Mass & Stoichiometry', ar: 'المول والكتلة المولية والحسابات الكيميائية', ja: '物質量（モル）と化学量論' },
    tagline: {
      en: 'Bridge the microscopic world of atoms to measurable grams in the lab.',
      ar: 'اربط بين عالم الذرات المجهري والغرامات المقاسة في المختبر.',
      ja: 'ミクロな原子数と実験室の質量（グラム）を結ぶ橋渡し。',
    },
    copy: {
      en: 'Because individual atoms are impossibly tiny, chemists count them in moles (Avogadro’s number, 6.022 × 10²³ particles). Molar mass (g/mol) lets you convert seamlessly between grams, moles, and particle counts for balanced chemical reactions.',
      ar: 'لأن الذرات صغيرة للغاية، نعدّها بالمول (6.022 × 10²³ جسيمًا). تساعد الكتلة المولية على التحويل الدقيق بين الغرامات وعدد المولات.',
      ja: '原子は極めて小さいため、化学では6.022×10²³個を1モルとして数えます。モル質量を使うことで質量とモル数を自在に変換できます。',
    },
    keyPoints: [
      { label: 'Avogadro’s Constant', detail: 'Nₐ = 6.022 × 10²³ mol⁻¹.' },
      { label: 'Mass % Composition', detail: '(mass of element in 1 mol ÷ total molar mass) × 100%.' },
      { label: 'Limiting Reactant', detail: 'The reactant consumed first determines maximum theoretical product yield.' },
    ],
    formulaCard: {
      label: 'Core Conversion Triad',
      formula: 'n = m / M  ·  N = n × Nₐ  ·  C = n / V',
      note: 'm = mass (g), M = molar mass (g/mol), n = moles, C = molarity (mol/L), V = volume (L).',
    },
    examples: [
      { formula: 'H₂O', name: 'Water', insight: 'M = 2(1.008) + 15.999 = 18.015 g/mol.' },
      { formula: 'C₆H₁₂O₆', name: 'Glucose', insight: 'M = 180.156 g/mol (40.0% C, 6.7% H, 53.3% O).' },
      { formula: 'Ca(OH)₂', name: 'Calcium Hydroxide', insight: 'M = 74.093 g/mol (multiply parenthesized atoms by 2!).' },
    ],
    commonMistake: 'Forgetting to distribute the subscript outside parentheses — e.g. Ca(OH)₂ has 2 oxygen and 2 hydrogen atoms, not 1 oxygen.',
    note: {
      en: 'Always balance the chemical equation before comparing mole ratios.',
      ar: 'وازن المعادلة الكيميائية دائمًا قبل مقارنة نسب المولات.',
      ja: 'モル比を比べる前に必ず化学反応式を釣り合わせましょう。',
    },
    quiz: {
      question: {
        en: 'How many total atoms are in one formula unit of Ca(OH)₂?',
        ar: 'كم عدد الذرات الكلي في صيغة Ca(OH)₂؟',
        ja: 'Ca(OH)₂ の1化学式単位に含まれる総原子数は？',
      },
      options: ['3 atoms', '4 atoms', '5 atoms', '6 atoms'],
      correctIndex: 2,
      explanation: {
        en: '1 Ca + 2 O + 2 H = 5 total atoms.',
        ar: 'ذرة كالسيوم + ذرتا أكسجين + ذرتا هيدروجين = 5 ذرات.',
        ja: 'Caが1個、Oが2個、Hが2個で合計5個です。',
      },
    },
    cta: { label: 'Open Molar Mass Calculator', to: '#calculator' },
  },
  {
    id: 'acids-bases',
    index: '08 / 酸と塩基',
    category: 'applied',
    readTime: '5 min',
    level: 'Advanced',
    icon: Droplets,
    title: { en: 'Acids, Bases, pH & Equilibrium', ar: 'الأحماض والقواعد والأس الهيدروجيني والاتزان', ja: '酸・塩基・pHと化学平衡' },
    tagline: {
      en: 'Proton transfers, logarithmic pH scales, and dynamic Le Chatelier shifts.',
      ar: 'انتقال البروتونات ومقياس pH اللوغاريتمي ومبدأ لوشاتيليه.',
      ja: 'プロトン移動、対数スケールのpH、ルシャトリエの原理。',
    },
    copy: {
      en: 'In Brønsted–Lowry theory, acids donate protons (H⁺) and bases accept them. Chemical reactions often reach dynamic equilibrium where forward and reverse rates match, governed by the equilibrium constant K. Disturbing concentration, pressure, or temperature shifts the system to oppose the change.',
      ar: 'وفق نظرية برونستد–لوري، يمنح الحمض البروتون (H⁺) وتستقبله القاعدة. وتصل التفاعلات العكسية إلى اتزان ديناميكي يتأثر بتغير التركيز أو الضغط أو الحرارة.',
      ja: 'ブレンステッド・ローリーの定義では、酸はプロトン（H⁺）を与え、塩基は受け取ります。可逆反応は正逆の速度が等しい動的平衡に達します。',
    },
    keyPoints: [
      { label: 'pH Scale', detail: 'Every 1 pH unit equals a 10× change in [H⁺] concentration.' },
      { label: 'Strong vs Weak', detail: 'Strong acids/bases dissociate ~100%; weak ones establish equilibrium (Ka/Kb).' },
      { label: 'Le Chatelier', detail: 'Stressing an equilibrium causes it to shift to counteract the stress.' },
    ],
    formulaCard: {
      label: 'pH & Water Auto-ionization (25 °C)',
      formula: 'pH = −log₁₀[H⁺]  ·  pH + pOH = 14',
      note: 'Neutral water has [H⁺] = 10⁻⁷ M → pH = 7.',
    },
    examples: [
      { formula: 'HCl', name: 'Hydrochloric Acid', insight: 'Strong acid — fully ionizes in water.' },
      { formula: 'NH₃', name: 'Ammonia', insight: 'Weak base — accepts H⁺ to form NH₄⁺.' },
      { formula: 'CH₃COOH', name: 'Acetic Acid', insight: 'Weak acid — partially ionizes (pKₐ ≈ 4.76).' },
    ],
    commonMistake: 'Confusing "concentrated" with "strong". A 10 M acetic acid solution is concentrated yet still a weak acid.',
    note: {
      en: 'Buffer solutions resist large pH swings by pairing a weak acid with its conjugate base.',
      ar: 'تقاوم المحاليل المنظّمة تغيّرات pH لأنها تجمع بين حمض ضعيف وقاعدته المرافقة.',
      ja: '緩衝液は弱酸とその共役塩基の組み合わせでpH変化を抑えます。',
    },
    quiz: {
      question: {
        en: 'If a solution’s pH drops from 5 to 3, how does its [H⁺] concentration change?',
        ar: 'إذا انخفض pH محلول من 5 إلى 3، كيف يتغير تركيز [H⁺]؟',
        ja: 'pHが5から3に下がると、[H⁺]濃度はどう変化する？',
      },
      options: ['2× higher', '10× higher', '100× higher', '100× lower'],
      correctIndex: 2,
      explanation: {
        en: 'pH is base-10 logarithmic, so a drop of 2 units increases [H⁺] by 10² = 100×.',
        ar: 'لأن pH مقياس لوغاريتمي عشري، فانخفاضه بدرجتين يعني زيادة [H⁺] بمقدار 100 ضعف.',
        ja: 'pHは常用対数なので、2下がると濃度は10²＝100倍になります。',
      },
    },
    cta: { label: 'Check HCl & NH₃ in Lab', to: '/laboratory' },
  },
]

const COMPLETED_KEY = 'hanno-x-learn-completed'

function loadCompleted(): string[] {
  try {
    const raw = localStorage.getItem(COMPLETED_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? (parsed as string[]) : []
  } catch {
    return []
  }
}

export default function LearnPage() {
  const { t, i18n } = useTranslation()
  const rawLang = i18n.resolvedLanguage || 'en'
  const lang: Lang = rawLang === 'ar' || rawLang === 'ja' ? rawLang : 'en'

  const [selectedId, setSelectedId] = useState(lessons[0].id)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<'all' | LessonModule['category']>('all')
  const [completedIds, setCompletedIds] = useState<string[]>(loadCompleted)
  const [quizChoice, setQuizChoice] = useState<Record<string, number>>({})
  const [calcFormula, setCalcFormula] = useState('C6H12O6')
  const calc = useMemo(() => parseFormula(calcFormula), [calcFormula])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return lessons.filter((lesson) => {
      const catOk = category === 'all' || lesson.category === category
      const textOk =
        !q ||
        lesson.title.en.toLowerCase().includes(q) ||
        lesson.tagline.en.toLowerCase().includes(q) ||
        lesson.copy.en.toLowerCase().includes(q)
      return catOk && textOk
    })
  }, [search, category])

  const selected = lessons.find((item) => item.id === selectedId) ?? lessons[0]
  const pickedOption = quizChoice[selected.id]
  const isCompleted = completedIds.includes(selected.id)
  const progressPct = Math.round((completedIds.length / lessons.length) * 100)

  function toggleComplete(id: string) {
    setCompletedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      localStorage.setItem(COMPLETED_KEY, JSON.stringify(next))
      return next
    })
  }

  return (
    <div className="learn-page modern-learn">
      <header className="page-header learn-hero-header">
        <div>
          <p className="page-kicker">{t('learn.kicker')} · {lessons.length} INTERACTIVE MODULES</p>
          <h1>{t('learn.title')}</h1>
          <p>{t('learn.subtitle')}</p>
        </div>
        <div className="learn-progress-card">
          <div className="learn-progress-top">
            <BookOpenCheck size={18} />
            <span>Study progress</span>
            <strong>{progressPct}%</strong>
          </div>
          <div className="companion-mini-track">
            <i style={{ width: `${progressPct}%` }} />
          </div>
          <small>{completedIds.length} of {lessons.length} modules completed</small>
        </div>
      </header>

      <div className="learn-toolbar">
        <label className="search-box">
          <Search size={16} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search topics (e.g. VSEPR, hybridization, pH, molar mass)…"
          />
        </label>
        <div className="filter-row">
          {([
            ['all', 'All modules'],
            ['foundations', 'Foundations'],
            ['bonding', 'Bonding & Shape'],
            ['applied', 'Organic & Applied'],
          ] as const).map(([key, label]) => (
            <button
              type="button"
              key={key}
              className={category === key ? 'active' : ''}
              onClick={() => setCategory(key)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="learn-modern-layout">
        <aside className="learn-sidebar" aria-label="Lesson modules">
          {filtered.map((lesson) => {
            const done = completedIds.includes(lesson.id)
            return (
              <button
                type="button"
                key={lesson.id}
                className={`learn-nav-card ${selected.id === lesson.id ? 'active' : ''} ${done ? 'done' : ''}`}
                onClick={() => setSelectedId(lesson.id)}
              >
                <div className="learn-nav-top">
                  <ConceptBadge id={lesson.id} size="sm" />
                  <span className="learn-nav-index">{lesson.index}</span>
                  {done && <CheckCircle2 size={14} className="learn-done-icon" />}
                </div>
                <strong>{lesson.title[lang]}</strong>
                <div className="learn-nav-meta">
                  <span>{lesson.level}</span>
                  <span>{lesson.readTime}</span>
                </div>
              </button>
            )
          })}
          <a href="#calculator" className="learn-calc-shortcut">
            <Calculator size={16} />
            <div>
              <strong>Molar Mass Calculator</strong>
              <small>Compute formulas & % composition</small>
            </div>
            <ArrowUpRight size={14} />
          </a>
        </aside>

        <motion.article
          key={selected.id}
          className="learn-reader"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28 }}
        >
          <div className="learn-reader-banner">
            <ConceptBadge id={selected.id} size="lg" />
            <div className="learn-reader-intro">
              <div className="learn-badge-row">
                <span className="detail-label">{selected.index}</span>
                <span className="learn-pill">{selected.level}</span>
                <span className="learn-pill">{selected.readTime} read</span>
              </div>
              <h2>{selected.title[lang]}</h2>
              <p className="learn-tagline">{selected.tagline[lang]}</p>
            </div>
          </div>

          <p className="learn-body-text">{selected.copy[lang]}</p>

          {selected.formulaCard && (
            <div className="learn-formula-box">
              <span>{selected.formulaCard.label}</span>
              <strong>{selected.formulaCard.formula}</strong>
              <small>{selected.formulaCard.note}</small>
            </div>
          )}

          <div className="learn-section-block">
            <h3>Key Principles</h3>
            <div className="learn-points-grid">
              {selected.keyPoints.map((pt) => (
                <div key={pt.label} className="learn-point-card">
                  <strong>{pt.label}</strong>
                  <p>{pt.detail}</p>
                </div>
              ))}
            </div>
          </div>

          {selected.comparisonTable && (
            <div className="learn-section-block">
              <h3>Quick Reference Table</h3>
              <div className="learn-table-wrap">
                <table>
                  <thead>
                    <tr>
                      {selected.comparisonTable.headers.map((h) => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {selected.comparisonTable.rows.map((row, idx) => (
                      <tr key={idx}>
                        {row.map((cell, cIdx) => (
                          <td key={cIdx}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="learn-section-block">
            <h3>Real Examples</h3>
            <div className="learn-examples-grid">
              {selected.examples.map((ex) => (
                <div key={ex.formula} className="learn-example-card">
                  <strong>{ex.formula}</strong>
                  <span>{ex.name}</span>
                  <small>{ex.insight}</small>
                </div>
              ))}
            </div>
          </div>

          <div className="learn-callouts-row">
            <div className="science-note">
              <span>{t('learn.notice')}</span>
              <strong>{selected.note[lang]}</strong>
            </div>
            <div className="mistake-note">
              <span><AlertTriangle size={13} /> Common mistake</span>
              <p>{selected.commonMistake}</p>
            </div>
          </div>

          {/* Interactive Self-Check Quiz */}
          <div className="learn-quiz-card">
            <span className="detail-label">QUICK SELF-CHECK</span>
            <h3>{selected.quiz.question[lang]}</h3>
            <div className="learn-quiz-options">
              {selected.quiz.options.map((opt, idx) => {
                const isPicked = pickedOption === idx
                const isCorrect = idx === selected.quiz.correctIndex
                const stateClass =
                  pickedOption === undefined
                    ? ''
                    : isCorrect
                      ? 'correct'
                      : isPicked
                        ? 'wrong'
                        : 'dim'
                return (
                  <button
                    type="button"
                    key={opt}
                    className={`learn-quiz-opt ${stateClass}`}
                    onClick={() => setQuizChoice((prev) => ({ ...prev, [selected.id]: idx }))}
                  >
                    <span>{String.fromCharCode(65 + idx)}</span>
                    {opt}
                  </button>
                )
              })}
            </div>
            {pickedOption !== undefined && (
              <p className={`learn-quiz-feedback ${pickedOption === selected.quiz.correctIndex ? 'ok' : 'err'}`}>
                <strong>{pickedOption === selected.quiz.correctIndex ? 'Spot on!' : 'Not quite —'}</strong>{' '}
                {selected.quiz.explanation[lang]}
              </p>
            )}
          </div>

          <div className="learn-reader-footer">
            <button
              type="button"
              className={`button ${isCompleted ? 'secondary' : 'primary'}`}
              onClick={() => toggleComplete(selected.id)}
            >
              <CheckCircle2 size={16} />
              {isCompleted ? 'Completed' : 'Mark module complete'}
            </button>
            {selected.cta.to.startsWith('#') ? (
              <a href={selected.cta.to} className="button secondary">
                <Calculator size={15} /> {selected.cta.label} <ArrowUpRight size={15} />
              </a>
            ) : (
              <Link to={selected.cta.to} className="button secondary">
                <FlaskConical size={15} /> {selected.cta.label} <ArrowUpRight size={15} />
              </Link>
            )}
          </div>
        </motion.article>
      </div>

      {/* Embedded Companion Calculator (moved from removed Explore page) */}
      <section id="calculator" className="formula-calc-section learn-calc-panel" aria-label="Molar mass calculator">
        <div className="formula-calc-head">
          <div>
            <p className="detail-label"><Calculator size={13} /> CHEMISTRY COMPANION TOOL</p>
            <h2>Molar Mass & Composition Calculator</h2>
            <p>Type any formula — including parentheses like <code>Ca(OH)2</code> or <code>Al2(SO4)3</code> — for instant molar mass, atom count, and polarity estimate.</p>
          </div>
          <div className="formula-calc-presets">
            {['H2O', 'H2SO4', 'Ca(OH)2', 'C6H12O6', 'NH4NO3'].map((preset) => (
              <button type="button" key={preset} onClick={() => setCalcFormula(preset)}>{preset}</button>
            ))}
          </div>
        </div>
        <input
          className="formula-calc-input"
          value={calcFormula}
          onChange={(e) => setCalcFormula(e.target.value)}
          placeholder="e.g. C2H5OH, Mg(NO3)2, NaCl"
          aria-label="Chemical formula"
        />
        {calc.valid ? (
          <div className="formula-calc-results">
            <div className="calc-metric-grid">
              <div><span>Formula</span><strong>{calc.formatted}</strong></div>
              <div><span>Molar Mass</span><strong>{calc.molarMass.toFixed(3)} g/mol</strong></div>
              <div><span>Total Atoms</span><strong>{calc.totalAtoms}</strong></div>
              <div><span>Bond Character</span><strong>{calc.estimatedPolarity}</strong></div>
            </div>
            <div className="mass-bar">
              {calc.breakdown.map((b) => (
                <i key={b.symbol} style={{ width: `${b.percent}%`, background: b.color }} />
              ))}
            </div>
            <div className="mass-legend">
              {calc.breakdown.map((b) => (
                <small key={b.symbol}>
                  <i style={{ background: b.color }} />
                  {b.name} ({b.symbol}×{b.count}) · {b.mass.toFixed(2)} g/mol · {b.percent.toFixed(1)}%
                </small>
              ))}
            </div>
          </div>
        ) : (
          <p className="formula-calc-error">{calc.error}</p>
        )}
      </section>
    </div>
  )
}
