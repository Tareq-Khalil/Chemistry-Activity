import { describe, expect, it } from 'vitest'
import { experiments } from './experiments'

describe('experiment catalog', () => {
  it('includes at least twelve molecular builds and retains the binary activity', () => {
    expect(experiments.filter((experiment) => experiment.moleculeId)).toHaveLength(12)
    expect(experiments.some((experiment) => experiment.id === 'binary')).toBe(true)
    expect(experiments.map((experiment) => experiment.id)).toEqual(expect.arrayContaining([
      'water', 'carbon-dioxide', 'methane', 'oxygen', 'nitrogen', 'ammonia',
      'hydrogen-chloride', 'hydrogen-peroxide', 'ozone', 'carbon-monoxide',
      'sulfur-dioxide', 'sulfur-trioxide',
    ]))
  })

  it('provides an accurate binary result label', () => {
    const binary = experiments.find((experiment) => experiment.id === 'binary')
    expect(binary?.formula).toBe('101')
  })
})
