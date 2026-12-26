interface ConceptBadgeProps {
  id: string
  size?: 'sm' | 'lg'
}

const CONCEPT_META: Record<string, { bg: string; border: string; accent: string }> = {
  structure: { bg: 'linear-gradient(135deg, rgba(92,180,209,0.22), rgba(56,118,196,0.12))', border: 'rgba(92,180,209,0.45)', accent: '#5cb4d1' },
  periodic: { bg: 'linear-gradient(135deg, rgba(139,124,255,0.24), rgba(92,180,209,0.1))', border: 'rgba(139,124,255,0.48)', accent: '#a294ff' },
  bonds: { bg: 'linear-gradient(135deg, rgba(216,165,93,0.24), rgba(239,106,91,0.12))', border: 'rgba(216,165,93,0.48)', accent: '#e0ad63' },
  geometry: { bg: 'linear-gradient(135deg, rgba(82,183,136,0.24), rgba(92,180,209,0.12))', border: 'rgba(82,183,136,0.48)', accent: '#5ed19a' },
  hybridization: { bg: 'linear-gradient(135deg, rgba(239,106,91,0.24), rgba(216,165,93,0.12))', border: 'rgba(239,106,91,0.48)', accent: '#f27c6e' },
  organic: { bg: 'linear-gradient(135deg, rgba(78,190,158,0.24), rgba(52,140,180,0.12))', border: 'rgba(78,190,158,0.48)', accent: '#58cfa9' },
  stoichiometry: { bg: 'linear-gradient(135deg, rgba(244,185,90,0.24), rgba(196,130,65,0.12))', border: 'rgba(244,185,90,0.48)', accent: '#f4be64' },
  'acids-bases': { bg: 'linear-gradient(135deg, rgba(75,168,235,0.26), rgba(162,115,245,0.14))', border: 'rgba(75,168,235,0.5)', accent: '#62b8f5' },
}

function renderArtwork(id: string, accent: string) {
  switch (id) {
    case 'structure':
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <ellipse cx="24" cy="24" rx="18" ry="8" transform="rotate(-28 24 24)" stroke={accent} strokeWidth="2.2" />
          <ellipse cx="24" cy="24" rx="18" ry="8" transform="rotate(28 24 24)" stroke={accent} strokeOpacity="0.8" strokeWidth="2.2" />
          <ellipse cx="24" cy="24" rx="18" ry="8" transform="rotate(90 24 24)" stroke={accent} strokeOpacity="0.55" strokeWidth="1.8" />
          <circle cx="24" cy="24" r="4.5" fill={accent} />
          <circle cx="38" cy="17" r="2.6" fill="#fff" />
          <circle cx="11" cy="31" r="2.2" fill="#fff" fillOpacity="0.85" />
        </svg>
      )
    case 'periodic':
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <rect x="6" y="10" width="8" height="8" rx="2" fill={accent} fillOpacity="0.95" />
          <rect x="34" y="10" width="8" height="8" rx="2" fill={accent} fillOpacity="0.65" />
          <rect x="6" y="21" width="8" height="8" rx="2" fill={accent} fillOpacity="0.65" />
          <rect x="16" y="21" width="8" height="8" rx="2" fill={accent} fillOpacity="0.45" />
          <rect x="26" y="21" width="8" height="8" rx="2" fill={accent} fillOpacity="0.7" />
          <rect x="34" y="21" width="8" height="8" rx="2" fill="#fff" fillOpacity="0.9" />
          <rect x="6" y="32" width="8" height="8" rx="2" fill={accent} fillOpacity="0.4" />
          <rect x="16" y="32" width="8" height="8" rx="2" fill={accent} fillOpacity="0.85" />
          <rect x="26" y="32" width="8" height="8" rx="2" fill={accent} fillOpacity="0.55" />
          <rect x="34" y="32" width="8" height="8" rx="2" fill={accent} fillOpacity="0.8" />
        </svg>
      )
    case 'bonds':
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <line x1="15" y1="22" x2="33" y2="22" stroke="#fff" strokeOpacity="0.85" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="15" y1="26" x2="33" y2="26" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="13" cy="24" r="7.5" fill={accent} />
          <circle cx="35" cy="24" r="7.5" fill="#fff" fillOpacity="0.9" />
          <circle cx="11" cy="21.5" r="2" fill="#fff" fillOpacity="0.55" />
          <circle cx="33" cy="21.5" r="2" fill={accent} fillOpacity="0.4" />
        </svg>
      )
    case 'geometry':
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <polygon points="24,8 40,34 8,34" stroke={accent} strokeWidth="2.2" fill={accent} fillOpacity="0.14" strokeLinejoin="round" />
          <line x1="24" y1="8" x2="24" y2="26" stroke="#fff" strokeOpacity="0.7" strokeWidth="1.8" strokeDasharray="2 2" />
          <line x1="8" y1="34" x2="24" y2="26" stroke="#fff" strokeOpacity="0.7" strokeWidth="1.8" />
          <line x1="40" y1="34" x2="24" y2="26" stroke="#fff" strokeOpacity="0.7" strokeWidth="1.8" />
          <circle cx="24" cy="26" r="4.2" fill={accent} />
          <circle cx="24" cy="8" r="3" fill="#fff" />
          <circle cx="8" cy="34" r="3" fill="#fff" />
          <circle cx="40" cy="34" r="3" fill="#fff" />
        </svg>
      )
    case 'hybridization':
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M24 24 C10 12, 10 36, 24 24 Z" fill={accent} fillOpacity="0.75" />
          <path d="M24 24 C38 12, 38 36, 24 24 Z" fill="#fff" fillOpacity="0.82" />
          <path d="M24 24 C14 7, 34 7, 24 24 Z" fill={accent} fillOpacity="0.45" />
          <path d="M24 24 C14 41, 34 41, 24 24 Z" fill={accent} fillOpacity="0.45" />
          <circle cx="24" cy="24" r="3.4" fill="#0d1724" stroke="#fff" strokeWidth="1.5" />
        </svg>
      )
    case 'organic':
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <polygon points="24,8 38,16 38,32 24,40 10,32 10,16" stroke={accent} strokeWidth="2.8" fill={accent} fillOpacity="0.14" strokeLinejoin="round" />
          <circle cx="24" cy="24" r="7.5" stroke="#fff" strokeOpacity="0.85" strokeWidth="2" strokeDasharray="3 2.5" />
          <circle cx="24" cy="8" r="2.6" fill="#fff" />
          <circle cx="38" cy="32" r="2.6" fill="#fff" />
          <circle cx="10" cy="32" r="2.6" fill="#fff" />
        </svg>
      )
    case 'stoichiometry':
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <line x1="24" y1="10" x2="24" y2="38" stroke="#fff" strokeOpacity="0.85" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="15" y1="38" x2="33" y2="38" stroke={accent} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="10" y1="16" x2="38" y2="16" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M10 16 L6 27 H14 Z" fill={accent} fillOpacity="0.85" />
          <path d="M38 16 L34 27 H42 Z" fill="#fff" fillOpacity="0.85" />
          <circle cx="24" cy="10" r="2.8" fill={accent} />
        </svg>
      )
    case 'acids-bases':
    default:
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M19 8 H29 V17 L38 35 A4 4 0 0 1 34.4 40 H13.6 A4 4 0 0 1 10 35 L19 17 Z" stroke="#fff" strokeOpacity="0.88" strokeWidth="2.2" fill={accent} fillOpacity="0.16" strokeLinejoin="round" />
          <path d="M13 31 C18 28, 30 34, 35 30 L37.3 34.6 A3 3 0 0 1 34.6 38.8 H13.4 A3 3 0 0 1 10.7 34.6 Z" fill={accent} />
          <circle cx="22" cy="24" r="2" fill="#fff" fillOpacity="0.85" />
          <circle cx="27" cy="20" r="1.4" fill={accent} />
        </svg>
      )
  }
}

export function ConceptBadge({ id, size = 'sm' }: ConceptBadgeProps) {
  const meta = CONCEPT_META[id] ?? CONCEPT_META.structure
  return (
    <span
      className={`concept-badge concept-badge-${size}`}
      style={{ background: meta.bg, borderColor: meta.border }}
    >
      {renderArtwork(id, meta.accent)}
    </span>
  )
}
