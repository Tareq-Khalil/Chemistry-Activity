function allowedOrigins() {
  return (Deno.env.get('ALLOWED_ORIGINS') ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
}

export function isOriginAllowed(request: Request) {
  const origin = request.headers.get('origin')
  const allowlist = allowedOrigins()
  return !origin || allowlist.length === 0 || allowlist.includes(origin)
}

function corsHeaders(request: Request) {
  const origin = request.headers.get('origin')
  const allowlist = allowedOrigins()
  const permitted = !origin || allowlist.length === 0 || allowlist.includes(origin)
  return {
    'Access-Control-Allow-Origin': permitted ? (allowlist.length ? origin ?? allowlist[0] : '*') : 'null',
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin',
  }
}

export function jsonResponse(request: Request, body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders(request), 'Content-Type': 'application/json' },
  })
}

export function preflightResponse(request: Request) {
  return new Response(null, { status: 204, headers: corsHeaders(request) })
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export async function readJson(request: Request, maxBytes: number): Promise<unknown | null> {
  const contentLengthHeader = request.headers.get('content-length')
  const contentLength = contentLengthHeader === null ? 0 : Number(contentLengthHeader)
  if (!Number.isFinite(contentLength)) return null
  if (contentLength > maxBytes) return null
  if (!request.body) return null
  const reader = request.body.getReader()
  const decoder = new TextDecoder()
  let size = 0
  let text = ''
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > maxBytes) {
        await reader.cancel()
        return null
      }
      text += decoder.decode(value, { stream: true })
    }
    text += decoder.decode()
    return JSON.parse(text) as unknown
  } catch {
    return null
  } finally {
    reader.releaseLock()
  }
}

export async function clientFingerprint(request: Request) {
  const address = request.headers.get('cf-connecting-ip')
    ?? request.headers.get('x-real-ip')
    ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  if (!address) return null
  const secret = Deno.env.get('RATE_LIMIT_SALT') ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!secret) return null
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const digest = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(address))
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}
