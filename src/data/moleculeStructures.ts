import type { MoleculeData } from './molecules'

export type Vector3 = readonly [number, number, number]
export type AtomSymbol = 'H' | 'C' | 'N' | 'O' | 'S' | 'Cl'

export interface MoleculeAtom {
  element: string
  position: Vector3
}

export interface MoleculeBond {
  from: number
  to: number
  order: 1 | 1.5 | 2 | 3
}

export interface MoleculeStructure {
  atoms: MoleculeAtom[]
  bonds: MoleculeBond[]
  anchor: number
}

type Bond = readonly [number, number, MoleculeBond['order']]

function structure(elements: string, positions: Vector3[], bonds: Bond[], anchor = 0): MoleculeStructure {
  const symbols = Array.from(elements.matchAll(/Cl|[A-Z]/g), ([element]) => element)
  if (symbols.some((element) => !isAtomSymbol(element))) throw new Error(`Unsupported atom in structure: ${elements}`)
  const atoms = symbols.map((element, index) => ({ element, position: positions[index] }))
  if (atoms.length !== positions.length) throw new Error(`Structure atom count does not match: ${elements}`)
  return { atoms, bonds: bonds.map(([from, to, order]) => ({ from, to, order })), anchor }
}

function isAtomSymbol(element: string): element is AtomSymbol {
  return element === 'H' || element === 'C' || element === 'N' ||
    element === 'O' || element === 'S' || element === 'Cl'
}

function ring(count: number, radius: number, z = 0): Vector3[] {
  return Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2 - Math.PI / 2
    return [Math.cos(angle) * radius, Math.sin(angle) * radius, z]
  })
}

const benzeneCarbons = ring(6, 0.85)
const benzeneHydrogens = ring(6, 1.45)
const glucoseRing = ring(6, 0.8)
const glucoseHydroxyls = glucoseRing.slice(0, 5).map(([x, y, z]) => [x * 1.75, y * 1.75, z] as Vector3)
const glucoseHydrogenPositions = glucoseRing.slice(0, 5).map(([x, y, z]) => [x * 1.3, y * 1.3, z + 0.2] as Vector3)

export const moleculeStructures: Record<MoleculeData['id'], MoleculeStructure> = {
  water: structure('OHH', [[0, 0, 0], [-0.78, 0.5, 0], [0.78, 0.5, 0]], [[0, 1, 1], [0, 2, 1]]),
  'carbon-dioxide': structure('COO', [[0, 0, 0], [-1.05, 0, 0], [1.05, 0, 0]], [[0, 1, 2], [0, 2, 2]]),
  methane: structure('CHHHH', [[0, 0, 0], [0.8, 0.8, 0.8], [-0.8, -0.8, 0.8], [-0.8, 0.8, -0.8], [0.8, -0.8, -0.8]], [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]]),
  oxygen: structure('OO', [[-0.55, 0, 0], [0.55, 0, 0]], [[0, 1, 2]]),
  nitrogen: structure('NN', [[-0.55, 0, 0], [0.55, 0, 0]], [[0, 1, 3]]),
  ammonia: structure('NHHH', [[0, 0, 0], [-0.78, 0.45, 0.3], [0.78, 0.45, 0.3], [0, -0.85, -0.35]], [[0, 1, 1], [0, 2, 1], [0, 3, 1]]),
  'hydrogen-chloride': structure('HCl', [[-0.55, 0, 0], [0.55, 0, 0]], [[0, 1, 1]]),
  'hydrogen-peroxide': structure('OOHH', [[-0.48, 0, 0], [0.48, 0, 0.2], [-0.9, 0.55, 0], [0.9, -0.55, 0.2]], [[0, 1, 1], [0, 2, 1], [1, 3, 1]]),
  ozone: structure('OOO', [[-0.72, 0, 0], [0, 0.45, 0], [0.72, 0, 0]], [[0, 1, 1.5], [1, 2, 1.5]], 1),
  'carbon-monoxide': structure('CO', [[-0.55, 0, 0], [0.55, 0, 0]], [[0, 1, 3]]),
  'sulfur-dioxide': structure('SOO', [[0, 0, 0], [-0.75, 0.45, 0], [0.75, 0.45, 0]], [[0, 1, 1.5], [0, 2, 1.5]]),
  'sulfur-trioxide': structure('SOOO', [[0, 0, 0], [0, 0.9, 0], [-0.78, -0.45, 0], [0.78, -0.45, 0]], [[0, 1, 1.5], [0, 2, 1.5], [0, 3, 1.5]]),
  'nitric-oxide': structure('NO', [[-0.55, 0, 0], [0.55, 0, 0]], [[0, 1, 2]]),
  'nitrogen-dioxide': structure('NOO', [[0, 0, 0], [-0.78, 0.4, 0], [0.78, 0.4, 0]], [[0, 1, 1.5], [0, 2, 1.5]]),
  'nitrous-oxide': structure('NNO', [[-0.8, 0, 0], [0, 0, 0], [0.8, 0, 0]], [[0, 1, 2], [1, 2, 1]]),
  ethane: structure('CCHHHHHH', [[-0.62, 0, 0], [0.62, 0, 0], [-1.02, 0.7, 0.45], [-1.02, -0.7, 0.45], [-1.02, 0, -0.8], [1.02, 0.7, -0.45], [1.02, -0.7, -0.45], [1.02, 0, 0.8]], [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1], [1, 5, 1], [1, 6, 1], [1, 7, 1]]),
  ethene: structure('CCHHHH', [[-0.58, 0, 0], [0.58, 0, 0], [-1.1, 0.7, 0], [-1.1, -0.7, 0], [1.1, 0.7, 0], [1.1, -0.7, 0]], [[0, 1, 2], [0, 2, 1], [0, 3, 1], [1, 4, 1], [1, 5, 1]]),
  ethyne: structure('CCHH', [[-0.48, 0, 0], [0.48, 0, 0], [-1.25, 0, 0], [1.25, 0, 0]], [[0, 1, 3], [0, 2, 1], [1, 3, 1]]),
  benzene: structure('CCCCCC' + 'HHHHHH', [...benzeneCarbons, ...benzeneHydrogens], [
    [0, 1, 1.5], [1, 2, 1.5], [2, 3, 1.5], [3, 4, 1.5], [4, 5, 1.5], [5, 0, 1.5],
    [0, 6, 1], [1, 7, 1], [2, 8, 1], [3, 9, 1], [4, 10, 1], [5, 11, 1],
  ]),
  methanol: structure('COHHHH', [[0, 0, 0], [0.76, 0.2, 0], [-0.35, 0.82, 0.48], [-0.35, 0.82, -0.48], [-0.45, -0.82, 0], [1.2, 0.72, 0]], [[0, 1, 1], [1, 5, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]]),
  ethanol: structure('CCOHHHHHH', [[-0.88, 0, 0], [0.22, 0, 0], [0.88, 0.56, 0], [-1.2, 0.72, 0.45], [-1.2, -0.72, 0.45], [-1.2, 0, -0.8], [0.2, -0.86, 0.55], [0.2, -0.86, -0.55], [1.32, 0.95, 0]], [[0, 1, 1], [1, 2, 1], [2, 8, 1], [0, 3, 1], [0, 4, 1], [0, 5, 1], [1, 6, 1], [1, 7, 1]]),
  formaldehyde: structure('COHH', [[0, 0, 0], [0.75, 0.45, 0], [-0.65, -0.38, 0.5], [-0.65, -0.38, -0.5]], [[0, 1, 2], [0, 2, 1], [0, 3, 1]]),
  acetone: structure('COCCHHHHHH', [[0, 0.28, 0], [0, 1.12, 0], [-0.78, -0.2, 0], [0.78, -0.2, 0], [-1.18, -0.68, 0.45], [-1.18, -0.68, -0.45], [-0.78, -0.9, 0], [1.18, -0.68, 0.45], [1.18, -0.68, -0.45], [0.78, -0.9, 0]], [[0, 1, 2], [0, 2, 1], [0, 3, 1], [2, 4, 1], [2, 5, 1], [2, 6, 1], [3, 7, 1], [3, 8, 1], [3, 9, 1]]),
  'acetic-acid': structure('CCOOHHHH', [[-0.88, 0, 0], [0.18, 0, 0], [0.72, 0.78, 0], [0.72, -0.58, 0], [1.35, -0.84, 0], [-1.28, 0.72, 0.45], [-1.28, -0.72, 0.45], [-1.28, 0, -0.8]], [[0, 1, 1], [1, 2, 2], [1, 3, 1], [3, 4, 1], [0, 5, 1], [0, 6, 1], [0, 7, 1]]),
  glucose: structure(
    'CCCCCCOOOOOOHHHHHHHHHHHH',
    [
      ...glucoseRing.slice(0, 5),
      [glucoseRing[4][0] + 0.72, glucoseRing[4][1] - 0.55, 0],
      glucoseRing[5],
      ...glucoseHydroxyls,
      [glucoseHydroxyls[0][0] + 0.2, glucoseHydroxyls[0][1] + 0.25, 0],
      [glucoseHydroxyls[1][0] + 0.2, glucoseHydroxyls[1][1] + 0.25, 0],
      [glucoseHydroxyls[2][0] + 0.2, glucoseHydroxyls[2][1] + 0.25, 0],
      [glucoseHydroxyls[3][0] + 0.2, glucoseHydroxyls[3][1] + 0.25, 0],
      [glucoseHydroxyls[4][0] + 0.2, glucoseHydroxyls[4][1] + 0.25, 0],
      ...glucoseHydrogenPositions,
      [glucoseRing[4][0] + 1.35, glucoseRing[4][1] - 0.78, 0.5],
      [glucoseRing[4][0] + 1.35, glucoseRing[4][1] - 0.78, -0.5],
    ],
    [
      [0, 1, 1], [1, 2, 1], [2, 3, 1], [3, 4, 1], [4, 6, 1], [6, 0, 1], [4, 5, 1],
      [0, 7, 1], [1, 8, 1], [2, 9, 1], [3, 10, 1], [5, 11, 1],
      [7, 12, 1], [8, 13, 1], [9, 14, 1], [10, 15, 1], [11, 16, 1],
      [0, 17, 1], [1, 18, 1], [2, 19, 1], [3, 20, 1], [4, 21, 1],
      [5, 22, 1], [5, 23, 1],
    ],
  ),
  'hydrogen-cyanide': structure('HCN', [[-1.1, 0, 0], [0, 0, 0], [1.1, 0, 0]], [[0, 1, 1], [1, 2, 3]]),
}

export function moleculeStructure(id: MoleculeData['id']): MoleculeStructure {
  return moleculeStructures[id]
}
