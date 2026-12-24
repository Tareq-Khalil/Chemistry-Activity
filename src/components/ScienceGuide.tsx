import { FormEvent, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Send, Trash2, X } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { readFunctionError, resolveFunctionEndpoint, supabaseFunctionHeaders } from '../lib/supabaseFunctions'

type Expression = 'idle' | 'thinking' | 'talking' | 'excited' | 'celebrating' | 'error'

// Shows Dazai's *stage directions* in italics instead of raw asterisks.
function withActions(text: string) {
  return text.replace(/\*\*/g, '').split(/(\*[^*\n]+\*)/g).map((part, index) =>
    part.length > 2 && part.startsWith('*') && part.endsWith('*') ? <em key={index}>{part.slice(1, -1)}</em> : part,
  )
}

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
        <motion.button key="launcher" type="button" className="dz-launcher" onClick={() => setOpen(true)}
          aria-label={t('guide.ask')} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}>
          <img src="/Dazai-san.png" alt="" />
          <span>{t('guide.ask')}</span>
        </motion.button>
      ) : (
        <motion.aside key="panel" className={`dz-panel expression-${expression}`} aria-label="Dazai-san"
          initial={{ opacity: 0, y: 30, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 30, scale: 0.92 }} transition={{ type: 'spring', stiffness: 300, damping: 26 }}>
          <header className="dz-head">
            <img className={loading ? 'dz-face is-thinking' : 'dz-face'} src="/Dazai-san.png" alt="" />
            <div>
              <strong>Dazai-san</strong>
              <small>{loading ? t('guide.thinking') : t('guide.subtitle')}</small>
            </div>
            <button type="button" onClick={clearChat} aria-label={t('guide.clear')} title={t('guide.clear')}><Trash2 size={16} /></button>
            <button type="button" onClick={() => setOpen(false)} aria-label={t('common.close')}><X size={18} /></button>
          </header>

          <div className="dz-log" ref={scrollRef} aria-live="polite">
            {forcedMessage && <p className="dz-bubble assistant">{forcedMessage}</p>}
            {messages.map((message, index) => (
              <motion.p key={index} dir="auto" className={`dz-bubble ${message.role}`}
                initial={{ opacity: 0, y: 10, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }}>
                {message.role === 'assistant' ? withActions(message.text) : message.text}
              </motion.p>
            ))}
            {loading && <p className="dz-bubble assistant dz-typing" aria-label={t('guide.thinking')}><i /><i /><i /></p>}
          </div>

          {messages.length === 1 && (
            <div className="dz-prompts">
              {[t('guide.p1'), t('guide.p2'), t('guide.p3')].map((prompt) => (
                <button type="button" key={prompt} onClick={() => setInput(prompt)}>{prompt}</button>
              ))}
            </div>
          )}
          <form className="dz-compose" onSubmit={send}>
            <input dir="auto" value={input} onChange={(event) => setInput(event.target.value)} autoFocus
              aria-label={t('guide.ask')} placeholder={t('guide.placeholder')} maxLength={1200} />
            <button type="submit" disabled={loading || !input.trim()} aria-label="Send message"><Send size={16} /></button>
          </form>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
