import { useState } from 'react'
import { Github, Instagram, Linkedin, Mail, X } from 'lucide-react'
import { team, type TeamMember } from '../data/team'

export default function AboutPage() {
  const [selected,setSelected]=useState<TeamMember|null>(null)
  return (
    <div className="about-page">
      <header className="page-header"><p className="page-kicker">ABOUT / THE PROJECT</p><h1>Make molecular science tangible</h1><p>Atoms in Your Hand connects chemistry, computer vision, and direct manipulation through an experience designed for learning and exhibition.</p></header>
      <section className="about-grid">
        <article><span>01</span><h2>Vision</h2><p>Make invisible molecular structures understandable through movement and observation.</p></article>
        <article><span>02</span><h2>Mission</h2><p>Give students and visitors a direct, accessible way to assemble and inspect scientifically valid models.</p></article>
        <article><span>03</span><h2>Technology</h2><p>MediaPipe Hand Landmarker, Web Workers, Canvas, React, and Three.js keep interaction responsive and camera processing local.</p></article>
      </section>
      <section className="team-section">
        <div className="section-heading"><h2>Project team</h2><span>4 profiles</span></div>
        <div className="team-grid">
          {team.map((member,index)=><button type="button" className="team-card" key={member.id} onClick={()=>setSelected(member)}>
            <div className="team-avatar"><span>PROFILE / 0{index+1}</span><div className="avatar-placeholder"><b>{member.name.split(' ').at(-1)?.slice(0,2).toUpperCase()}</b></div></div>
            <h3>{member.name}</h3><p>{member.role}</p><span>{member.personality||member.introduction}</span>
          </button>)}
        </div>
      </section>
      {selected&&<div className="profile-modal-backdrop" role="presentation" onMouseDown={(event)=>{if(event.target===event.currentTarget)setSelected(null)}}>
        <section className="profile-modal" role="dialog" aria-modal="true" aria-label={`${selected.name} profile`}>
          <button type="button" className="modal-close" onClick={()=>setSelected(null)} aria-label="Close profile"><X/></button>
          <div className="profile-character">
            <div className="profile-avatar-large"><b>{selected.name.split(' ').at(-1)?.slice(0,2).toUpperCase()}</b></div>
            <span>{selected.personality||'Project profile'}</span>
          </div>
          <div className="profile-details">
            <p className="detail-label">TEAM PROFILE</p><h2>{selected.name}</h2><h3>{selected.role}</h3><p>{selected.introduction}</p>
            {selected.quote&&<blockquote>{selected.quote}</blockquote>}
            <dl>
              {selected.favoriteLanguage&&<div><dt>Favorite language</dt><dd>{selected.favoriteLanguage}</dd></div>}
              {selected.favoriteTechnology&&<div><dt>Favorite technology</dt><dd>{selected.favoriteTechnology}</dd></div>}
              {selected.favoriteSubject&&<div><dt>Favorite science subject</dt><dd>{selected.favoriteSubject}</dd></div>}
              {selected.interests&&<div><dt>Interests</dt><dd>{selected.interests}</dd></div>}
            </dl>
            {(selected.email||selected.instagram||selected.linkedin||selected.github)&&<div className="profile-links">
              {selected.email&&<a href={`mailto:${selected.email}`} aria-label="Email"><Mail/></a>}
              {selected.instagram&&<a href={selected.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram/></a>}
              {selected.linkedin&&<a href={selected.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin/></a>}
              {selected.github&&<a href={selected.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Github/></a>}
            </div>}
          </div>
        </section>
      </div>}
    </div>
  )
}
