import { FormEvent, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Minus, Send, Sparkles, X } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { readFunctionError, resolveFunctionEndpoint, supabaseFunctionHeaders } from '../lib/supabaseFunctions'

type Expression = 'idle' | 'thinking' | 'talking' | 'excited' | 'celebrating' | 'error'

export function ScienceGuide({ state = 'idle', forcedMessage }: { state?: Expression; forcedMessage?: string }) {
  const { t, i18n } = useTranslation()
  const [expression, setExpression] = useState<Expression>(state)
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<{ role: 'assistant' | 'user'; text: string }[]>([
    { role: 'assistant', text: t('guide.greeting') },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => setExpression(state), [state])
  useEffect(() => {
    setMessages((current) =>
      current.length === 1 && current[0].role === 'assistant'
        ? [{ role: 'assistant', text: t('guide.greeting') }]
        : current,
    )
  }, [i18n.resolvedLanguage, t])
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, loading])

  async function send(event: FormEvent) {
    event.preventDefault()
    const text = input.trim()
    if (!text || loading) return
    setMessages((current) => [...current, { role: 'user', text }])
    setInput('')
    setLoading(true)
    const endpoint = resolveFunctionEndpoint(
      'atoma-ai',
      import.meta.env.VITE_AI_ENDPOINT,
      import.meta.env.VITE_SUPABASE_URL,
    )
    if (!endpoint) {
      setMessages((current) => [
        ...current,
        { role: 'assistant', text: 'AI setup is required: configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, or set VITE_AI_ENDPOINT.' },
      ])
      setLoading(false)
      return
    }
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: supabaseFunctionHeaders(),
        body: JSON.stringify({ message: text, page: window.location.pathname, history: messages.slice(-8) }),
      })
      const contentType = response.headers.get('content-type') || ''
      if (!response.ok || !contentType.includes('application/json')) {
        const detail = !response.ok
          ? await readFunctionError(response)
          : `Expected JSON, received ${contentType || 'no content-type'}.`
        throw new Error(`The assistant responded with status ${response.status}: ${detail}`)
      }
      const data: unknown = await response.json()
      const reply = typeof data === 'object' && data !== null && 'reply' in data && typeof data.reply === 'string'
        ? data.reply
        : `The assistant returned an unexpected response (no reply field). Body: ${JSON.stringify(data).slice(0, 200)}`
      setMessages((current) => [...current, { role: 'assistant', text: reply }])
    } catch (error) {
      setMessages((current) => [
        ...current,
        { role: 'assistant', text: error instanceof Error ? `The assistant is unavailable: ${error.message}` : 'The assistant is unavailable right now.' },
      ])
    } finally {
      setLoading(false)
    }
  }

  function clearChat() {
    setMessages([{ role: 'assistant', text: t('guide.cleared') }])
  }

  return (
    <AnimatePresence mode="wait">
      {!open ? (
        <motion.button
          key="launcher"
          type="button"
          className="guide-launcher"
          onClick={() => setOpen(true)}
          aria-label={t('guide.ask')}
          initial={{ opacity: 0, scale: 0.85, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.85, y: 12 }}
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 360, damping: 24 }}
        >
          <span className="guide-launcher-avatar">
            <img src="/Dazai-san.png" alt="Dazai-san" />
          </span>
          <span className="guide-launcher-label">
            <Sparkles size={12} /> {t('guide.ask')}
          </span>
        </motion.button>
      ) : (
        <motion.aside
          key="panel"
          className={`science-guide expression-${expression}`}
          aria-live="polite"
          initial={{ opacity: 0, y: 24, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.94 }}
          transition={{ type: 'spring', stiffness: 320, damping: 26 }}
        >
          <header className="guide-banner">
            <div className="guide-avatar">
              <img src="/Dazai-san.png" alt="Dazai-san science guide" />
            </div>
            <div className="guide-banner-meta">
              <span className="guide-badge"><Sparkles size={11} /> {t('guide.badge')}</span>
              <strong>Dazai-san</strong>
              <small>{t('guide.subtitle')}</small>
            </div>
            <div className="guide-banner-actions">
              <button type="button" className="guide-control" onClick={clearChat}>{t('guide.clear')}</button>
              <button type="button" className="guide-control icon" onClick={() => setOpen(false)} aria-label={t('common.close')}>
                <Minus size={15} />
              </button>
              <button type="button" className="guide-control icon" onClick={() => setOpen(false)} aria-label={t('common.close')}>
                <X size={15} />
              </button>
            </div>
          </header>

          <div className="guide-message">
            {forcedMessage && <p className="forced-message">{forcedMessage}</p>}
            <div className="guide-conversation" ref={scrollRef}>
              {messages.map((message, index) => (
                <motion.p
                  key={index}
                  className={message.role}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22 }}
                >
                  {message.text}
                </motion.p>
              ))}
              {loading && <p className="assistant loading">{t('guide.thinking')}</p>}
            </div>
            <div className="guide-prompts">
              {[t('guide.p1'), t('guide.p2'), t('guide.p3')].map((prompt) => (
                <button type="button" key={prompt} onClick={() => setInput(prompt)}>{prompt}</button>
              ))}
            </div>
            <form className="guide-compose" onSubmit={send}>
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                aria-label={t('guide.ask')}
                placeholder={t('guide.placeholder')}
                maxLength={1200}
              />
              <button type="submit" disabled={loading || !input.trim()} aria-label="Send message">
                <Send size={16} />
              </button>
            </form>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
