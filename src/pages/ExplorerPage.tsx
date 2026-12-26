import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Calculator } from 'lucide-react'
import { parseFormula } from '../lib/chemistryUtils'

type Lang = 'en' | 'ar' | 'ja'

const topics: Array<{
  id: string
  kicker: string
  title: Record<Lang, string>
  body: Record<Lang, string>
  fact: Record<Lang, string>
  visual: string
}> = [
  {
    id: 'atoms', kicker: '01 / STRUCTURE', visual: 'ATOMIC',
    title: { en: 'Atomic structure', ar: 'بنية الذرة', ja: '原子構造' },
    body: {
      en: 'An atom consists of a dense nucleus surrounded by electrons described by quantum states. The nucleus contains protons and neutrons; the electron cloud determines chemical behavior.',
      ar: 'تتكوّن الذرة من نواة كثيفة تحيط بها إلكترونات في حالات كمّية. تحتوي النواة على بروتونات ونيوترونات، وتحدّد السحابة الإلكترونية السلوك الكيميائي.',
      ja: '原子は高密度の原子核とその周りの電子から成ります。原子核は陽子と中性子を含み、電子配置が化学的性質を決めます。',
    },
    fact: {
      en: 'Atomic number is the number of protons.',
      ar: 'العدد الذري هو عدد البروتونات.',
      ja: '原子番号は陽子の数に等しいです。',
    },
  },
  {
    id: 'bonds', kicker: '02 / INTERACTION', visual: 'BOND',
    title: { en: 'Chemical bonds', ar: 'الروابط الكيميائية', ja: '化学結合' },
    body: {
      en: 'Atoms form covalent or ionic interactions by changes in electron distribution. A bond is a lower-energy arrangement, not a rigid stick in a molecule.',
      ar: 'تكوّن الذرات روابط تساهمية أو أيونية عبر تغيّر توزيع الإلكترونات. الرابطة هي حالة طاقة أقل وليست قضيبًا صلبًا.',
      ja: '原子は電子分布の変化を通じて共有結合やイオン結合を作ります。結合はエネルギーの低い安定な状態です。',
    },
    fact: {
      en: 'A double bond shares two electron pairs between atoms.',
      ar: 'الرابطة المزدوجة تشارك زوجين من الإلكترونات بين ذرتين.',
      ja: '二重結合は原子間で2組の電子対を共有します。',
    },
  },
  {
    id: 'geometry', kicker: '03 / SHAPE', visual: 'SHAPE',
    title: { en: 'Molecular geometry', ar: 'الهندسة الجزيئية', ja: '分子幾何' },
    body: {
      en: 'Electron-pair repulsion and bonding patterns influence molecular shape. Water is bent, carbon dioxide is linear, and methane is tetrahedral.',
      ar: 'يؤثّر تنافر أزواج الإلكترونات في شكل الجزيء؛ فالماء منحنٍ، وثاني أكسيد الكربون خطي، والميثان رباعي الأوجه.',
      ja: '電子対の反発と結合パターンにより分子の形が決まります。水は折れ線、CO₂は直線、メタンは四面体です。',
    },
    fact: {
      en: 'Geometry affects polarity, reactivity, and intermolecular forces.',
      ar: 'تؤثّر الهندسة في القطبية والتفاعلية والقوى بين الجزيئات.',
      ja: '立体構造は極性・反応性・分子間力に影響します。',
    },
  },
  {
    id: 'formulas', kicker: '04 / LANGUAGE', visual: 'H₂O',
    title: { en: 'Chemical formulas', ar: 'الصيغ الكيميائية', ja: '化学式' },
    body: {
      en: 'A molecular formula reports atom types and counts. H₂O contains two hydrogen atoms and one oxygen atom; it does not imply that the molecule is linear.',
      ar: 'توضّح الصيغة الجزيئية أنواع الذرات وعددها. يحتوي الماء H₂O على ذرتي هيدروجين وذرة أكسجين واحدة.',
      ja: '分子式は原子の種類と数を表します。H₂Oは水素2個と酸素1個を意味しますが、直線形であることは意味しません。',
    },
    fact: {
      en: 'Subscripts apply only to the atom symbol directly before them.',
      ar: 'الأرقام السفلية تخص رمز الذرة الذي يسبقها مباشرة.',
      ja: '添字は直前の元素記号にのみ適用されます。',
    },
  },
]

export default function ExplorerPage() {
  const { t, i18n } = useTranslation()
  const rawLang = i18n.resolvedLanguage || 'en'
  const lang: Lang = rawLang === 'ar' || rawLang === 'ja' ? rawLang : 'en'
  const [activeId, setActiveId] = useState(topics[0].id)
  const [calcFormula, setCalcFormula] = useState('C6H12O6')
  const calc = useMemo(() => parseFormula(calcFormula), [calcFormula])
  const active = topics.find((item) => item.id === activeId) ?? topics[0]

  return (
    <div className="explorer-page">
      <header className="page-header">
        <p className="page-kicker">{t('explorer.kicker')}</p>
        <h1>{t('explorer.title')}</h1>
      </header>
      <div className="explorer-layout">
        <aside className="topic-list">
          {topics.map((topic) => (
            <button type="button" key={topic.id} className={active.id === topic.id ? 'active' : ''} onClick={() => setActiveId(topic.id)}>
              <span>{topic.kicker}</span>
              <strong>{topic.title[lang]}</strong>
            </button>
          ))}
        </aside>
        <article className="topic-panel">
          <div className="topic-visual modern-atom-stage">
            <div className="orbital ring-one"><span className="electron-dot" /></div>
            <div className="orbital ring-two"><span className="electron-dot" /></div>
            <div className="orbital ring-three"><span className="electron-dot" /></div>
            <div className="nucleus" />
            <strong>{active.visual}</strong>
          </div>
          <div className="topic-copy">
            <p className="detail-label">{active.kicker}</p>
            <h2>{active.title[lang]}</h2>
            <p>{active.body[lang]}</p>
            <div className="science-note">
              <span>{t('explorer.keyFact')}</span>
              <strong>{active.fact[lang]}</strong>
            </div>
          </div>
        </article>
      </div>

      {/* Companion Utility: Live Formula & Molar Mass Calculator */}
      <section className="formula-calc-section" aria-label="Molar mass calculator">
        <div className="formula-calc-head">
          <div>
            <p className="detail-label"><Calculator size={13} /> CHEMISTRY COMPANION TOOL</p>
            <h2>Molar Mass & Composition Calculator</h2>
            <p>Type any formula — including parentheses like <code>Ca(OH)2</code> or <code>Al2(SO4)3</code> — for instant mass breakdown and polarity estimate.</p>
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
