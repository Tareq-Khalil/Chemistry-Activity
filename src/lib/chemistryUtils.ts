import type { MoleculeBond, MoleculeStructure } from '../data/moleculeStructures'

export interface ElementInfo {
  symbol: string
  name: string
  atomicNumber: number
  atomicMass: number
  color: string
  radius: number
  valence: number
  electronegativity: number | null
}

export const ELEMENT_DATA: Record<string, ElementInfo> = {
  H: { symbol: 'H', name: 'Hydrogen', atomicNumber: 1, atomicMass: 1.008, color: '#c4d1de', radius: 0.13, valence: 1, electronegativity: 2.2 },
  He: { symbol: 'He', name: 'Helium', atomicNumber: 2, atomicMass: 4.0026, color: '#a8e6e6', radius: 0.14, valence: 0, electronegativity: null },
  Li: { symbol: 'Li', name: 'Lithium', atomicNumber: 3, atomicMass: 6.94, color: '#b48eff', radius: 0.28, valence: 1, electronegativity: 0.98 },
  Be: { symbol: 'Be', name: 'Beryllium', atomicNumber: 4, atomicMass: 9.0122, color: '#8ad48a', radius: 0.24, valence: 2, electronegativity: 1.57 },
  B: { symbol: 'B', name: 'Boron', atomicNumber: 5, atomicMass: 10.81, color: '#e69f8c', radius: 0.21, valence: 3, electronegativity: 2.04 },
  C: { symbol: 'C', name: 'Carbon', atomicNumber: 6, atomicMass: 12.011, color: '#566778', radius: 0.22, valence: 4, electronegativity: 2.55 },
  N: { symbol: 'N', name: 'Nitrogen', atomicNumber: 7, atomicMass: 14.007, color: '#4b7ea3', radius: 0.21, valence: 3, electronegativity: 3.04 },
  O: { symbol: 'O', name: 'Oxygen', atomicNumber: 8, atomicMass: 15.999, color: '#c95b52', radius: 0.2, valence: 2, electronegativity: 3.44 },
  F: { symbol: 'F', name: 'Fluorine', atomicNumber: 9, atomicMass: 18.998, color: '#78d478', radius: 0.18, valence: 1, electronegativity: 3.98 },
  Ne: { symbol: 'Ne', name: 'Neon', atomicNumber: 10, atomicMass: 20.18, color: '#7bd1f5', radius: 0.19, valence: 0, electronegativity: null },
  Na: { symbol: 'Na', name: 'Sodium', atomicNumber: 11, atomicMass: 22.99, color: '#9c7df5', radius: 0.3, valence: 1, electronegativity: 0.93 },
  Mg: { symbol: 'Mg', name: 'Magnesium', atomicNumber: 12, atomicMass: 24.305, color: '#70cf70', radius: 0.27, valence: 2, electronegativity: 1.31 },
  Al: { symbol: 'Al', name: 'Aluminum', atomicNumber: 13, atomicMass: 26.982, color: '#a5b0bc', radius: 0.26, valence: 3, electronegativity: 1.61 },
  Si: { symbol: 'Si', name: 'Silicon', atomicNumber: 14, atomicMass: 28.085, color: '#d4b48a', radius: 0.25, valence: 4, electronegativity: 1.9 },
  P: { symbol: 'P', name: 'Phosphorus', atomicNumber: 15, atomicMass: 30.974, color: '#e68c3e', radius: 0.25, valence: 5, electronegativity: 2.19 },
  S: { symbol: 'S', name: 'Sulfur', atomicNumber: 16, atomicMass: 32.06, color: '#c2a24d', radius: 0.26, valence: 2, electronegativity: 2.58 },
  Cl: { symbol: 'Cl', name: 'Chlorine', atomicNumber: 17, atomicMass: 35.45, color: '#4e9e7e', radius: 0.25, valence: 1, electronegativity: 3.16 },
  K: { symbol: 'K', name: 'Potassium', atomicNumber: 19, atomicMass: 39.098, color: '#8f69d9', radius: 0.32, valence: 1, electronegativity: 0.82 },
  Ca: { symbol: 'Ca', name: 'Calcium', atomicNumber: 20, atomicMass: 40.078, color: '#5dbf7a', radius: 0.29, valence: 2, electronegativity: 1.0 },
  Fe: { symbol: 'Fe', name: 'Iron', atomicNumber: 26, atomicMass: 55.845, color: '#c97848', radius: 0.28, valence: 3, electronegativity: 1.83 },
  Cu: { symbol: 'Cu', name: 'Copper', atomicNumber: 29, atomicMass: 63.546, color: '#d1885c', radius: 0.27, valence: 2, electronegativity: 1.9 },
  Zn: { symbol: 'Zn', name: 'Zinc', atomicNumber: 30, atomicMass: 65.38, color: '#8295b3', radius: 0.27, valence: 2, electronegativity: 1.65 },
  Br: { symbol: 'Br', name: 'Bromine', atomicNumber: 35, atomicMass: 79.904, color: '#a84747', radius: 0.28, valence: 1, electronegativity: 2.96 },
  Ag: { symbol: 'Ag', name: 'Silver', atomicNumber: 47, atomicMass: 107.868, color: '#bfc8d1', radius: 0.29, valence: 1, electronegativity: 1.93 },
  I: { symbol: 'I', name: 'Iodine', atomicNumber: 53, atomicMass: 126.904, color: '#8a5ca8', radius: 0.3, valence: 1, electronegativity: 2.66 },
  Au: { symbol: 'Au', name: 'Gold', atomicNumber: 79, atomicMass: 196.967, color: '#d9b54a', radius: 0.29, valence: 3, electronegativity: 2.54 },
}

export const EDITOR_ELEMENTS = ['H', 'C', 'N', 'O', 'S', 'P', 'F', 'Cl', 'Br', 'I', 'B', 'Si', 'Na', 'K', 'Mg', 'Ca', 'Fe']

export function getElementColor(symbol: string): string {
  return ELEMENT_DATA[symbol]?.color ?? '#8095a8'
}

export function getElementRadius(symbol: string): number {
  return ELEMENT_DATA[symbol]?.radius ?? 0.22
}

const SUBSCRIPT_TO_ASCII: Record<string, string> = {
  '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4',
  '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
}

const ASCII_TO_SUBSCRIPT: Record<string, string> = {
  '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄',
  '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
}

export function normalizeFormulaInput(raw: string): string {
  return raw
    .trim()
    .replace(/[₀-₉]/g, (ch) => SUBSCRIPT_TO_ASCII[ch] ?? ch)
    .replace(/[·.\s]/g, '')
}

export function formatFormulaSubscripts(raw: string): string {
  const normalized = normalizeFormulaInput(raw)
  return normalized.replace(/([A-Za-z)])(\d+)/g, (_, prefix: string, digits: string) =>
    `${prefix}${digits.split('').map((d) => ASCII_TO_SUBSCRIPT[d] ?? d).join('')}`,
  ).replace(/(\d+)/g, (digits: string, offset: number, str: string) => {
    // Only turn trailing digits following an element/paren into subscripts
    if (offset > 0 && /[A-Za-z)₀-₉]/.test(str[offset - 1])) {
      return digits.split('').map((d) => ASCII_TO_SUBSCRIPT[d] ?? d).join('')
    }
    return digits
  })
}

export interface ElementBreakdownItem {
  symbol: string
  name: string
  count: number
  mass: number
  percent: number
  color: string
}

export interface ParsedFormula {
  valid: boolean
  raw: string
  formatted: string
  counts: Record<string, number>
  elements: string[]
  totalAtoms: number
  molarMass: number
  breakdown: ElementBreakdownItem[]
  estimatedPolarity: 'Ionic' | 'Polar covalent' | 'Nonpolar covalent' | 'Unknown'
  maxEnDiff: number
  error?: string
}

export function parseFormula(raw: string): ParsedFormula {
  const cleaned = normalizeFormulaInput(raw)
  const empty: ParsedFormula = {
    valid: false,
    raw,
    formatted: '',
    counts: {},
    elements: [],
    totalAtoms: 0,
    molarMass: 0,
    breakdown: [],
    estimatedPolarity: 'Unknown',
    maxEnDiff: 0,
  }

  if (!cleaned) {
    return { ...empty, error: 'Enter a chemical formula (e.g. H2O, C6H12O6, Ca(OH)2).' }
  }

  const stack: Array<Record<string, number>> = [{}]
  let i = 0

  while (i < cleaned.length) {
    const ch = cleaned[i]
    if (ch === '(' || ch === '[') {
      stack.push({})
      i += 1
    } else if (ch === ')' || ch === ']') {
      if (stack.length === 1) {
        return { ...empty, error: 'Unmatched closing parenthesis.' }
      }
      i += 1
      let numStr = ''
      while (i < cleaned.length && /\d/.test(cleaned[i])) {
        numStr += cleaned[i]
        i += 1
      }
      const mult = numStr ? parseInt(numStr, 10) : 1
      const top = stack.pop()!
      const parent = stack[stack.length - 1]
      for (const [el, cnt] of Object.entries(top)) {
        parent[el] = (parent[el] ?? 0) + cnt * mult
      }
    } else if (/[A-Z]/.test(ch)) {
      let symbol = ch
      i += 1
      while (i < cleaned.length && /[a-z]/.test(cleaned[i])) {
        symbol += cleaned[i]
        i += 1
      }
      if (!ELEMENT_DATA[symbol]) {
        return { ...empty, error: `Unknown or unsupported element symbol "${symbol}".` }
      }
      let numStr = ''
      while (i < cleaned.length && /\d/.test(cleaned[i])) {
        numStr += cleaned[i]
        i += 1
      }
      const count = numStr ? parseInt(numStr, 10) : 1
      if (count <= 0) {
        return { ...empty, error: `Invalid atom count for "${symbol}".` }
      }
      const current = stack[stack.length - 1]
      current[symbol] = (current[symbol] ?? 0) + count
    } else {
      return { ...empty, error: `Unexpected character "${ch}" in formula.` }
    }
  }

  if (stack.length !== 1) {
    return { ...empty, error: 'Unclosed parenthesis in formula.' }
  }

  const counts = stack[0]
  const elements = Object.keys(counts)
  if (!elements.length) {
    return { ...empty, error: 'No valid elements found.' }
  }

  const totalAtoms = Object.values(counts).reduce((a, b) => a + b, 0)
  const molarMass = elements.reduce(
    (sum, el) => sum + ELEMENT_DATA[el].atomicMass * counts[el],
    0,
  )

  const breakdown: ElementBreakdownItem[] = elements
    .map((symbol) => {
      const info = ELEMENT_DATA[symbol]
      const mass = info.atomicMass * counts[symbol]
      return {
        symbol,
        name: info.name,
        count: counts[symbol],
        mass,
        percent: molarMass > 0 ? (mass / molarMass) * 100 : 0,
        color: info.color,
      }
    })
    .sort((a, b) => b.percent - a.percent)

  const ens = elements
    .map((el) => ELEMENT_DATA[el].electronegativity)
    .filter((v): v is number => v !== null)
  let maxEnDiff = 0
  if (ens.length >= 2) {
    maxEnDiff = Math.max(...ens) - Math.min(...ens)
  }

  let estimatedPolarity: ParsedFormula['estimatedPolarity'] = 'Unknown'
  if (elements.length === 1) {
    estimatedPolarity = 'Nonpolar covalent'
  } else if (ens.length >= 2) {
    if (maxEnDiff >= 1.7) estimatedPolarity = 'Ionic'
    else if (maxEnDiff >= 0.4) estimatedPolarity = 'Polar covalent'
    else estimatedPolarity = 'Nonpolar covalent'
  }

  return {
    valid: true,
    raw: cleaned,
    formatted: formatFormulaSubscripts(cleaned),
    counts,
    elements,
    totalAtoms,
    molarMass,
    breakdown,
    estimatedPolarity,
    maxEnDiff,
  }
}

export function generateAutoStructure(formulaInput: string): MoleculeStructure {
  const parsed = parseFormula(formulaInput)
  if (!parsed.valid) {
    return {
      atoms: [{ element: 'C', position: [0, 0, 0] }],
      bonds: [],
      anchor: 0,
    }
  }

  // Expand atoms list, placing highest-valence / least-frequent non-H atom first as central atom
  const expanded: string[] = []
  for (const [symbol, count] of Object.entries(parsed.counts)) {
    for (let i = 0; i < count; i += 1) expanded.push(symbol)
  }

  // Cap auto-generated atoms at 42 for smooth WebGL performance
  const symbols = expanded.slice(0, 42)
  symbols.sort((a, b) => {
    if (a === 'H' && b !== 'H') return 1
    if (b === 'H' && a !== 'H') return -1
    const valDiff = (ELEMENT_DATA[b]?.valence ?? 1) - (ELEMENT_DATA[a]?.valence ?? 1)
    if (valDiff !== 0) return valDiff
    return (parsed.counts[a] ?? 0) - (parsed.counts[b] ?? 0)
  })

  if (symbols.length === 1) {
    return { atoms: [{ element: symbols[0], position: [0, 0, 0] }], bonds: [], anchor: 0 }
  }

  if (symbols.length === 2) {
    const order: MoleculeBond['order'] =
      symbols[0] === 'N' && symbols[1] === 'N' ? 3
        : symbols[0] === 'O' && symbols[1] === 'O' ? 2
          : 1
    return {
      atoms: [
        { element: symbols[0], position: [-0.55, 0, 0] },
        { element: symbols[1], position: [0.55, 0, 0] },
      ],
      bonds: [{ from: 0, to: 1, order }],
      anchor: 0,
    }
  }

  if (symbols.length === 3) {
    const isBent = symbols[0] === 'O' || symbols[0] === 'S' || (symbols[0] === 'N' && symbols[1] === 'O')
    return {
      atoms: [
        { element: symbols[0], position: [0, isBent ? -0.15 : 0, 0] },
        { element: symbols[1], position: [-0.82, isBent ? 0.48 : 0, 0] },
        { element: symbols[2], position: [0.82, isBent ? 0.48 : 0, 0] },
      ],
      bonds: [
        { from: 0, to: 1, order: isBent ? 1 : 2 },
        { from: 0, to: 2, order: isBent ? 1 : 2 },
      ],
      anchor: 0,
    }
  }

  if (symbols.length === 4) {
    const radius = 0.88
    return {
      atoms: [
        { element: symbols[0], position: [0, 0, 0] },
        { element: symbols[1], position: [0, radius, 0] },
        { element: symbols[2], position: [-radius * 0.866, -radius * 0.5, 0.2] },
        { element: symbols[3], position: [radius * 0.866, -radius * 0.5, 0.2] },
      ],
      bonds: [
        { from: 0, to: 1, order: 1 },
        { from: 0, to: 2, order: 1 },
        { from: 0, to: 3, order: 1 },
      ],
      anchor: 0,
    }
  }

  if (symbols.length === 5) {
    const d = 0.72
    return {
      atoms: [
        { element: symbols[0], position: [0, 0, 0] },
        { element: symbols[1], position: [d, d, d] },
        { element: symbols[2], position: [-d, -d, d] },
        { element: symbols[3], position: [-d, d, -d] },
        { element: symbols[4], position: [d, -d, -d] },
      ],
      bonds: [
        { from: 0, to: 1, order: 1 },
        { from: 0, to: 2, order: 1 },
        { from: 0, to: 3, order: 1 },
        { from: 0, to: 4, order: 1 },
      ],
      anchor: 0,
    }
  }

  // General multi-atom layout: heavy atoms form a central cluster/chain, H atoms attach radially
  const heavyIndices: number[] = []
  const hydroIndices: number[] = []
  symbols.forEach((s, idx) => (s === 'H' ? hydroIndices.push(idx) : heavyIndices.push(idx)))

  const atoms = symbols.map((element) => ({ element, position: [0, 0, 0] as [number, number, number] }))
  const bonds: MoleculeBond[] = []

  if (heavyIndices.length === 1) {
    const center = heavyIndices[0]
    atoms[center].position = [0, 0, 0]
    hydroIndices.forEach((hIdx, k) => {
      const phi = Math.acos(1 - (2 * (k + 0.5)) / hydroIndices.length)
      const theta = Math.PI * (1 + Math.sqrt(5)) * k
      const r = 1.05
      atoms[hIdx].position = [
        Number((r * Math.sin(phi) * Math.cos(theta)).toFixed(2)),
        Number((r * Math.cos(phi)).toFixed(2)),
        Number((r * Math.sin(phi) * Math.sin(theta)).toFixed(2)),
      ]
      bonds.push({ from: center, to: hIdx, order: 1 })
    })
  } else {
    const ringRadius = Math.max(0.65, heavyIndices.length * 0.22)
    heavyIndices.forEach((idx, k) => {
      const angle = (k / heavyIndices.length) * Math.PI * 2 - Math.PI / 2
      const z = (k % 2 === 0 ? 1 : -1) * 0.16
      atoms[idx].position = [
        Number((Math.cos(angle) * ringRadius).toFixed(2)),
        Number((Math.sin(angle) * ringRadius).toFixed(2)),
        Number(z.toFixed(2)),
      ]
      if (k > 0) {
        bonds.push({ from: heavyIndices[k - 1], to: idx, order: 1 })
      }
    })
    if (heavyIndices.length >= 5) {
      bonds.push({ from: heavyIndices[heavyIndices.length - 1], to: heavyIndices[0], order: 1 })
    }

    hydroIndices.forEach((hIdx, k) => {
      const parentIdx = heavyIndices[k % heavyIndices.length]
      const parentPos = atoms[parentIdx].position
      const angle = Math.atan2(parentPos[1], parentPos[0]) + ((Math.floor(k / heavyIndices.length) % 2 === 0 ? 0.35 : -0.35))
      const zOffset = (Math.floor(k / heavyIndices.length) % 2 === 0 ? 0.45 : -0.45)
      atoms[hIdx].position = [
        Number((parentPos[0] + Math.cos(angle) * 0.72).toFixed(2)),
        Number((parentPos[1] + Math.sin(angle) * 0.72).toFixed(2)),
        Number((parentPos[2] + zOffset).toFixed(2)),
      ]
      bonds.push({ from: parentIdx, to: hIdx, order: 1 })
    })
  }

  return { atoms, bonds, anchor: heavyIndices[0] ?? 0 }
}

export function slugifyCompoundId(name: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return `custom-${base || 'compound'}-${Date.now().toString(36)}`
}
