import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { ArrowUpRight, Hand, Box, Binary } from 'lucide-react'
import { MoleculeScene } from '../components/MoleculeScene'

export default function HomePage() {
  const { t } = useTranslation()
  return (
    <div className="home-page">
      <section className="hero">
        <motion.div className="hero-copy" initial={{ opacity:0, y:18 }} animate={{ opacity:1, y:0 }} transition={{ duration:.65 }}>
          <p className="hero-kicker"><span />Interactive molecular science</p>
          <h1>Reach beyond the visible.</h1>
          <p className="hero-subtitle">ATOMA transforms molecular science into an interactive experience. Explore molecular structures, discover chemistry, and assemble molecules using your own hand movements.</p>
          <div className="hero-actions">
            <Link className="button primary" to="/laboratory">{t('common.enter')}<ArrowUpRight size={18} /></Link>
            <Link className="button secondary" to="/molecules">Explore molecules</Link>
          </div>
          <p className="privacy-note"><span className="privacy-dot" />{t('home.privacy')}</p>
        </motion.div>
        <motion.div className="hero-visual" initial={{ opacity:0, scale:.96 }} animate={{ opacity:1, scale:1 }} transition={{ duration:.8, delay:.12 }}>
          <div className="instrument-face">
            <div className="instrument-readout">
              <span>MOLECULAR SIGNAL</span><strong>LIVE / 04</strong>
            </div>
            <MoleculeScene />
            <div className="instrument-scale" aria-hidden="true"><i /><i /><i /><i /><i /></div>
          </div>
        </motion.div>
      </section>

      <section className="experience-section">
        <div className="section-heading"><h2>Choose an experience</h2><span>04 modules</span></div>
        <div className="experience-grid">
          <Link className="experience-card featured" to="/laboratory"><span className="card-index">01</span><Hand /><div><h3>Molecular Laboratory</h3><p>Assemble four scientific simulations with hand, mouse, or touch control.</p></div></Link>
          <Link className="experience-card" to="/builder"><span className="card-index">02</span><Box /><div><h3>Molecular Builder</h3><p>Explore validated molecules in 2D and 3D.</p></div></Link>
          <Link className="experience-card" to="/explore"><span className="card-index">03</span><AtomIcon /><div><h3>Scientific Explorer</h3><p>Learn atomic structure, bonds, and molecular geometry.</p></div></Link>
          <Link className="experience-card" to="/laboratory/binary"><span className="card-index">04</span><Binary /><div><h3>Molecular Computing</h3><p>Encode the decimal value 5 as binary 101.</p></div></Link>
        </div>
      </section>
    </div>
  )
}

function AtomIcon() {
  return <span className="atom-glyph" aria-hidden="true">e⁻</span>
}
