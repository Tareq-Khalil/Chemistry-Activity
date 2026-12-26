import { FormEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Mail, Send, Users } from 'lucide-react'
import { readFunctionError, resolveFunctionEndpoint, supabaseFunctionHeaders } from '../lib/supabaseFunctions'

export interface ContactRecipient {
  id: string
  name: string
  email: string
  label: string
}

/**
 * Add or update team recipient emails here anytime.
 * Make sure any added emails are also listed in the Supabase Edge Function
 * secret CONTACT_RECIPIENTS (or CONTACT_TO) when deploying server-side mail.
 */
export const CONTACT_RECIPIENTS: ContactRecipient[] = [
  {
    id: 'tareq',
    name: 'Tareq Khalil',
    email: 'tareqkhalil1514@gmail.com',
    label: 'Tareq Khalil',
  },
  {
    id: 'fares',
    name: 'Fares Elzouhiry',
    email: 'fares@faress.dev',
    label: 'Fares Elzouhiry',
  },
  // Add more team members here whenever their emails are ready:
  // { id: 'yasmin', name: 'Yasmin Yasser', email: 'yasmin@example.com', label: 'Yasmin Yasser' },
  // { id: 'malak', name: 'Malak Abdelazem', email: 'malak@example.com', label: 'Malak Abdelazem' },
]

export default function ContactPage() {
  const { t } = useTranslation()
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'setup' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const [selectedRecipients, setSelectedRecipients] = useState<string[]>(
    CONTACT_RECIPIENTS.map((r) => r.email),
  )

  function toggleRecipient(email: string) {
    setSelectedRecipients((prev) =>
      prev.includes(email)
        ? prev.length > 1
          ? prev.filter((item) => item !== email)
          : prev
        : [...prev, email],
    )
  }

  function selectAllRecipients() {
    setSelectedRecipients(CONTACT_RECIPIENTS.map((r) => r.email))
  }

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
    try {
      const payload = {
        ...Object.fromEntries(form.entries()),
        recipients: selectedRecipients,
      }
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: supabaseFunctionHeaders(),
        body: JSON.stringify(payload),
      })
      if (!response.ok) {
        setErrorMessage(response.status === 401
          ? 'Function authorization failed. Check VITE_SUPABASE_ANON_KEY and the deployed function.'
          : await readFunctionError(response))
        setStatus('error')
        return
      }
      const data = await response.json().catch(() => null) as { sent?: unknown } | null
      if (data?.sent !== true) {
        setErrorMessage('Not sent: the deployed atoma-contact function did not confirm delivery. Redeploy it.')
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
      <header className="page-header">
        <p className="page-kicker">{t('contact.kicker')}</p>
        <h1>{t('contact.title')}</h1>
        <p>{t('contact.subtitle')}</p>
      </header>
      <section className="contact-layout">
        <aside>
          <span>{t('contact.channel')}</span>
          <span className="direct-email"><Mail size={17} /> {t('contact.secure')}</span>
          <p>{t('contact.note')}</p>
          <div className="contact-direct-list">
            <small>Direct team emails</small>
            {CONTACT_RECIPIENTS.map((person) => (
              <a key={person.id} href={`mailto:${person.email}`}>
                <strong>{person.name}</strong>
                <span>{person.email}</span>
              </a>
            ))}
          </div>
        </aside>
        <form onSubmit={submit}>
          <div className="recipient-picker">
            <div className="recipient-picker-head">
              <span><Users size={14} /> Send to</span>
              <button type="button" onClick={selectAllRecipients}>Select all</button>
            </div>
            <div className="recipient-chips">
              {CONTACT_RECIPIENTS.map((person) => {
                const active = selectedRecipients.includes(person.email)
                return (
                  <button
                    type="button"
                    key={person.id}
                    className={`recipient-chip ${active ? 'active' : ''}`}
                    onClick={() => toggleRecipient(person.email)}
                  >
                    <strong>{person.label}</strong>
                    <small>{person.email}</small>
                  </button>
                )
              })}
            </div>
          </div>

          <label>{t('contact.name')}<input name="name" required minLength={2} maxLength={80} autoComplete="name" /></label>
          <label>{t('contact.email')}<input name="email" type="email" required maxLength={254} autoComplete="email" /></label>
          <label>{t('contact.subject')}<input name="subject" required minLength={3} maxLength={120} /></label>
          <label>{t('contact.message')}<textarea name="message" required minLength={10} maxLength={3000} /></label>
          <label className="contact-trap" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
          <button className="button primary" type="submit" disabled={status === 'sending'}>
            <Send size={16} />
            {status === 'sending' ? t('contact.sending') : t('contact.send')}
          </button>
          {status === 'sent' && <p className="form-status success" role="status">{t('contact.sent')}</p>}
          {status === 'setup' && <p className="form-status" role="status">{t('contact.setup')}</p>}
          {status === 'error' && <p className="form-status error" role="alert">{errorMessage || t('contact.error')}</p>}
        </form>
      </section>
    </div>
  )
}
