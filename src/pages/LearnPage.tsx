import { useState } from 'react'
import { Atom, Orbit, Share2, Dna, FlaskConical } from 'lucide-react'

const lessons = [
  { id:'structure', index:'原子構造', title:'Atomic structure', icon:Atom, copy:'Atoms contain a dense nucleus surrounded by electrons. The number of protons identifies the element.', note:'The nucleus defines mass; the electron arrangement defines chemistry.' },
  { id:'bonds', index:'化学結合', title:'Chemical bonds', icon:Share2, copy:'Atoms form molecules by sharing or transferring electrons. Bond type and geometry determine molecular behavior.', note:'Bond length and angle are measurable structural properties.' },
  { id:'geometry', index:'分子幾何', title:'Molecular geometry', icon:Orbit, copy:'Electron domains arrange themselves in three-dimensional space, producing linear, bent, trigonal, and tetrahedral shapes.', note:'Geometry affects polarity, reactivity, and physical properties.' },
  { id:'organic', index:'有機化学', title:'Organic chemistry', icon:Dna, copy:'Organic chemistry studies carbon compounds. Carbon can form chains, rings, and networks through stable covalent bonds.', note:'Functional groups give organic molecules characteristic behavior.' },
  { id:'inorganic', index:'無機化学', title:'Inorganic chemistry', icon:FlaskConical, copy:'Inorganic chemistry explores elements and compounds outside the typical carbon framework, including minerals and coordination systems.', note:'Oxidation state and crystal structure are central to inorganic behavior.' },
]

export default function LearnPage() {
  const [selected,setSelected]=useState(lessons[0])
  const Icon=selected.icon
  return (
    <div className="learn-page">
      <header className="page-header">
        <p className="page-kicker">LEARN / SCIENCE NOTES</p>
        <h1>Study the unseen.</h1>
        <p>Concise visual lessons connect atomic structure, bonding, and molecular geometry to the models in the laboratory.</p>
      </header>
      <div className="explorer-layout">
        <div className="topic-list">
          {lessons.map((lesson)=><button type="button" key={lesson.id} className={selected.id===lesson.id?'active':''} onClick={()=>setSelected(lesson)}>
            <span>{lesson.index}</span><strong>{lesson.title}</strong>
          </button>)}
        </div>
        <article className="topic-panel">
          <div className="topic-visual">
            <div className="nucleus"/>
            <div className="orbital ring-one"/>
            <div className="orbital ring-two"/>
            <strong><Icon size={18}/> INTERACTIVE SCIENCE NOTE</strong>
          </div>
          <div className="topic-copy">
            <p className="detail-label">FIELD NOTE / {selected.index}</p>
            <h2>{selected.title}</h2>
            <p>{selected.copy}</p>
            <div className="science-note"><span>What to notice</span><strong>{selected.note}</strong></div>
          </div>
        </article>
      </div>
    </div>
  )
}
