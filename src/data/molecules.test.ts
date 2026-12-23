import { describe, expect, it } from 'vitest'
import { molecules } from './molecules'

describe('molecule collection',()=>{
  it('contains at least 26 scientifically named entries',()=>{
    expect(molecules.length).toBeGreaterThanOrEqual(26)
  })
  it('contains the original interactive molecules',()=>{
    expect(molecules.map((m)=>m.id)).toEqual(expect.arrayContaining(['water','carbon-dioxide','methane']))
  })
  it('provides formulas and geometry for every entry',()=>{
    for(const molecule of molecules){
      expect(molecule.formula.length).toBeGreaterThan(0)
      expect(molecule.geometry.length).toBeGreaterThan(0)
      expect(molecule.atoms).toBeGreaterThan(1)
    }
  })
})
