import { useAppStore } from '../store/useAppStore'

export default function ProfilePage() {
  const progress=useAppStore((state)=>state.progress)
  const reset=useAppStore((state)=>state.resetProgress)
  const completed=Object.values(progress).filter((item)=>item.completed).length
  return (
    <div className="profile-page">
      <header className="page-header"><p className="page-kicker">LEARNER PROFILE / LOCAL</p><h1>Your laboratory record</h1></header>
      <div className="profile-grid">
        <section className="profile-summary"><span>Guest learner</span><strong>{completed} / 4</strong><p>experiments completed</p><div className="progress-track"><i style={{width:`${completed*25}%`}} /></div></section>
        <section className="activity-list"><h2>Recent activity</h2>{Object.entries(progress).length ? Object.entries(progress).map(([id,item])=><div key={id}><span>{id}</span><strong>{item.completed?'Completed':'In progress'}</strong></div>) : <p>No attempts recorded yet.</p>}</section>
        <section className="profile-settings"><h2>Privacy</h2><p>Guest progress is stored only in this browser. No camera frames or hand landmarks are transmitted.</p><button type="button" onClick={reset}>Reset local progress</button></section>
      </div>
    </div>
  )
}
