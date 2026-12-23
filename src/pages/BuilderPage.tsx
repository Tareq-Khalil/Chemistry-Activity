import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { Canvas } from '@react-three/fiber'
import { Environment, OrbitControls } from '@react-three/drei'
import { Search, SlidersHorizontal, X, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Quaternion, Vector3 as ThreeVector3 } from 'three'
import { molecules, type MoleculeData } from '../data/molecules'
import { moleculeStructure } from '../data/moleculeStructures'
import { experiments } from '../data/experiments'

const elementColors: Record<string, string> = {
  H: '#c4d1de', C: '#566778', O: '#c95b52', N: '#4b7ea3', Cl: '#4e9e7e', S: '#c2a24d',
}
const elementRadii: Record<string, number> = { H: 0.13, C: 0.22, O: 0.22, N: 0.22, S: 0.27, Cl: 0.27 }

function Model({ molecule }: { molecule: MoleculeData }) {
  const structure = moleculeStructure(molecule.id)
  const center = structure.atoms.reduce(
    (sum, atom) => sum.add(new ThreeVector3(...atom.position)),
    new ThreeVector3(),
  ).multiplyScalar(1 / structure.atoms.length)
  const extent = Math.max(...structure.atoms.map((atom) =>
    new ThreeVector3(...atom.position).distanceTo(center),
  ))
  const scale = 1.25 / (extent || 1)
  const positions = structure.atoms.map((atom) =>
    new ThreeVector3(...atom.position).sub(center).multiplyScalar(scale),
  )
  return (
    <Canvas camera={{ position: [0, 0, 3.4], fov: 38 }} dpr={[1, 1.5]}>
      <ambientLight intensity={1.4} />
      <directionalLight position={[3, 4, 5]} intensity={2} />
      {structure.bonds.map((bond, index) => {
        const start = positions[bond.from]
        const end = positions[bond.to]
        const direction = end.clone().sub(start)
        const length = direction.length()
        const orientation = new Quaternion().setFromUnitVectors(
          new ThreeVector3(0, 1, 0),
          direction.clone().normalize(),
        )
        const midpoint = start.clone().add(end).multiplyScalar(0.5)
        const perpendicular = new ThreeVector3().crossVectors(direction, new ThreeVector3(0, 0, 1))
        if (perpendicular.lengthSq() < 0.001) perpendicular.set(1, 0, 0)
        perpendicular.normalize()
        const strandCount = bond.order === 1 ? 1 : bond.order === 3 ? 3 : 2
        return Array.from({ length: strandCount }, (_, strand) => {
          const offset = (strand - (strandCount - 1) / 2) * 0.09
          const position = midpoint.clone().addScaledVector(perpendicular, offset)
          return (
            <mesh key={`${index}-${strand}`} position={toPosition(position)} quaternion={orientation}>
              <cylinderGeometry args={[0.027, 0.027, length, 10]} />
              <meshStandardMaterial color="#a9bccb" roughness={0.35} />
            </mesh>
          )
        })
      })}
      {positions.map((position, index) => {
        const element = structure.atoms[index].element
        return (
          <mesh key={index} position={toPosition(position)}>
            <sphereGeometry args={[elementRadii[element] ?? 0.22, 24, 24]} />
            <meshStandardMaterial color={elementColors[element] || '#8095a8'} roughness={0.28} metalness={0.14} />
          </mesh>
        )
      })}
      <Environment preset="city" />
      <OrbitControls makeDefault enablePan={false} minDistance={2} maxDistance={5} />
    </Canvas>
  )
}

function toPosition(vector: ThreeVector3): [number, number, number] {
  return [vector.x, vector.y, vector.z]
}

export default function BuilderPage() {
  const { t } = useTranslation()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'all' | 'simple' | 'organic' | 'inorganic' | 'H' | 'C' | 'O' | 'N'>('all')
  const [selected, setSelected] = useState<MoleculeData | null>(null)

  useEffect(() => {
    if (!selected) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setSelected(null) }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [selected])

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return molecules.filter((molecule) => {
      const textMatch = !normalized || molecule.name.toLowerCase().includes(normalized) || molecule.formula.toLowerCase().includes(normalized)
      const filterMatch = filter === 'all' || (['simple', 'organic', 'inorganic'].includes(filter) ? (filter === 'simple' ? molecule.atoms <= 5 : molecule.category === filter) : molecule.elements.includes(filter))
      return textMatch && filterMatch
    })
  }, [query, filter])

  const filterLabel = (item: typeof filter) =>
    item === 'all' ? t('molecules.all')
      : item === 'simple' ? t('molecules.simple')
        : item === 'organic' ? t('molecules.organic')
          : item === 'inorganic' ? t('molecules.inorganic')
            : item

  const modal = selected && (
    <div
      className="molecule-modal-backdrop"
      role="presentation"
      onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null) }}
    >
      <section className="molecule-modal" role="dialog" aria-modal="true" aria-label={`${selected.name} molecule viewer`}>
        <button type="button" className="modal-close" onClick={() => setSelected(null)} aria-label={t('common.close')}><X /></button>
        <div className="molecule-viewer">
          <div className="viewer-toolbar"><span>{t('molecules.badge')}</span><div><ZoomOut /><ZoomIn /><RotateCcw /></div></div>
          <Model molecule={selected} />
        </div>
        <aside className="molecule-viewer-info">
          <p className="detail-label">{selected.category}</p>
          <h2>{selected.name}</h2>
          <strong className="detail-formula">{selected.formula}</strong>
          <dl>
            <div><dt>{t('molecules.composition')}</dt><dd>{selected.elements.join(' · ')}</dd></div>
            <div><dt>{t('molecules.bonds')}</dt><dd>{selected.bonds}</dd></div>
            <div><dt>{t('molecules.geometry')}</dt><dd>{selected.geometry}</dd></div>
          </dl>
          <p>{selected.description}</p>
          {experiments.some((experiment) => experiment.moleculeId === selected.id)
            ? <Link className="button primary" to={`/laboratory/${selected.id}`}>{t('molecules.buildBtn')}</Link>
            : <div className="lesson-note">{t('molecules.viewerNote')}</div>}
        </aside>
      </section>
    </div>
  )

  return (
    <div className="molecules-page">
      <header className="page-header molecules-header">
        <p className="page-kicker">{t('molecules.kicker', { count: molecules.length })}</p>
        <h1>{t('molecules.title')}</h1>
        <p>{t('molecules.subtitle')}</p>
      </header>
      <div className="collection-toolbar">
        <label className="search-box">
          <Search size={17} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('molecules.searchPlaceholder')} aria-label={t('molecules.searchPlaceholder')} />
        </label>
        <div className="filter-row" aria-label="Molecule filters">
          <SlidersHorizontal size={16} />
          {(['all', 'simple', 'organic', 'inorganic', 'H', 'C', 'O', 'N'] as const).map((item) => (
            <button type="button" key={item} className={filter === item ? 'active' : ''} onClick={() => setFilter(item)}>
              {filterLabel(item)}
            </button>
          ))}
        </div>
      </div>
      <div className="molecule-grid">
        {filtered.map((molecule) => (
          <article className="molecule-card" key={molecule.id}>
            <button type="button" className="molecule-preview" onClick={() => setSelected(molecule)} aria-label={molecule.name}>
              <div className="card-orbit orbit-a" />
              <div className="card-orbit orbit-b" />
              {molecule.elements.slice(0, 3).map((element, index) => (
                <span key={element + index} className={`card-atom atom-${index}`} style={{ background: elementColors[element] }}>
                  {element}
                </span>
              ))}
            </button>
            <div className="molecule-card-copy">
              <p>{molecule.category}</p>
              <h2>{molecule.name}</h2>
              <strong>{molecule.formula}</strong>
              <div><span>{molecule.atoms} {t('molecules.atoms')}</span><span>{molecule.geometry}</span></div>
              <button type="button" onClick={() => setSelected(molecule)}>{t('molecules.exploreBtn')}</button>
            </div>
          </article>
        ))}
      </div>
      {typeof document !== 'undefined' ? createPortal(modal, document.body) : null}
    </div>
  )
}
