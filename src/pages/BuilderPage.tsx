import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import {
  Bookmark,
  Check,
  Copy,
  Edit3,
  NotebookPen,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { molecules, type MoleculeData } from '../data/molecules'
import { moleculeStructure } from '../data/moleculeStructures'
import { experiments } from '../data/experiments'
import { chemistryDetails } from '../data/chemistryDetails'
import { useAccountStore, type CustomMolecule } from '../store/useAccountStore'
import { getElementColor, parseFormula } from '../lib/chemistryUtils'
import { MoleculeCanvas3D, type MoleculeCanvas3DHandle } from '../components/MoleculeCanvas3D'
import { CustomCompoundModal } from '../components/CustomCompoundModal'

type FilterKey = 'all' | 'custom' | 'bookmarked' | 'simple' | 'organic' | 'inorganic' | 'H' | 'C' | 'O' | 'N'
type AnyMolecule = MoleculeData & Partial<CustomMolecule>

function isCustomMolecule(molecule: AnyMolecule): molecule is CustomMolecule {
  return Boolean(molecule.isCustom && molecule.structure)
}

export default function BuilderPage() {
  const { t } = useTranslation()
  const viewerRef = useRef<MoleculeCanvas3DHandle>(null)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<FilterKey>('all')
  const [selected, setSelected] = useState<AnyMolecule | null>(null)
  const [autoRotate, setAutoRotate] = useState(false)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [creatorOpen, setCreatorOpen] = useState(false)
  const [editingMolecule, setEditingMolecule] = useState<CustomMolecule | null>(null)

  const currentUser = useAccountStore((state) => state.currentUser)
  const buckets = useAccountStore((state) => state.buckets)
  const addCustomMolecule = useAccountStore((state) => state.addCustomMolecule)
  const updateCustomMolecule = useAccountStore((state) => state.updateCustomMolecule)
  const deleteCustomMolecule = useAccountStore((state) => state.deleteCustomMolecule)
  const toggleBookmark = useAccountStore((state) => state.toggleBookmark)
  const setNote = useAccountStore((state) => state.setNote)

  const activeBucket = buckets[currentUser?.id ?? 'guest'] ?? {
    customMolecules: [],
    bookmarks: [],
    notes: {},
  }

  const allMolecules: AnyMolecule[] = useMemo(
    () => [...activeBucket.customMolecules, ...molecules],
    [activeBucket.customMolecules],
  )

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
    return allMolecules.filter((molecule) => {
      const textMatch =
        !normalized ||
        molecule.name.toLowerCase().includes(normalized) ||
        molecule.formula.toLowerCase().includes(normalized) ||
        molecule.description.toLowerCase().includes(normalized)
      const filterMatch =
        filter === 'all'
          ? true
          : filter === 'custom'
            ? isCustomMolecule(molecule)
            : filter === 'bookmarked'
              ? activeBucket.bookmarks.includes(molecule.id)
              : ['simple', 'organic', 'inorganic'].includes(filter)
                ? filter === 'simple'
                  ? molecule.atoms <= 5
                  : molecule.category === filter
                : molecule.elements.includes(filter)
      return textMatch && filterMatch
    })
  }, [allMolecules, query, filter, activeBucket.bookmarks])

  const filterLabel = (item: FilterKey) =>
    item === 'all' ? t('molecules.all')
      : item === 'custom' ? `Custom (${activeBucket.customMolecules.length})`
        : item === 'bookmarked' ? `Saved (${activeBucket.bookmarks.length})`
          : item === 'simple' ? t('molecules.simple')
            : item === 'organic' ? t('molecules.organic')
              : item === 'inorganic' ? t('molecules.inorganic')
                : item

  function handleCopy(text: string, key: string, label: string) {
    void navigator.clipboard?.writeText(text)
    setCopiedKey(key)
    toast.success(`${label} copied`)
    setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 1600)
  }

  function handleSaveCustom(molecule: CustomMolecule) {
    if (editingMolecule) {
      updateCustomMolecule(editingMolecule.id, molecule)
      if (selected?.id === editingMolecule.id) setSelected(molecule)
    } else {
      addCustomMolecule(molecule)
    }
    setEditingMolecule(null)
  }

  function handleDeleteCustom(molecule: CustomMolecule) {
    deleteCustomMolecule(molecule.id)
    if (selected?.id === molecule.id) setSelected(null)
    toast.success(`Removed ${molecule.name}`)
  }

  const selectedParsed = selected ? parseFormula(selected.formula) : null
  const selectedDetail = selected ? chemistryDetails[selected.id as keyof typeof chemistryDetails] : undefined
  const selectedStructure = selected
    ? isCustomMolecule(selected)
      ? selected.structure
      : moleculeStructure(selected.id)
    : null
  const selectedBookmarked = selected ? activeBucket.bookmarks.includes(selected.id) : false
  const selectedNote = selected ? activeBucket.notes[selected.id] ?? '' : ''

  const modal = selected && selectedStructure && (
    <div
      className="molecule-modal-backdrop"
      role="presentation"
      onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null) }}
    >
      <section className="molecule-modal upgraded" role="dialog" aria-modal="true" aria-label={`${selected.name} molecule viewer`}>
        <button type="button" className="modal-close" onClick={() => setSelected(null)} aria-label={t('common.close')}><X /></button>
        <div className="molecule-viewer">
          <div className="viewer-toolbar">
            <span>{isCustomMolecule(selected) ? 'CUSTOM USER MODEL' : t('molecules.badge')}</span>
            <div>
              <button type="button" onClick={() => viewerRef.current?.zoomOut()} title="Zoom out"><ZoomOut size={16} /></button>
              <button type="button" onClick={() => viewerRef.current?.zoomIn()} title="Zoom in"><ZoomIn size={16} /></button>
              <button type="button" onClick={() => viewerRef.current?.reset()} title="Reset camera"><RotateCcw size={16} /></button>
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
          <MoleculeCanvas3D ref={viewerRef} structure={selectedStructure} autoRotate={autoRotate} />
        </div>
        <aside className="molecule-viewer-info">
          <div className="viewer-info-top">
            <p className="detail-label">
              {selected.category}
              {isCustomMolecule(selected) && <span className="inline-custom-pill"><Sparkles size={11} /> Custom</span>}
            </p>
            <div className="viewer-quick-actions">
              <button
                type="button"
                className={`mini-icon-btn ${selectedBookmarked ? 'active' : ''}`}
                onClick={() => toggleBookmark(selected.id)}
                title={selectedBookmarked ? 'Remove bookmark' : 'Bookmark molecule'}
              >
                <Bookmark size={15} fill={selectedBookmarked ? 'currentColor' : 'none'} />
              </button>
              <button
                type="button"
                className="mini-icon-btn"
                onClick={() => handleCopy(selected.formula, 'formula', 'Formula')}
                title="Copy formula"
              >
                {copiedKey === 'formula' ? <Check size={15} /> : <Copy size={15} />}
              </button>
            </div>
          </div>

          <h2>{selected.name}</h2>
          <strong className="detail-formula">{selected.formula}</strong>

          <dl>
            <div><dt>{t('molecules.composition')}</dt><dd>{selected.elements.join(' · ')}</dd></div>
            <div><dt>{t('molecules.bonds')}</dt><dd>{selected.bonds}</dd></div>
            <div><dt>{t('molecules.geometry')}</dt><dd>{selected.geometry}</dd></div>
            <div>
              <dt>Molar mass</dt>
              <dd>{selected.molarMass || (selectedParsed?.valid ? `${selectedParsed.molarMass.toFixed(3)} g/mol` : '—')}</dd>
            </div>
            {(selectedDetail?.hybridization || selected.hybridization) && (
              <div><dt>Hybridization</dt><dd>{selectedDetail?.hybridization || selected.hybridization}</dd></div>
            )}
            {(selectedDetail?.polarity || selected.polarity || (selectedParsed?.valid && selectedParsed.estimatedPolarity)) && (
              <div>
                <dt>Polarity</dt>
                <dd>{selectedDetail?.polarity || selected.polarity || selectedParsed?.estimatedPolarity}</dd>
              </div>
            )}
            {(selectedDetail?.boilingPoint || selected.boilingPoint) && (
              <div><dt>Boiling point</dt><dd>{selectedDetail?.boilingPoint || selected.boilingPoint}</dd></div>
            )}
          </dl>

          {selectedParsed?.valid && selectedParsed.breakdown.length > 0 && (
            <div className="mass-breakdown-box">
              <span>Elemental composition by mass</span>
              <div className="mass-bar">
                {selectedParsed.breakdown.map((b) => (
                  <i key={b.symbol} style={{ width: `${b.percent}%`, background: b.color }} title={`${b.name}: ${b.percent.toFixed(1)}%`} />
                ))}
              </div>
              <div className="mass-legend">
                {selectedParsed.breakdown.map((b) => (
                  <small key={b.symbol}>
                    <i style={{ background: b.color }} /> {b.symbol} {b.percent.toFixed(1)}%
                  </small>
                ))}
              </div>
            </div>
          )}

          <p className="viewer-desc">{selected.description}</p>

          <div className="viewer-note-editor">
            <label>
              <span><NotebookPen size={13} /> Personal study note {currentUser ? `(${currentUser.name})` : '(saved locally)'}</span>
              <textarea
                rows={2}
                value={selectedNote}
                onChange={(e) => setNote(selected.id, e.target.value)}
                placeholder="Jot down exam tips, reactions, or observations…"
              />
            </label>
          </div>

          <div className="viewer-cta-row">
            {isCustomMolecule(selected) ? (
              <>
                <button
                  type="button"
                  className="button secondary"
                  onClick={() => {
                    setEditingMolecule(selected)
                    setCreatorOpen(true)
                  }}
                >
                  <Edit3 size={15} /> Edit
                </button>
                <button
                  type="button"
                  className="button danger-ghost"
                  onClick={() => handleDeleteCustom(selected)}
                >
                  <Trash2 size={15} /> Delete
                </button>
              </>
            ) : experiments.some((experiment) => experiment.moleculeId === selected.id) ? (
              <Link className="button primary" to={`/laboratory/${selected.id}`}>{t('molecules.buildBtn')}</Link>
            ) : (
              <div className="lesson-note">{t('molecules.viewerNote')}</div>
            )}
            <button
              type="button"
              className="button secondary"
              onClick={() => {
                const summary = [
                  `${selected.name} (${selected.formula})`,
                  `Geometry: ${selected.geometry}`,
                  `Bonds: ${selected.bonds}`,
                  selectedParsed?.valid ? `Molar mass: ${selectedParsed.molarMass.toFixed(3)} g/mol` : '',
                  selectedDetail?.hybridization ? `Hybridization: ${selectedDetail.hybridization}` : '',
                  selectedNote ? `Note: ${selectedNote}` : '',
                ].filter(Boolean).join('\n')
                handleCopy(summary, 'summary', 'Compound summary')
              }}
            >
              {copiedKey === 'summary' ? <Check size={15} /> : <Copy size={15} />} Copy info
            </button>
          </div>
        </aside>
      </section>
    </div>
  )

  return (
    <div className="molecules-page">
      <header className="page-header molecules-header molecules-header-row">
        <div>
          <p className="page-kicker">{t('molecules.kicker', { count: allMolecules.length })}</p>
          <h1>{t('molecules.title')}</h1>
          <p>{t('molecules.subtitle')}</p>
        </div>
        <button
          type="button"
          className="button primary add-compound-btn"
          onClick={() => {
            setEditingMolecule(null)
            setCreatorOpen(true)
          }}
        >
          <Plus size={17} /> Add Compound
        </button>
      </header>

      <div className="collection-toolbar">
        <label className="search-box">
          <Search size={17} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('molecules.searchPlaceholder')} aria-label={t('molecules.searchPlaceholder')} />
        </label>
        <div className="filter-row" aria-label="Molecule filters">
          <SlidersHorizontal size={16} />
          {(['all', 'custom', 'bookmarked', 'simple', 'organic', 'inorganic', 'H', 'C', 'O', 'N'] as const).map((item) => (
            <button type="button" key={item} className={filter === item ? 'active' : ''} onClick={() => setFilter(item)}>
              {filterLabel(item)}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-collection-card">
          <p>
            {filter === 'custom'
              ? 'You haven’t added any custom compounds yet. Create one with an auto-generated 3D structure or build it atom-by-atom.'
              : filter === 'bookmarked'
                ? 'No bookmarked molecules yet. Open any compound and tap the bookmark icon to save it to your account.'
                : 'No molecules match your search.'}
          </p>
          {filter === 'custom' && (
            <button
              type="button"
              className="button primary"
              onClick={() => {
                setEditingMolecule(null)
                setCreatorOpen(true)
              }}
            >
              <Plus size={16} /> Create your first compound
            </button>
          )}
        </div>
      ) : (
        <div className="molecule-grid">
          {filtered.map((molecule) => {
            const bookmarked = activeBucket.bookmarks.includes(molecule.id)
            const hasNote = Boolean(activeBucket.notes[molecule.id])
            const parsedCard = parseFormula(molecule.formula)
            return (
              <article className={`molecule-card ${isCustomMolecule(molecule) ? 'is-custom' : ''}`} key={molecule.id}>
                <button
                  type="button"
                  className={`card-bookmark-btn ${bookmarked ? 'active' : ''}`}
                  onClick={() => toggleBookmark(molecule.id)}
                  aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark molecule'}
                  title={bookmarked ? 'Saved' : 'Save molecule'}
                >
                  <Bookmark size={14} fill={bookmarked ? 'currentColor' : 'none'} />
                </button>
                <button type="button" className="molecule-preview" onClick={() => setSelected(molecule)} aria-label={molecule.name}>
                  <div className="card-orbit orbit-a" />
                  <div className="card-orbit orbit-b" />
                  {molecule.elements.slice(0, 3).map((element, index) => (
                    <span key={element + index} className={`card-atom atom-${index}`} style={{ background: getElementColor(element) }}>
                      {element}
                    </span>
                  ))}
                </button>
                <div className="molecule-card-copy">
                  <div className="card-meta-line">
                    <p>{molecule.category}</p>
                    {isCustomMolecule(molecule) && <span className="mini-custom-badge">Custom</span>}
                    {hasNote && <span className="mini-note-badge" title="Has study note"><NotebookPen size={11} /></span>}
                  </div>
                  <h2>{molecule.name}</h2>
                  <strong>{molecule.formula}</strong>
                  <div>
                    <span>{molecule.atoms} {t('molecules.atoms')}</span>
                    <span>{parsedCard.valid ? `${parsedCard.molarMass.toFixed(1)} g/mol` : molecule.geometry}</span>
                  </div>
                  <button type="button" onClick={() => setSelected(molecule)}>{t('molecules.exploreBtn')}</button>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {typeof document !== 'undefined' ? createPortal(modal, document.body) : null}
      <CustomCompoundModal
        open={creatorOpen}
        editing={editingMolecule}
        onClose={() => {
          setCreatorOpen(false)
          setEditingMolecule(null)
        }}
        onSave={handleSaveCustom}
      />
    </div>
  )
}
