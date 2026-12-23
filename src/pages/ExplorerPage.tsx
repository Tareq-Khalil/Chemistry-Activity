import { useState } from 'react'

const topics = [
  { id:'atoms', title:'Atomic structure', kicker:'01 / STRUCTURE', body:'An atom consists of a dense nucleus surrounded by electrons described by quantum states. The nucleus contains protons and neutrons; the electron cloud determines chemical behavior.', fact:'Atomic number is the number of protons.', visual:'ATOMIC' },
  { id:'bonds', title:'Chemical bonds', kicker:'02 / INTERACTION', body:'Atoms form covalent or ionic interactions by changes in electron distribution. A bond is a lower-energy arrangement, not a rigid stick in a molecule.', fact:'A double bond represents an additional shared electron-pair interaction.', visual:'BOND' },
  { id:'geometry', title:'Molecular geometry', kicker:'03 / SHAPE', body:'Electron-pair repulsion and bonding patterns influence molecular shape. Water is bent, carbon dioxide is linear, and methane is tetrahedral.', fact:'Geometry affects polarity, reactivity, and intermolecular forces.', visual:'SHAPE' },
  { id:'formulas', title:'Chemical formulas', kicker:'04 / LANGUAGE', body:'A molecular formula reports atom types and counts. H₂O contains two hydrogen atoms and one oxygen atom; it does not imply that the molecule is linear.', fact:'Subscripts apply only to the atom symbol directly before them.', visual:'H₂O' },
]

export default function ExplorerPage() {
  const [active,setActive]=useState(topics[0])
  return (
    <div className="explorer-page">
      <header className="page-header"><p className="page-kicker">SCIENTIFIC EXPLORER / CORE CONCEPTS</p><h1>Read the language of matter</h1></header>
      <div className="explorer-layout">
        <aside className="topic-list">{topics.map((topic)=><button type="button" key={topic.id} className={active.id===topic.id?'active':''} onClick={()=>setActive(topic)}><span>{topic.kicker}</span><strong>{topic.title}</strong></button>)}</aside>
        <article className="topic-panel">
          <div className="topic-visual"><div className="orbital ring-one"/><div className="orbital ring-two"/><div className="nucleus"/><strong>{active.visual}</strong></div>
          <div className="topic-copy"><p className="detail-label">{active.kicker}</p><h2>{active.title}</h2><p>{active.body}</p><div className="science-note"><span>Key fact</span><strong>{active.fact}</strong></div></div>
        </article>
      </div>
    </div>
  )
}
