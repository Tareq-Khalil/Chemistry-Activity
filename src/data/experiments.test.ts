import { describe, expect, it } from 'vitest'
import { experiments } from './experiments'

describe('experiment catalog', () => {
  it('preserves all four original challenge types', () => {
    expect(experiments.map((experiment) => experiment.id)).toEqual([
      'water',
      'carbon-dioxide',
      'methane',
      'binary',
    ])
  })

  it('provides an accurate binary result label', () => {
    const binary = experiments.find((experiment) => experiment.id === 'binary')
    expect(binary?.formula).toBe('101')
  })
})
