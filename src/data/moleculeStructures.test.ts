import { describe, expect, it } from 'vitest'
import { molecules } from './molecules'
import { moleculeStructures } from './moleculeStructures'

const subscriptDigits: Record<string, string> = {
  '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4',
  '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
}

function formulaComposition(formula: string) {
  const composition = new Map<string, number>()
  const normalized = formula.replace(/[₀-₉]/g, (digit) => subscriptDigits[digit])
  for (const [, element, count] of normalized.matchAll(/([A-Z][a-z]?)(\d*)/g)) {
    composition.set(element, (composition.get(element) ?? 0) + Number(count || 1))
  }
  return composition
}

describe('molecule structures', () => {
  it('matches every catalog formula and connects every atom to its structure', () => {
    for (const molecule of molecules) {
      const structure = moleculeStructures[molecule.id]
      expect(structure.atoms).toHaveLength(molecule.atoms)
      expect(new Map(
        [...new Set(structure.atoms.map((atom) => atom.element))]
          .map((element) => [element, structure.atoms.filter((atom) => atom.element === element).length]),
      )).toEqual(formulaComposition(molecule.formula))
      expect(structure.bonds.length).toBeGreaterThan(0)

      const reached = new Set([structure.anchor])
      for (let index = 0; index < structure.atoms.length; index += 1) {
        for (const bond of structure.bonds) {
          expect(bond.from).toBeGreaterThanOrEqual(0)
          expect(bond.to).toBeGreaterThanOrEqual(0)
          expect(bond.from).toBeLessThan(structure.atoms.length)
          expect(bond.to).toBeLessThan(structure.atoms.length)
          if (reached.has(bond.from)) reached.add(bond.to)
          if (reached.has(bond.to)) reached.add(bond.from)
        }
      }
      expect(reached.size).toBe(structure.atoms.length)
    }
  })
})
