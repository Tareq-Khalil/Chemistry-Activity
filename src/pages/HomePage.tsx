import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { ArrowUpRight, Hand, Box, Binary, Sparkles } from 'lucide-react'
import { experiments } from '../data/experiments'

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.04 },
  },
}

const item = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } },
}

export default function HomePage() {
  const { t } = useTranslation()
  return (
    <div className="home-page">
      <section className="hero">
        <motion.div
          className="hero-copy"
          variants={container}
          initial="hidden"
          animate="show"
        >
          <motion.p className="hero-kicker" variants={item}>
            <span />{t('home.eyebrow')}
          </motion.p>
          <motion.h1 variants={item}>{t('home.title')}</motion.h1>
          <motion.p className="hero-subtitle">{t('home.subtitle')}</motion.p>
          <motion.div className="hero-actions" variants={item}>
            <Link className="button primary" to="/laboratory">
              {t('common.enter')}
              <ArrowUpRight size={18} />
            </Link>
            <Link className="button secondary" to="/molecules">{t('common.exploreMolecules')}</Link>
          </motion.div>
          <motion.p className="privacy-note" variants={item}>
            <span className="privacy-dot" />{t('home.privacy')}
          </motion.p>
        </motion.div>

        <motion.div
          className="hero-visual"
          initial={{ opacity: 0, scale: 0.95, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="instrument-face dazai-hero-stage">
            <div className="dazai-stage-glow" aria-hidden="true" />
            <div className="dazai-atom-aura" aria-hidden="true" />
            <div className="dazai-orbit orbit-one" aria-hidden="true" />
            <div className="dazai-orbit orbit-two" aria-hidden="true" />
            <div className="dazai-sparkles" aria-hidden="true">
              <i /><i /><i /><i /><i /><i />
            </div>

            <div className="instrument-readout">
              <span><Sparkles size={11} /> {t('home.guideBadge')}</span>
              <strong>{t('home.guideLive')}</strong>
            </div>

            <div className="dazai-home-wrap">
              <img
                src="/dazaihome.png"
                alt="Dazai-san holding a glowing atom and an open chemistry book"
                className="dazai-home-img"
              />
            </div>

            <div className="dazai-stage-caption">
              <span>{t('home.stageTag')}</span>
              <b>{t('home.stageReady', { count: experiments.length })}</b>
            </div>
            <div className="instrument-scale" aria-hidden="true"><i /><i /><i /><i /><i /></div>
          </div>
        </motion.div>
      </section>

      <section className="experience-section">
        <motion.div
          className="section-heading"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <h2>{t('home.chooseTitle')}</h2>
          <span>{t('home.activitiesCount', { count: experiments.length })}</span>
        </motion.div>
        <motion.div
          className="experience-grid"
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
        >
          <motion.div variants={item}>
            <Link className="experience-card featured" to="/laboratory">
              <span className="card-index">01</span>
              <Hand />
              <div>
                <h3>{t('home.cards.labTitle')}</h3>
                <p>{t('home.cards.labDesc')}</p>
              </div>
            </Link>
          </motion.div>
          <motion.div variants={item}>
            <Link className="experience-card" to="/builder">
              <span className="card-index">02</span>
              <Box />
              <div>
                <h3>{t('home.cards.builderTitle')}</h3>
                <p>{t('home.cards.builderDesc')}</p>
              </div>
            </Link>
          </motion.div>
          <motion.div variants={item}>
            <Link className="experience-card" to="/learn">
              <span className="card-index">03</span>
              <AtomIcon />
              <div>
                <h3>{t('nav.learn')}</h3>
                <p>8 interactive modules, VSEPR geometry, quizzes & molar mass calculator.</p>
              </div>
            </Link>
          </motion.div>
          <motion.div variants={item}>
            <Link className="experience-card" to="/laboratory/binary">
              <span className="card-index">04</span>
              <Binary />
              <div>
                <h3>{t('home.cards.binaryTitle')}</h3>
                <p>{t('home.cards.binaryDesc')}</p>
              </div>
            </Link>
          </motion.div>
        </motion.div>
      </section>
    </div>
  )
}

function AtomIcon() {
  return <span className="atom-glyph" aria-hidden="true">e⁻</span>
}
