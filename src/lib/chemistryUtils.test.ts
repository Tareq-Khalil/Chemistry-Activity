import { describe, expect, it } from 'vitest'
import { formatFormulaSubscripts, generateAutoStructure, parseFormula } from './chemistryUtils'

describe('chemistryUtils', () => {
  it('parses simple and subscripted formulas with accurate molar mass', () => {
    const water = parseFormula('H2O')
    expect(water.valid).toBe(true)
    expect(water.totalAtoms).toBe(3)
    expect(water.molarMass).toBeCloseTo(18.015, 2)
    expect(water.formatted).toBe('H₂O')

    const waterSub = parseFormula('H₂O')
    expect(waterSub.valid).toBe(true)
    expect(waterSub.counts).toEqual({ H: 2, O: 1 })
  })

  it('parses formulas with parentheses', () => {
    const caoh2 = parseFormula('Ca(OH)2')
    expect(caoh2.valid).toBe(true)
    expect(caoh2.counts).toEqual({ Ca: 1, O: 2, H: 2 })
    expect(caoh2.totalAtoms).toBe(5)
    expect(caoh2.estimatedPolarity).toBe('Ionic')
  })

  it('rejects invalid formulas cleanly', () => {
    expect(parseFormula('').valid).toBe(false)
    expect(parseFormula('Ca(OH2').valid).toBe(false)
    expect(parseFormula('Zz2').valid).toBe(false)
  })

  it('formats subscripts properly', () => {
    expect(formatFormulaSubscripts('C6H12O6')).toBe('C₆H₁₂O₆')
    expect(formatFormulaSubscripts('Ca(OH)2')).toBe('Ca(OH)₂')
  })

  it('generates valid 3D structures for custom formulas', () => {
    const structure = generateAutoStructure('CH4')
    expect(structure.atoms).toHaveLength(5)
    expect(structure.bonds).toHaveLength(4)
    for (const bond of structure.bonds) {
      expect(bond.from).toBeGreaterThanOrEqual(0)
      expect(bond.to).toBeLessThan(structure.atoms.length)
    }
  })
})
