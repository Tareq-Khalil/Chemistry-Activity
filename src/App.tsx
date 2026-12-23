import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import { useTranslation } from 'react-i18next'
import { Layout } from './components/Layout'

const HomePage = lazy(() => import('./pages/HomePage'))
const LaboratoryPage = lazy(() => import('./pages/LaboratoryPage'))
const ExperimentPage = lazy(() => import('./pages/ExperimentPage'))
const BuilderPage = lazy(() => import('./pages/BuilderPage'))
const ExplorerPage = lazy(() => import('./pages/ExplorerPage'))
const AboutPage = lazy(() => import('./pages/AboutPage'))
const ProfilePage = lazy(() => import('./pages/ProfilePage'))
const LearnPage = lazy(() => import('./pages/LearnPage'))
const ContactPage = lazy(() => import('./pages/ContactPage'))

export function App() {
  const { i18n } = useTranslation()
  useEffect(() => {
    const language = i18n.resolvedLanguage || 'en'
    document.documentElement.lang = language
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'
  }, [i18n, i18n.resolvedLanguage])

  return (
    <BrowserRouter>
      <Layout>
        <Suspense fallback={<div className="route-loading" aria-live="polite">Loading laboratory...</div>}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/laboratory" element={<LaboratoryPage />} />
            <Route path="/laboratory/:experimentId" element={<ExperimentPage />} />
            <Route path="/builder" element={<BuilderPage />} />
            <Route path="/molecules" element={<BuilderPage />} />
            <Route path="/explore" element={<ExplorerPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/learn" element={<LearnPage />} />
            <Route path="/contact" element={<ContactPage />} />
          </Routes>
        </Suspense>
      </Layout>
      <Toaster position="bottom-right" richColors />
    </BrowserRouter>
  )
}
