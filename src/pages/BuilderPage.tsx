import { useMemo, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, OrbitControls } from '@react-three/drei'
import { Search, SlidersHorizontal, X, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react'
import { Link } from 'react-router-dom'
import { molecules, type MoleculeData } from '../data/molecules'

const elementColors: Record<string,string> = {
  H:'#e8edf5', C:'#6a7488', O:'#ef6a5b', N:'#7b87c9', Cl:'#79d9a8', S:'#d8b85a',
}

function Model({ molecule }: { molecule:MoleculeData }) {
  const count = Math.min(molecule.atoms, 12)
  const positions = Array.from({ length:count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2
    const radius = molecule.geometry.toLowerCase().includes('linear') ? .25 + (index % 2)*.7 : .9
    return [Math.cos(angle)*radius, molecule.geometry.toLowerCase().includes('planar') ? 0 : Math.sin(angle)*.55, Math.sin(angle)*radius] as [number,number,number]
  })
  return (
    <Canvas camera={{position:[0,0,3.4],fov:38}} dpr={[1,1.5]}>
      <ambientLight intensity={1.5}/>
      <directionalLight position={[3,4,5]} intensity={2}/>
      {positions.map((position,index)=>{
        const element=molecule.elements[index % molecule.elements.length]
        return <mesh key={index} position={position}>
          <sphereGeometry args={[.22,24,24]}/>
          <meshStandardMaterial color={elementColors[element]||'#99a5bc'} roughness={.28} metalness={.12}/>
        </mesh>
      })}
      <Environment preset="city"/>
      <OrbitControls makeDefault enablePan={false} minDistance={2} maxDistance={5}/>
    </Canvas>
  )
}

export default function BuilderPage() {
  const [query,setQuery]=useState('')
  const [filter,setFilter]=useState<'all'|'simple'|'organic'|'inorganic'|'H'|'C'|'O'|'N'>('all')
  const [selected,setSelected]=useState<MoleculeData|null>(null)
  const filtered=useMemo(()=>{
    const normalized=query.trim().toLowerCase()
    return molecules.filter((molecule)=>{
      const textMatch=!normalized||molecule.name.toLowerCase().includes(normalized)||molecule.formula.toLowerCase().includes(normalized)
      const filterMatch=filter==='all'||(['simple','organic','inorganic'].includes(filter)?(filter==='simple'?molecule.atoms<=5:molecule.category===filter):molecule.elements.includes(filter))
      return textMatch&&filterMatch
    })
  },[query,filter])

  return (
    <div className="molecules-page">
      <header className="page-header molecules-header">
        <p className="page-kicker">MOLECULE INDEX / 26 STRUCTURES</p>
        <h1>Molecular collection</h1>
        <p>Explore scientifically informed molecular structures. Three-dimensional previews are educational models, not spectral simulations.</p>
      </header>
      <div className="collection-toolbar">
        <label className="search-box"><Search size={17}/><input value={query} onChange={(event)=>setQuery(event.target.value)} placeholder="Search molecule or formula" aria-label="Search molecules"/></label>
        <div className="filter-row" aria-label="Molecule filters">
          <SlidersHorizontal size={16}/>
          {(['all','simple','organic','inorganic','H','C','O','N'] as const).map((item)=><button type="button" key={item} className={filter===item?'active':''} onClick={()=>setFilter(item)}>{item==='all'?'All':item==='simple'?'Simple':item==='organic'?'Organic':item==='inorganic'?'Inorganic':item}</button>)}
        </div>
      </div>
      <div className="molecule-grid">
        {filtered.map((molecule)=><article className="molecule-card" key={molecule.id}>
          <button type="button" className="molecule-preview" onClick={()=>setSelected(molecule)} aria-label={`Explore ${molecule.name}`}>
            <div className="card-orbit orbit-a"/><div className="card-orbit orbit-b"/>
            {molecule.elements.slice(0,3).map((element,index)=><span key={element+index} className={`card-atom atom-${index}`} style={{background:elementColors[element]}}>{element}</span>)}
          </button>
          <div className="molecule-card-copy">
            <p>{molecule.category}</p><h2>{molecule.name}</h2><strong>{molecule.formula}</strong>
            <div><span>{molecule.atoms} atoms</span><span>{molecule.geometry}</span></div>
            <button type="button" onClick={()=>setSelected(molecule)}>Explore structure</button>
          </div>
        </article>)}
      </div>
      {selected&&<div className="molecule-modal-backdrop" role="presentation" onMouseDown={(event)=>{if(event.target===event.currentTarget)setSelected(null)}}>
        <section className="molecule-modal" role="dialog" aria-modal="true" aria-label={`${selected.name} molecule viewer`}>
          <button type="button" className="modal-close" onClick={()=>setSelected(null)} aria-label="Close molecule viewer"><X/></button>
          <div className="molecule-viewer">
            <div className="viewer-toolbar"><span>SIMULATION / EDUCATIONAL MODEL</span><div><ZoomOut/><ZoomIn/><RotateCcw/></div></div>
            <Model molecule={selected}/>
          </div>
          <aside className="molecule-viewer-info">
            <p className="detail-label">{selected.category} molecule</p><h2>{selected.name}</h2><strong className="detail-formula">{selected.formula}</strong>
            <dl><div><dt>Composition</dt><dd>{selected.elements.map((element)=>element).join(' · ')}</dd></div><div><dt>Bonds</dt><dd>{selected.bonds}</dd></div><div><dt>Geometry</dt><dd>{selected.geometry}</dd></div></dl>
            <p>{selected.description}</p>
            {['water','carbon-dioxide','methane'].includes(selected.id)?<Link className="button primary" to={`/laboratory/${selected.id}`}>Build this molecule</Link>:<div className="lesson-note">Interactive builder available for H₂O, CO₂, and CH₄. This model is for scientific exploration.</div>}
          </aside>
        </section>
      </div>}
    </div>
  )
}
