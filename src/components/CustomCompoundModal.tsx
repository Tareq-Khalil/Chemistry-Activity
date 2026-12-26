import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Atom,
  Camera,
  Link2,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Wand2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { toast } from 'sonner'
import type { MoleculeAtom, MoleculeBond, MoleculeStructure } from '../data/moleculeStructures'
import type { CustomMolecule } from '../store/useAccountStore'
import {
  EDITOR_ELEMENTS,
  ELEMENT_DATA,
  generateAutoStructure,
  getElementColor,
  parseFormula,
  slugifyCompoundId,
} from '../lib/chemistryUtils'
import { MoleculeCanvas3D, type MoleculeCanvas3DHandle } from './MoleculeCanvas3D'
import { CameraCompoundDesigner } from './CameraCompoundDesigner'

interface CustomCompoundModalProps {
  open: boolean
  editing?: CustomMolecule | null
  onClose: () => void
  onSave: (molecule: CustomMolecule) => void
}

export function CustomCompoundModal({ open, editing, onClose, onSave }: CustomCompoundModalProps) {
  const viewerRef = useRef<MoleculeCanvas3DHandle>(null)
  const [tab, setTab] = useState<'details' | 'editor' | 'camera'>('details')
  const [name, setName] = useState('')
  const [formula, setFormula] = useState('')
  const [category, setCategory] = useState<'simple' | 'organic' | 'inorganic'>('organic')
  const [geometry, setGeometry] = useState('')
  const [bondsText, setBondsText] = useState('')
  const [description, setDescription] = useState('')
  const [hybridization, setHybridization] = useState('')
  const [bondAngle, setBondAngle] = useState('')
  const [boilingPoint, setBoilingPoint] = useState('')
  const [stateAtSTP, setStateAtSTP] = useState('')
  const [useCustomStructure, setUseCustomStructure] = useState(false)
  const [customStructure, setCustomStructure] = useState<MoleculeStructure>({
    atoms: [
      { element: 'C', position: [0, 0, 0] },
      { element: 'O', position: [0.95, 0, 0] },
    ],
    bonds: [{ from: 0, to: 1, order: 2 }],
    anchor: 0,
  })
  const [newAtomElement, setNewAtomElement] = useState('C')
  const [bondFrom, setBondFrom] = useState(0)
  const [bondTo, setBondTo] = useState(1)
  const [bondOrder, setBondOrder] = useState<MoleculeBond['order']>(1)
  const [selectedAtomIdx, setSelectedAtomIdx] = useState<number | null>(null)
  const [autoRotate, setAutoRotate] = useState(true)

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  useEffect(() => {
    if (!open) return
    setTab('details')
    setSelectedAtomIdx(null)
    if (editing) {
      setName(editing.name)
      setFormula(editing.formula)
      setCategory(editing.category)
      setGeometry(editing.geometry)
      setBondsText(editing.bonds)
      setDescription(editing.description)
      setHybridization(editing.hybridization ?? '')
      setBondAngle(editing.bondAngle ?? '')
      setBoilingPoint(editing.boilingPoint ?? '')
      setStateAtSTP(editing.stateAtSTP ?? '')
      setCustomStructure(editing.structure)
      setUseCustomStructure(true)
    } else {
      setName('')
      setFormula('C3H8')
      setCategory('organic')
      setGeometry('Auto-estimated')
      setBondsText('')
      setDescription('')
      setHybridization('')
      setBondAngle('')
      setBoilingPoint('')
      setStateAtSTP('Gas')
      setCustomStructure(generateAutoStructure('C3H8'))
      setUseCustomStructure(false)
    }
  }, [open, editing])

  const parsed = useMemo(() => parseFormula(formula), [formula])
  const autoStructure = useMemo(() => generateAutoStructure(formula), [formula])
  const activeStructure = useCustomStructure ? customStructure : autoStructure

  function handleSyncFromFormula() {
    if (!parsed.valid) {
      toast.error(parsed.error || 'Enter a valid formula first.')
      return
    }
    setCustomStructure(generateAutoStructure(formula))
    setUseCustomStructure(true)
    setSelectedAtomIdx(null)
    toast.success(`Generated 3D layout for ${parsed.formatted}`)
  }

  function handleAddAtom() {
    const idx = customStructure.atoms.length
    const angle = idx * 1.1
    const r = idx === 0 ? 0 : 0.9 + (idx % 3) * 0.25
    const nextAtom: MoleculeAtom = {
      element: newAtomElement,
      position: [
        Number((Math.cos(angle) * r).toFixed(2)),
        Number((Math.sin(angle) * r).toFixed(2)),
        Number(((idx % 2 === 0 ? 0.2 : -0.2)).toFixed(2)),
      ],
    }
    setUseCustomStructure(true)
    setCustomStructure((prev) => ({
      ...prev,
      atoms: [...prev.atoms, nextAtom],
    }))
    setSelectedAtomIdx(idx)
  }

  function handleRemoveAtom(removeIdx: number) {
    if (customStructure.atoms.length <= 1) return
    setUseCustomStructure(true)
    setCustomStructure((prev) => {
      const atoms = prev.atoms.filter((_, idx) => idx !== removeIdx)
      const bonds = prev.bonds
        .filter((b) => b.from !== removeIdx && b.to !== removeIdx)
        .map((b) => ({
          ...b,
          from: b.from > removeIdx ? b.from - 1 : b.from,
          to: b.to > removeIdx ? b.to - 1 : b.to,
        }))
      return { atoms, bonds, anchor: 0 }
    })
    setSelectedAtomIdx(null)
  }

  function handleMoveAtom(idx: number, axis: 0 | 1 | 2, value: number) {
    setUseCustomStructure(true)
    setCustomStructure((prev) => ({
      ...prev,
      atoms: prev.atoms.map((atom, i) => {
        if (i !== idx) return atom
        const pos: [number, number, number] = [...atom.position]
        pos[axis] = Number(value.toFixed(2))
        return { ...atom, position: pos }
      }),
    }))
  }

  function handleAddBond() {
    if (bondFrom === bondTo) {
      toast.error('Select two different atoms to bond.')
      return
    }
    if (bondFrom >= customStructure.atoms.length || bondTo >= customStructure.atoms.length) return
    setUseCustomStructure(true)
    setCustomStructure((prev) => {
      const existsIdx = prev.bonds.findIndex(
        (b) => (b.from === bondFrom && b.to === bondTo) || (b.from === bondTo && b.to === bondFrom),
      )
      if (existsIdx >= 0) {
        return {
          ...prev,
          bonds: prev.bonds.map((b, i) => (i === existsIdx ? { ...b, order: bondOrder } : b)),
        }
      }
      return { ...prev, bonds: [...prev.bonds, { from: bondFrom, to: bondTo, order: bondOrder }] }
    })
  }

  function handleRemoveBond(bondIdx: number) {
    setUseCustomStructure(true)
    setCustomStructure((prev) => ({
      ...prev,
      bonds: prev.bonds.filter((_, i) => i !== bondIdx),
    }))
  }

  function handleSave() {
    const trimmedName = name.trim()
    if (!trimmedName) {
      toast.error('Please enter a compound name.')
      return
    }
    if (!parsed.valid && !useCustomStructure) {
      toast.error(parsed.error || 'Please enter a valid chemical formula.')
      return
    }

    const structureToSave = activeStructure
    const uniqueElements = parsed.valid
      ? parsed.elements
      : Array.from(new Set(structureToSave.atoms.map((a) => a.element)))

    const computedColor = getElementColor(uniqueElements[0] ?? 'C')
    const displayFormula = parsed.valid ? parsed.formatted : formula.trim()
    const autoBondsSummary =
      bondsText.trim() || `${structureToSave.bonds.length} bond(s)`

    const molecule: CustomMolecule = {
      id: editing?.id ?? slugifyCompoundId(trimmedName),
      name: trimmedName,
      formula: displayFormula,
      category,
      elements: uniqueElements,
      atoms: useCustomStructure ? structureToSave.atoms.length : parsed.totalAtoms,
      bonds: autoBondsSummary,
      geometry: geometry.trim() || 'Custom 3D model',
      description:
        description.trim() ||
        `Custom compound added to your Hanno X library (${displayFormula}).`,
      color: computedColor,
      simplified: true,
      isCustom: true,
      createdAt: editing?.createdAt ?? new Date().toISOString(),
      structure: structureToSave,
      molarMass: parsed.valid ? `${parsed.molarMass.toFixed(3)} g/mol` : editing?.molarMass,
      hybridization: hybridization.trim() || undefined,
      bondAngle: bondAngle.trim() || undefined,
      polarity: parsed.valid ? parsed.estimatedPolarity : editing?.polarity,
      boilingPoint: boilingPoint.trim() || undefined,
      stateAtSTP: stateAtSTP.trim() || undefined,
    }

    onSave(molecule)
    toast.success(editing ? `Updated ${molecule.name}` : `Added ${molecule.name} to your library!`)
    onClose()
  }

  const modal = (
    <AnimatePresence>
      {open && (
        <motion.div
          className="molecule-modal-backdrop"
          role="presentation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose()
          }}
        >
          <motion.section
            className="custom-compound-modal"
            role="dialog"
            aria-modal="true"
            aria-label={editing ? 'Edit custom compound' : 'Add custom compound'}
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          >
            <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
              <X />
            </button>

            <div className="custom-modal-viewer">
              <div className="viewer-toolbar">
                <span>
                  <Sparkles size={12} /> {useCustomStructure ? 'CUSTOM 3D MODEL' : 'AUTO-GENERATED 3D'}
                </span>
                <div>
                  <button type="button" onClick={() => viewerRef.current?.zoomOut()} title="Zoom out">
                    <ZoomOut size={16} />
                  </button>
                  <button type="button" onClick={() => viewerRef.current?.zoomIn()} title="Zoom in">
                    <ZoomIn size={16} />
                  </button>
                  <button type="button" onClick={() => viewerRef.current?.reset()} title="Reset view">
                    <RotateCcw size={16} />
                  </button>
                  <button
                    type="button"
                    className={autoRotate ? 'is-on' : ''}
                    onClick={() => setAutoRotate((v) => !v)}
                    title="Toggle auto-rotate"
                  >
                    360°
                  </button>
                </div>
              </div>
              <MoleculeCanvas3D
                ref={viewerRef}
                structure={activeStructure}
                autoRotate={autoRotate}
                highlightIndex={tab === 'editor' || tab === 'camera' ? selectedAtomIdx : null}
              />
              {parsed.valid && (
                <div className="custom-viewer-stats">
                  <span>{parsed.formatted}</span>
                  <span>{parsed.totalAtoms} atoms</span>
                  <span>{parsed.molarMass.toFixed(2)} g/mol</span>
                  <span>{parsed.estimatedPolarity}</span>
                </div>
              )}
            </div>

            <div className="custom-modal-form">
              <div className="custom-modal-head">
                <p className="detail-label">{editing ? 'EDIT COMPOUND' : 'NEW COMPOUND'}</p>
                <h2>{editing ? editing.name : 'Add your own compound'}</h2>
              </div>

              <div className="custom-tab-bar three" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'details'}
                  className={tab === 'details' ? 'active' : ''}
                  onClick={() => setTab('details')}
                >
                  <Wand2 size={14} /> Quick Form
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'editor'}
                  className={tab === 'editor' ? 'active' : ''}
                  onClick={() => {
                    if (!useCustomStructure && parsed.valid) {
                      setCustomStructure(generateAutoStructure(formula))
                    }
                    setTab('editor')
                  }}
                >
                  <Atom size={14} /> 3D Editor
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'camera'}
                  className={tab === 'camera' ? 'active' : ''}
                  onClick={() => {
                    if (!useCustomStructure && parsed.valid) {
                      setCustomStructure(generateAutoStructure(formula))
                    }
                    setUseCustomStructure(true)
                    setTab('camera')
                  }}
                >
                  <Camera size={14} /> Camera / Hand
                </button>
              </div>

              {tab === 'camera' ? (
                <div className="custom-form-scroll">
                  <CameraCompoundDesigner
                    structure={customStructure}
                    onChange={(next) => {
                      setUseCustomStructure(true)
                      setCustomStructure(next)
                    }}
                    onSelectAtom={setSelectedAtomIdx}
                  />
                </div>
              ) : tab === 'details' ? (
                <div className="custom-form-scroll">
                  <div className="custom-field-grid">
                    <label>
                      <span>Compound Name *</span>
                      <input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Propane, Sulfuric acid"
                      />
                    </label>
                    <label>
                      <span>Formula * (auto-parses subscripts)</span>
                      <input
                        value={formula}
                        onChange={(e) => {
                          setFormula(e.target.value)
                          setUseCustomStructure(false)
                        }}
                        placeholder="e.g. C3H8, H2SO4, Ca(OH)2"
                      />
                    </label>
                  </div>

                  {formula.trim() && (
                    <div className={`formula-live-box ${parsed.valid ? 'valid' : 'invalid'}`}>
                      {parsed.valid ? (
                        <>
                          <div>
                            <strong>{parsed.formatted}</strong>
                            <small>
                              {parsed.molarMass.toFixed(3)} g/mol · {parsed.totalAtoms} atoms · {parsed.estimatedPolarity}
                            </small>
                          </div>
                          <div className="formula-chip-row">
                            {parsed.breakdown.map((b) => (
                              <span key={b.symbol}>
                                <i style={{ background: b.color }} />
                                {b.symbol}×{b.count} ({b.percent.toFixed(1)}%)
                              </span>
                            ))}
                          </div>
                        </>
                      ) : (
                        <small>{parsed.error}</small>
                      )}
                    </div>
                  )}

                  <div className="custom-field-grid">
                    <label>
                      <span>Category</span>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value as 'simple' | 'organic' | 'inorganic')}
                      >
                        <option value="organic">Organic</option>
                        <option value="inorganic">Inorganic</option>
                        <option value="simple">Simple</option>
                      </select>
                    </label>
                    <label>
                      <span>Geometry</span>
                      <input
                        value={geometry}
                        onChange={(e) => setGeometry(e.target.value)}
                        placeholder="e.g. Tetrahedral · 109.5°"
                      />
                    </label>
                  </div>

                  <div className="custom-field-grid">
                    <label>
                      <span>Bonds Summary</span>
                      <input
                        value={bondsText}
                        onChange={(e) => setBondsText(e.target.value)}
                        placeholder="e.g. 2 × C–C · 8 × C–H"
                      />
                    </label>
                    <label>
                      <span>Hybridization (optional)</span>
                      <input
                        value={hybridization}
                        onChange={(e) => setHybridization(e.target.value)}
                        placeholder="e.g. sp³, sp², sp"
                      />
                    </label>
                  </div>

                  <div className="custom-field-grid three">
                    <label>
                      <span>Bond Angle</span>
                      <input
                        value={bondAngle}
                        onChange={(e) => setBondAngle(e.target.value)}
                        placeholder="109.5°"
                      />
                    </label>
                    <label>
                      <span>Boiling Point</span>
                      <input
                        value={boilingPoint}
                        onChange={(e) => setBoilingPoint(e.target.value)}
                        placeholder="−42 °C"
                      />
                    </label>
                    <label>
                      <span>State at STP</span>
                      <input
                        value={stateAtSTP}
                        onChange={(e) => setStateAtSTP(e.target.value)}
                        placeholder="Gas / Liquid"
                      />
                    </label>
                  </div>

                  <label>
                    <span>Description / Study Notes</span>
                    <textarea
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Key properties, uses, lab behavior..."
                    />
                  </label>
                </div>
              ) : (
                <div className="custom-form-scroll">
                  <div className="editor-top-actions">
                    <button type="button" className="button secondary small" onClick={handleSyncFromFormula}>
                      <Wand2 size={14} /> Regenerate from Formula
                    </button>
                    <div className="editor-add-atom">
                      <select
                        value={newAtomElement}
                        onChange={(e) => setNewAtomElement(e.target.value)}
                        aria-label="Element to add"
                      >
                        {EDITOR_ELEMENTS.map((sym) => (
                          <option key={sym} value={sym}>
                            {sym} — {ELEMENT_DATA[sym]?.name ?? sym}
                          </option>
                        ))}
                      </select>
                      <button type="button" className="button primary small" onClick={handleAddAtom}>
                        <Plus size={14} /> Add Atom
                      </button>
                    </div>
                  </div>

                  <div className="editor-section">
                    <h3>Atoms ({customStructure.atoms.length})</h3>
                    <div className="editor-atom-list">
                      {customStructure.atoms.map((atom, idx) => (
                        <div
                          key={idx}
                          className={`editor-atom-row ${selectedAtomIdx === idx ? 'selected' : ''}`}
                          onClick={() => setSelectedAtomIdx(idx)}
                        >
                          <span className="editor-atom-badge" style={{ background: getElementColor(atom.element) }}>
                            {atom.element}
                          </span>
                          <small>#{idx + 1}</small>
                          <div className="editor-coords">
                            {(['X', 'Y', 'Z'] as const).map((label, axis) => (
                              <label key={label}>
                                {label}
                                <input
                                  type="number"
                                  step={0.1}
                                  min={-3}
                                  max={3}
                                  value={atom.position[axis]}
                                  onChange={(e) => handleMoveAtom(idx, axis as 0 | 1 | 2, parseFloat(e.target.value) || 0)}
                                />
                              </label>
                            ))}
                          </div>
                          <button
                            type="button"
                            className="editor-del-btn"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleRemoveAtom(idx)
                            }}
                            disabled={customStructure.atoms.length <= 1}
                            title="Remove atom"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="editor-section">
                    <h3><Link2 size={14} /> Bonds ({customStructure.bonds.length})</h3>
                    <div className="editor-add-bond">
                      <select value={bondFrom} onChange={(e) => setBondFrom(Number(e.target.value))}>
                        {customStructure.atoms.map((a, i) => (
                          <option key={i} value={i}>#{i + 1} {a.element}</option>
                        ))}
                      </select>
                      <span>—</span>
                      <select value={bondTo} onChange={(e) => setBondTo(Number(e.target.value))}>
                        {customStructure.atoms.map((a, i) => (
                          <option key={i} value={i}>#{i + 1} {a.element}</option>
                        ))}
                      </select>
                      <select
                        value={bondOrder}
                        onChange={(e) => setBondOrder(Number(e.target.value) as MoleculeBond['order'])}
                      >
                        <option value={1}>Single (–)</option>
                        <option value={1.5}>Resonance</option>
                        <option value={2}>Double (=)</option>
                        <option value={3}>Triple (≡)</option>
                      </select>
                      <button type="button" className="button secondary small" onClick={handleAddBond}>
                        <Plus size={14} /> Link
                      </button>
                    </div>
                    <div className="editor-bond-chips">
                      {customStructure.bonds.map((b, i) => (
                        <span key={i} className="editor-bond-chip">
                          #{b.from + 1} {customStructure.atoms[b.from]?.element}
                          {b.order === 3 ? '≡' : b.order === 2 ? '=' : '–'}
                          #{b.to + 1} {customStructure.atoms[b.to]?.element}
                          <button type="button" onClick={() => handleRemoveBond(i)} aria-label="Remove bond">
                            <X size={11} />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div className="custom-modal-footer">
                <button type="button" className="button secondary" onClick={onClose}>
                  Cancel
                </button>
                <button type="button" className="button primary" onClick={handleSave}>
                  <Plus size={16} /> {editing ? 'Save Changes' : 'Save Compound'}
                </button>
              </div>
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  )

  return typeof document !== 'undefined' ? createPortal(modal, document.body) : null
}
