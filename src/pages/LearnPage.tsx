import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Atom, Orbit, Share2, Dna, FlaskConical } from 'lucide-react'

type Lang = 'en' | 'ar' | 'ja'

const lessons: Array<{
  id: string
  index: string
  icon: typeof Atom
  title: Record<Lang, string>
  copy: Record<Lang, string>
  note: Record<Lang, string>
}> = [
  {
    id: 'structure', index: '01 / 原子構造', icon: Atom,
    title: { en: 'Atomic structure', ar: 'بنية الذرة', ja: '原子構造' },
    copy: {
      en: 'Atoms contain a dense nucleus surrounded by electrons. The number of protons identifies the element.',
      ar: 'تحتوي الذرات على نواة كثيفة تحيط بها الإلكترونات، ويحدّد عدد البروتونات هوية العنصر.',
      ja: '原子は高密度の原子核と周囲の電子から構成されます。陽子の数が元素を特定します。',
    },
    note: {
      en: 'The nucleus defines mass; the electron arrangement defines chemistry.',
      ar: 'النواة تحدّد الكتلة، بينما يحدّد توزيع الإلكترونات التفاعلات الكيميائية.',
      ja: '原子核が質量を決め、電子配置が化学反応を決めます。',
    },
  },
  {
    id: 'bonds', index: '02 / 化学結合', icon: Share2,
    title: { en: 'Chemical bonds', ar: 'الروابط الكيميائية', ja: '化学結合' },
    copy: {
      en: 'Atoms form molecules by sharing or transferring electrons. Bond type and geometry determine molecular behavior.',
      ar: 'تكوّن الذرات الجزيئات بمشاركة الإلكترونات أو نقلها. نوع الرابطة والهندسة يحدّدان سلوك الجزيء.',
      ja: '原子は電子の共有や授受によって分子を形成します。結合の種類と形が性質を決めます。',
    },
    note: {
      en: 'Bond length and angle are measurable structural properties.',
      ar: 'طول الرابطة وزاويتها خصائص بنيوية قابلة للقياس.',
      ja: '結合長と結合角は測定可能な構造特性です。',
    },
  },
  {
    id: 'geometry', index: '03 / 分子幾何', icon: Orbit,
    title: { en: 'Molecular geometry', ar: 'الهندسة الجزيئية', ja: '分子幾何' },
    copy: {
      en: 'Electron domains arrange themselves in three-dimensional space, producing linear, bent, trigonal, and tetrahedral shapes.',
      ar: 'تترتّب مناطق الإلكترونات في الفضاء ثلاثي الأبعاد لتُنتج أشكالًا خطية ومنحنية ومثلثية ورباعية الأوجه.',
      ja: '電子領域が立体的に配置されることで、直線形・折れ線形・三角形・四面体形などが生まれます。',
    },
    note: {
      en: 'Geometry affects polarity, reactivity, and physical properties.',
      ar: 'تؤثّر الهندسة في القطبية والنشاط الكيميائي والخصائص الفيزيائية.',
      ja: '分子の形は極性・反応性・物性に直接影響します。',
    },
  },
  {
    id: 'organic', index: '04 / 有機化学', icon: Dna,
    title: { en: 'Organic chemistry', ar: 'الكيمياء العضوية', ja: '有機化学' },
    copy: {
      en: 'Organic chemistry studies carbon compounds. Carbon can form chains, rings, and networks through stable covalent bonds.',
      ar: 'تدرس الكيمياء العضوية مركّبات الكربون القادرة على تكوين سلاسل وحلقات وشبكات بروابط تساهمية مستقرة.',
      ja: '有機化学は炭素化合物を扱う分野です。炭素は共有結合で鎖や環など多様な構造を作ります。',
    },
    note: {
      en: 'Functional groups give organic molecules characteristic behavior.',
      ar: 'المجموعات الوظيفية تمنح الجزيئات العضوية خصائصها المميّزة.',
      ja: '官能基が有機分子に特徴的な性質を与えます。',
    },
  },
  {
    id: 'inorganic', index: '05 / 無機化学', icon: FlaskConical,
    title: { en: 'Inorganic chemistry', ar: 'الكيمياء غير العضوية', ja: '無機化学' },
    copy: {
      en: 'Inorganic chemistry explores elements and compounds outside the typical carbon framework, including minerals and coordination systems.',
      ar: 'تستكشف الكيمياء غير العضوية العناصر والمركّبات خارج الإطار الكربوني التقليدي كالمعادن والمعقّدات.',
      ja: '無機化学は鉱物や錯体など、炭素骨格以外を含む幅広い元素と化合物を探究します。',
    },
    note: {
      en: 'Oxidation state and crystal structure are central to inorganic behavior.',
      ar: 'حالة التأكسد والبنية البلورية محور أساسي في سلوك المركّبات غير العضوية.',
      ja: '酸化数と結晶構造は無機化学の重要な鍵です。',
    },
  },
]

export default function LearnPage() {
  const { t, i18n } = useTranslation()
  const rawLang = i18n.resolvedLanguage || 'en'
  const lang: Lang = rawLang === 'ar' || rawLang === 'ja' ? rawLang : 'en'
  const [selectedId, setSelectedId] = useState(lessons[0].id)
  const selected = lessons.find((item) => item.id === selectedId) ?? lessons[0]
  const Icon = selected.icon

  return (
    <div className="learn-page">
      <header className="page-header">
        <p className="page-kicker">{t('learn.kicker')}</p>
        <h1>{t('learn.title')}</h1>
        <p>{t('learn.subtitle')}</p>
      </header>
      <div className="explorer-layout">
        <div className="topic-list">
          {lessons.map((lesson) => (
            <button type="button" key={lesson.id} className={selected.id === lesson.id ? 'active' : ''} onClick={() => setSelectedId(lesson.id)}>
              <span>{lesson.index}</span>
              <strong>{lesson.title[lang]}</strong>
            </button>
          ))}
        </div>
        <article className="topic-panel">
          <div className="topic-visual modern-atom-stage">
            <div className="orbital ring-one"><span className="electron-dot" /></div>
            <div className="orbital ring-two"><span className="electron-dot" /></div>
            <div className="orbital ring-three"><span className="electron-dot" /></div>
            <div className="nucleus" />
            <strong><Icon size={16} /> {t('learn.noteLabel')}</strong>
          </div>
          <div className="topic-copy">
            <p className="detail-label">{selected.index}</p>
            <h2>{selected.title[lang]}</h2>
            <p>{selected.copy[lang]}</p>
            <div className="science-note">
              <span>{t('learn.notice')}</span>
              <strong>{selected.note[lang]}</strong>
            </div>
          </div>
        </article>
      </div>
    </div>
  )
}
