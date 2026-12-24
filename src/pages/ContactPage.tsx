import { FormEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Mail, Send } from 'lucide-react'
import { readFunctionError, resolveFunctionEndpoint, supabaseFunctionHeaders } from '../lib/supabaseFunctions'

export default function ContactPage() {
  const { t } = useTranslation()
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'setup' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')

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
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: supabaseFunctionHeaders(),
        body: JSON.stringify(Object.fromEntries(form.entries())),
      })
      if (!response.ok) {
        setErrorMessage(response.status === 401
          ? 'Function authorization failed. Check VITE_SUPABASE_ANON_KEY and the deployed function.'
          : await readFunctionError(response))
        setStatus('error')
        return
      }
      // A 2xx alone is not proof of delivery: a wrong or placeholder function also returns 200.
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
        </aside>
        <form onSubmit={submit}>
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
