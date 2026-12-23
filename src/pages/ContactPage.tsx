import { FormEvent, useState } from 'react'
import { Mail, Send } from 'lucide-react'

export default function ContactPage() {
  const [status,setStatus]=useState<'idle'|'sending'|'sent'|'setup'|'error'>('idle')

  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form=new FormData(event.currentTarget)
    setStatus('sending')
    const endpoint=import.meta.env.VITE_CONTACT_ENDPOINT
    if (!endpoint) {
      setStatus('setup')
      return
    }
    try {
      const response=await fetch(endpoint,{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify(Object.fromEntries(form.entries())),
      })
      setStatus(response.ok?'sent':'error')
    } catch {
      setStatus('error')
    }
  }

  return (
    <div className="contact-page">
      <header className="page-header">
        <p className="page-kicker">CONTACT / PROJECT DESK</p>
        <h1>Start a conversation.</h1>
        <p>Share an educational use case, a technical question, or a contribution to the ATOMA project.</p>
      </header>
      <section className="contact-layout">
        <aside>
          <span>Direct channel</span>
          <span className="direct-email"><Mail size={17}/> Email address not configured</span>
          <p>Email delivery is disabled until a server endpoint and provider credentials are configured.</p>
        </aside>
        <form onSubmit={submit}>
          <label>Name<input name="name" required minLength={2} maxLength={80} autoComplete="name"/></label>
          <label>Email<input name="email" type="email" required maxLength={254} autoComplete="email"/></label>
          <label>Subject<input name="subject" required minLength={3} maxLength={120}/></label>
          <label>Message<textarea name="message" required minLength={10} maxLength={3000}/></label>
          <button className="button primary" type="submit" disabled={status==='sending'}><Send size={16}/>{status==='sending'?'Sending…':'Send message'}</button>
          {status==='sent'&&<p className="form-status success" role="status">Message sent successfully.</p>}
          {status==='setup'&&<p className="form-status" role="status">Setup required: configure VITE_CONTACT_ENDPOINT and the server-side email provider.</p>}
          {status==='error'&&<p className="form-status error" role="alert">The message could not be delivered. Please try again or use the email address.</p>}
        </form>
      </section>
    </div>
  )
}
