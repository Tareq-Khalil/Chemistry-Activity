export type AtomaFunction = 'atoma-ai' | 'atoma-contact'

export function resolveFunctionEndpoint(
  name: AtomaFunction,
  explicitEndpoint: string | undefined,
  supabaseUrl: string | undefined,
) {
  const explicit = explicitEndpoint?.trim()
  if (explicit) return explicit
  const base = supabaseUrl?.trim().replace(/\/+$/, '')
  return base ? `${base}/functions/v1/${name}` : ''
}

export function supabaseFunctionHeaders() {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  const apiKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()
  if (apiKey) headers.apikey = apiKey
  return headers
}

export async function readFunctionError(response: Response) {
  try {
    const body: unknown = await response.json()
    if (typeof body === 'object' && body !== null && 'error' in body &&
        typeof body.error === 'string') {
      return body.error
    }
  } catch {
    return `The server returned an invalid response (${response.status}).`
  }
  return `The server request failed (${response.status}).`
}
