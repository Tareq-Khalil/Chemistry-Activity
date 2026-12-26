/**
 * Hybrid authentication layer for Hanno X.
 *
 * Currently powered by a local browser-persisted adapter so accounts work
 * immediately without backend configuration. When VITE_SUPABASE_URL and
 * VITE_SUPABASE_ANON_KEY are configured in the future, a SupabaseAuthAdapter
 * implementing the same `AuthAdapter` interface can be plugged in here.
 */

export type StudyRole = 'student' | 'researcher' | 'educator' | 'enthusiast'

export interface UserAccount {
  id: string
  name: string
  email: string
  role: StudyRole
  institution?: string
  bio?: string
  favoriteElement?: string
  createdAt: string
  provider: 'local' | 'supabase'
}

interface StoredLocalAccount extends UserAccount {
  passwordHash: string
}

export interface SignUpPayload {
  name: string
  email: string
  password: string
  role: StudyRole
  institution?: string
}

export interface SignInPayload {
  email: string
  password: string
}

export interface AuthResult<T = UserAccount> {
  ok: boolean
  data?: T
  error?: string
}

export interface AuthAdapter {
  mode: 'local' | 'supabase'
  listAccounts(): UserAccount[]
  signUp(payload: SignUpPayload): Promise<AuthResult>
  signIn(payload: SignInPayload): Promise<AuthResult>
  updateProfile(id: string, patch: Partial<Pick<UserAccount, 'name' | 'role' | 'institution' | 'bio' | 'favoriteElement'>>): Promise<AuthResult>
}

const ACCOUNTS_KEY = 'hanno-x-accounts'

function sanitizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

async function hashPassword(password: string): Promise<string> {
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const encoded = new TextEncoder().encode(`hanno-x::${password}`)
      const buffer = await crypto.subtle.digest('SHA-256', encoded)
      return Array.from(new Uint8Array(buffer))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('')
    }
  } catch {
    // Fallback below if Web Crypto is unavailable
  }
  let hash = 5381
  const text = `hanno-x::${password}`
  for (let i = 0; i < text.length; i += 1) {
    hash = ((hash << 5) + hash) ^ text.charCodeAt(i)
  }
  return `fallback-${(hash >>> 0).toString(16)}`
}

function readStored(): StoredLocalAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as StoredLocalAccount[]) : []
  } catch {
    return []
  }
}

function writeStored(accounts: StoredLocalAccount[]) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts))
}

function toPublic(account: StoredLocalAccount): UserAccount {
  const { passwordHash: _omit, ...pub } = account
  void _omit
  return pub
}

export const localAuthAdapter: AuthAdapter = {
  mode: 'local',

  listAccounts(): UserAccount[] {
    return readStored().map(toPublic)
  },

  async signUp(payload: SignUpPayload): Promise<AuthResult> {
    const name = payload.name.trim()
    const email = sanitizeEmail(payload.email)
    const password = payload.password

    if (name.length < 2) return { ok: false, error: 'Please enter your name (at least 2 characters).' }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: 'Please enter a valid email address.' }
    if (password.length < 6) return { ok: false, error: 'Password must be at least 6 characters.' }

    const accounts = readStored()
    if (accounts.some((a) => sanitizeEmail(a.email) === email)) {
      return { ok: false, error: 'An account with this email already exists.' }
    }

    const passwordHash = await hashPassword(password)
    const account: StoredLocalAccount = {
      id: `local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      name,
      email,
      role: payload.role,
      institution: payload.institution?.trim() || undefined,
      favoriteElement: 'C',
      createdAt: new Date().toISOString(),
      provider: 'local',
      passwordHash,
    }
    writeStored([account, ...accounts])
    return { ok: true, data: toPublic(account) }
  },

  async signIn(payload: SignInPayload): Promise<AuthResult> {
    const email = sanitizeEmail(payload.email)
    const accounts = readStored()
    const match = accounts.find((a) => sanitizeEmail(a.email) === email)
    if (!match) return { ok: false, error: 'No account found with that email.' }

    const passwordHash = await hashPassword(payload.password)
    if (match.passwordHash !== passwordHash) {
      return { ok: false, error: 'Incorrect password.' }
    }
    return { ok: true, data: toPublic(match) }
  },

  async updateProfile(id, patch): Promise<AuthResult> {
    const accounts = readStored()
    const idx = accounts.findIndex((a) => a.id === id)
    if (idx === -1) return { ok: false, error: 'Account not found.' }
    const updated: StoredLocalAccount = {
      ...accounts[idx],
      ...patch,
      name: patch.name?.trim() || accounts[idx].name,
      institution: patch.institution !== undefined ? patch.institution.trim() || undefined : accounts[idx].institution,
      bio: patch.bio !== undefined ? patch.bio.trim() || undefined : accounts[idx].bio,
    }
    accounts[idx] = updated
    writeStored(accounts)
    return { ok: true, data: toPublic(updated) }
  },
}

export function isSupabaseConfigured(): boolean {
  return Boolean(import.meta.env.VITE_SUPABASE_URL?.trim() && import.meta.env.VITE_SUPABASE_ANON_KEY?.trim())
}

export const activeAuthAdapter: AuthAdapter = localAuthAdapter
