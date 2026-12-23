import { describe, expect, it } from 'vitest'
import { resolveFunctionEndpoint } from './supabaseFunctions'

describe('Supabase function endpoints', () => {
  it('uses an explicitly configured endpoint when present', () => {
    expect(resolveFunctionEndpoint('atoma-ai', ' https://api.example/ai ', 'https://project.supabase.co'))
      .toBe('https://api.example/ai')
  })

  it('derives the deployed Edge Function URL from the project URL', () => {
    expect(resolveFunctionEndpoint('atoma-contact', undefined, 'https://project.supabase.co/'))
      .toBe('https://project.supabase.co/functions/v1/atoma-contact')
  })

  it('returns an empty endpoint when neither setting exists', () => {
    expect(resolveFunctionEndpoint('atoma-ai', undefined, undefined)).toBe('')
  })
})
