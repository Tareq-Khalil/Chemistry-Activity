import { FormEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Lightbulb, MessageSquareWarning, Send, Sparkles, UserPlus } from 'lucide-react'
import { readFunctionError, resolveFunctionEndpoint, supabaseFunctionHeaders } from '../lib/supabaseFunctions'

type InquiryType = 'suggestion' | 'complaint' | 'join-team' | 'general'

const INQUIRY_OPTIONS: Array<{
  id: InquiryType
  label: string
  hint: string
  icon: typeof Lightbulb
}> = [
  { id: 'suggestion', label: 'Suggestion', hint: 'Ideas for features, molecules, or lessons', icon: Lightbulb },
  { id: 'complaint', label: 'Complaint', hint: 'Report a bug or something that felt wrong', icon: MessageSquareWarning },
  { id: 'join-team', label: 'Join the team', hint: 'Collaborate on Hanno X with us at E-JUST', icon: UserPlus },
  { id: 'general', label: 'General', hint: 'Questions, partnerships, or feedback', icon: Sparkles },
]

export default function ContactPage() {
  const { t } = useTranslation()
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'setup' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const [inquiryType, setInquiryType] = useState<InquiryType>('suggestion')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    setStatus('sending')
    setErrorMessage('')
    const endpoint = resolveFunctionEndpoint(
      'atoma-contact',
      import.meta.env.VITE_CONTACT_ENDPOINT,
      import.meta.env.VITE_SUPABASE_URL,
    )
    if (!endpoint) {
      setStatus('setup')
      return
    }
    const rawSubject = String(form.get('subject') ?? '').trim()
    const label = INQUIRY_OPTIONS.find((opt) => opt.id === inquiryType)?.label ?? 'General'
    try {
      const payload = {
        ...Object.fromEntries(form.entries()),
        inquiryType: label,
        subject: `[${label}] ${rawSubject}`,
      }
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: supabaseFunctionHeaders(),
        body: JSON.stringify(payload),
      })
      if (!response.ok) {
        setErrorMessage(response.status === 401
          ? 'Could not authorize the request. Please check your configuration.'
          : await readFunctionError(response))
        setStatus('error')
        return
      }
      const data = await response.json().catch(() => null) as { sent?: unknown } | null
      if (data?.sent !== true) {
        setErrorMessage('The message could not be confirmed. Please try again later.')
        setStatus('error')
        return
      }
      setStatus('sent')
      formElement.reset()
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : t('contact.error'))
      setStatus('error')
    }
  }

  return (
    <div className="contact-page">
      <header className="page-header contact-hero-header">
        <p className="page-kicker">GET IN TOUCH · HANNO X TEAM</p>
        <h1>We’d love to hear from you.</h1>
        <p>Have a suggestion, a complaint, or want to join the team? Fill out the form below and your message will reach our entire team right away.</p>
      </header>

      <section className="contact-layout contact-modern-layout">
        <aside className="contact-info-card">
          <h2>How can we help?</h2>
          <p className="contact-aside-lead">Every submission is automatically delivered to all registered Hanno X team members so nothing gets missed.</p>

          <div className="contact-reason-list">
            {INQUIRY_OPTIONS.map((item) => {
              const Icon = item.icon
              return (
                <div key={item.id} className="contact-reason-item">
                  <span className="contact-reason-icon"><Icon size={16} /></span>
                  <div>
                    <strong>{item.label}</strong>
                    <small>{item.hint}</small>
                  </div>
                </div>
              )
            })}
          </div>
        </aside>

        <form className="contact-modern-form" onSubmit={submit}>
          <div className="inquiry-selector">
            <span className="inquiry-label">What is this about?</span>
            <div className="inquiry-pills" role="radiogroup" aria-label="Inquiry type">
              {INQUIRY_OPTIONS.map((opt) => {
                const Icon = opt.icon
                return (
                  <button
                    type="button"
                    key={opt.id}
                    role="radio"
                    aria-checked={inquiryType === opt.id}
                    className={`inquiry-pill ${inquiryType === opt.id ? 'active' : ''}`}
                    onClick={() => setInquiryType(opt.id)}
                  >
                    <Icon size={14} /> {opt.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="contact-form-row">
            <label>
              <span>{t('contact.name')}</span>
              <input name="name" required minLength={2} maxLength={80} autoComplete="name" placeholder="Your full name" />
            </label>
            <label>
              <span>{t('contact.email')}</span>
              <input name="email" type="email" required maxLength={254} autoComplete="email" placeholder="you@example.com" />
            </label>
          </div>

          <label>
            <span>{t('contact.subject')}</span>
            <input name="subject" required minLength={3} maxLength={105} placeholder="Short title for your message" />
          </label>

          <label>
            <span>{t('contact.message')}</span>
            <textarea
              name="message"
              required
              minLength={10}
              maxLength={3000}
              rows={5}
              placeholder={
                inquiryType === 'join-team'
                  ? 'Tell us about yourself, your skills, and how you’d like to contribute…'
                  : inquiryType === 'complaint'
                    ? 'Tell us what went wrong so we can fix it quickly…'
                    : 'Share your thoughts with the Hanno X team…'
              }
            />
          </label>

          <label className="contact-trap" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>

          <button className="button primary contact-submit-btn" type="submit" disabled={status === 'sending'}>
            <Send size={16} />
            {status === 'sending' ? t('contact.sending') : 'Send to the team'}
          </button>

          {status === 'sent' && <p className="form-status success" role="status">Thank you! Your message has been sent to the Hanno X team.</p>}
          {status === 'setup' && <p className="form-status" role="status">{t('contact.setup')}</p>}
          {status === 'error' && <p className="form-status error" role="alert">{errorMessage || t('contact.error')}</p>}
        </form>
      </section>
    </div>
  )
}
