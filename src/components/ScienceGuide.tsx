import { FormEvent, useEffect, useRef, useState } from 'react'
import { MessageCircle, Minus, Send, X } from 'lucide-react'

type Expression='idle'|'thinking'|'talking'|'excited'|'celebrating'|'error'

const dialogue:Record<Expression,string> = {
  idle:'Welcome to Atoms in Your Hand. Ready to explore the microscopic world?',
  thinking:'Try moving the atom toward the matching molecular position.',
  talking:'I can explain the structure while you explore.',
  excited:'Great choice! This molecule has a distinctive geometry.',
  celebrating:'Excellent! You assembled the molecule successfully.',
  error:'Not quite. Look again at the bonds and molecular shape.',
}

export function ScienceGuide({ state='idle', forcedMessage }: { state?:Expression; forcedMessage?:string }) {
  const [expression,setExpression]=useState<Expression>(state)
  const [open,setOpen]=useState(false)
  const [messages,setMessages]=useState<{role:'assistant'|'user';text:string}[]>([
    {role:'assistant',text:'I’m Kaito, your ATOMA science guide. Ask me about atoms, molecules, geometry, or hand tracking.'},
  ])
  const [input,setInput]=useState('')
  const [loading,setLoading]=useState(false)
  const scrollRef=useRef<HTMLDivElement>(null)
  useEffect(()=>setExpression(state),[state])
  useEffect(()=>{scrollRef.current?.scrollTo({top:scrollRef.current.scrollHeight,behavior:'smooth'})},[messages,loading])
  if(!open)return <button type="button" className="guide-launcher" onClick={()=>setOpen(true)} aria-label="Open Kaito science assistant"><MessageCircle/><span>ASK KAITO</span></button>

  async function send(event:FormEvent) {
    event.preventDefault()
    const text=input.trim()
    if(!text||loading)return
    setMessages((current)=>[...current,{role:'user',text}])
    setInput('')
    setLoading(true)
    const endpoint=import.meta.env.VITE_AI_ENDPOINT
    if(!endpoint){
      setMessages((current)=>[...current,{role:'assistant',text:'AI setup is required: configure VITE_AI_ENDPOINT to connect a server-side free or local model provider.'}])
      setLoading(false)
      return
    }
    try {
      const response=await fetch(endpoint,{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({message:text,page:window.location.pathname,history:messages}),
      })
      if(!response.ok)throw new Error(`Assistant request failed (${response.status})`)
      const data=await response.json()
      setMessages((current)=>[...current,{role:'assistant',text:typeof data.reply==='string'?data.reply:'The assistant returned an unexpected response.'}])
    } catch(error){
      setMessages((current)=>[...current,{role:'assistant',text:error instanceof Error?`The assistant is unavailable: ${error.message}`:'The assistant is unavailable right now.'}])
    } finally {
      setLoading(false)
    }
  }

  function clearChat(){
    setMessages([{role:'assistant',text:'Conversation cleared. What would you like to explore?'}])
  }

  return (
    <aside className={`science-guide expression-${expression}`} aria-live="polite">
      <button type="button" className="guide-control minimize" onClick={()=>setOpen(false)} aria-label="Minimize science guide"><Minus/></button>
      <div className="guide-avatar" aria-label="Male science assistant">
        <svg viewBox="0 0 180 220" role="img">
          <path d="M35 210c4-42 27-66 55-66s51 24 55 66" fill="#eef3f8"/>
          <path d="M73 148h34l8 22H65z" fill="#dfe8f1"/>
          <path d="M47 82c0-44 19-67 43-67s43 23 43 67c0 37-19 68-43 68S47 119 47 82z" fill="#f2c7a8"/>
          <path d="M44 78C41 31 62 10 91 10c29 0 49 21 45 68-18-5-31-17-38-31-10 15-32 28-54 31z" fill="#26324a"/>
          <path d="M48 64c-8 13-8 34 4 45l7-16zM132 64c8 13 8 34-4 45l-7-16z" fill="#26324a"/>
          <circle cx="72" cy="85" r="5" fill="#1b2440"/><circle cx="108" cy="85" r="5" fill="#1b2440"/>
          <circle cx="70" cy="83" r="1.5" fill="#fff"/><circle cx="106" cy="83" r="1.5" fill="#fff"/>
          <path d={expression==='talking'||expression==='celebrating'?'M81 112c7 8 12 8 18 0':'M82 112c5 4 11 4 16 0'} fill="none" stroke="#a45f52" strokeWidth="4" strokeLinecap="round"/>
          <path d="M56 156l34 25 34-25 13 54H43z" fill="#f7fafc"/>
          <path d="M74 155l16 26 16-26" fill="none" stroke="#43c6f5" strokeWidth="7"/>
          <circle cx="90" cy="172" r="8" fill="#ffb86b"/>
          <text x="90" y="176" textAnchor="middle" fontSize="9" fontWeight="800" fill="#1b2440">H</text>
        </svg>
      </div>
      <div className="guide-message">
        <div className="guide-message-heading"><span>Science guide · Kaito</span><button type="button" onClick={clearChat}>Clear</button></div>
        {forcedMessage&&<p className="forced-message">{forcedMessage}</p>}
        <div className="guide-conversation" ref={scrollRef}>
          {messages.map((message,index)=><p key={index} className={message.role}>{message.text}</p>)}
          {loading&&<p className="assistant loading">Kaito is thinking…</p>}
        </div>
        <div className="guide-prompts">
          {['How does hand tracking work?','Explain molecular geometry','How do I complete the experiment?'].map((prompt)=><button type="button" key={prompt} onClick={()=>setInput(prompt)}>{prompt}</button>)}
        </div>
        <form className="guide-compose" onSubmit={send}>
          <input value={input} onChange={(event)=>setInput(event.target.value)} aria-label="Ask Kaito" placeholder="Ask about science…" maxLength={1200}/>
          <button type="submit" disabled={loading||!input.trim()} aria-label="Send message"><Send size={16}/></button>
        </form>
      </div>
      <button type="button" className="guide-control close" onClick={()=>setOpen(false)} aria-label="Close science guide"><X/></button>
    </aside>
  )
}
