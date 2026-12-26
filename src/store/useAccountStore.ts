import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { MoleculeData } from '../data/molecules'
import type { MoleculeStructure } from '../data/moleculeStructures'
import type { UserAccount } from '../lib/auth'

export interface CustomMolecule extends MoleculeData {
  isCustom: true
  createdAt: string
  structure: MoleculeStructure
  molarMass?: string
  hybridization?: string
  bondAngle?: string
  polarity?: string
  boilingPoint?: string
  stateAtSTP?: string
}

export interface AccountDataBucket {
  customMolecules: CustomMolecule[]
  bookmarks: string[]
  notes: Record<string, string>
}

const emptyBucket = (): AccountDataBucket => ({
  customMolecules: [],
  bookmarks: [],
  notes: {},
})

interface AccountStoreState {
  currentUser: UserAccount | null
  buckets: Record<string, AccountDataBucket>
  setCurrentUser: (user: UserAccount | null, migrateGuestData?: boolean) => void
  signOut: () => void
  getActiveBucket: () => AccountDataBucket
  addCustomMolecule: (molecule: CustomMolecule) => void
  updateCustomMolecule: (id: string, molecule: CustomMolecule) => void
  deleteCustomMolecule: (id: string) => void
  toggleBookmark: (moleculeId: string) => void
  setNote: (moleculeId: string, note: string) => void
  exportActiveData: () => string
  importActiveData: (json: string) => { ok: boolean; error?: string; importedCount?: number }
}

export const useAccountStore = create<AccountStoreState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      buckets: { guest: emptyBucket() },

      setCurrentUser: (user, migrateGuestData = false) =>
        set((state) => {
          if (!user) return { currentUser: null }
          const existing = state.buckets[user.id] ?? emptyBucket()
          if (migrateGuestData && state.buckets.guest) {
            const guest = state.buckets.guest
            const mergedCustom = [
              ...existing.customMolecules,
              ...guest.customMolecules.filter(
                (gm) => !existing.customMolecules.some((em) => em.id === gm.id),
              ),
            ]
            const mergedBookmarks = Array.from(new Set([...existing.bookmarks, ...guest.bookmarks]))
            const mergedNotes = { ...guest.notes, ...existing.notes }
            return {
              currentUser: user,
              buckets: {
                ...state.buckets,
                [user.id]: {
                  customMolecules: mergedCustom,
                  bookmarks: mergedBookmarks,
                  notes: mergedNotes,
                },
                guest: emptyBucket(),
              },
            }
          }
          return {
            currentUser: user,
            buckets: {
              ...state.buckets,
              [user.id]: existing,
            },
          }
        }),

      signOut: () => set({ currentUser: null }),

      getActiveBucket: () => {
        const key = get().currentUser?.id ?? 'guest'
        return get().buckets[key] ?? emptyBucket()
      },

      addCustomMolecule: (molecule) =>
        set((state) => {
          const key = state.currentUser?.id ?? 'guest'
          const bucket = state.buckets[key] ?? emptyBucket()
          return {
            buckets: {
              ...state.buckets,
              [key]: {
                ...bucket,
                customMolecules: [molecule, ...bucket.customMolecules],
              },
            },
          }
        }),

      updateCustomMolecule: (id, molecule) =>
        set((state) => {
          const key = state.currentUser?.id ?? 'guest'
          const bucket = state.buckets[key] ?? emptyBucket()
          return {
            buckets: {
              ...state.buckets,
              [key]: {
                ...bucket,
                customMolecules: bucket.customMolecules.map((item) =>
                  item.id === id ? molecule : item,
                ),
              },
            },
          }
        }),

      deleteCustomMolecule: (id) =>
        set((state) => {
          const key = state.currentUser?.id ?? 'guest'
          const bucket = state.buckets[key] ?? emptyBucket()
          const nextNotes = { ...bucket.notes }
          delete nextNotes[id]
          return {
            buckets: {
              ...state.buckets,
              [key]: {
                customMolecules: bucket.customMolecules.filter((item) => item.id !== id),
                bookmarks: bucket.bookmarks.filter((bid) => bid !== id),
                notes: nextNotes,
              },
            },
          }
        }),

      toggleBookmark: (moleculeId) =>
        set((state) => {
          const key = state.currentUser?.id ?? 'guest'
          const bucket = state.buckets[key] ?? emptyBucket()
          const exists = bucket.bookmarks.includes(moleculeId)
          return {
            buckets: {
              ...state.buckets,
              [key]: {
                ...bucket,
                bookmarks: exists
                  ? bucket.bookmarks.filter((id) => id !== moleculeId)
                  : [moleculeId, ...bucket.bookmarks],
              },
            },
          }
        }),

      setNote: (moleculeId, note) =>
        set((state) => {
          const key = state.currentUser?.id ?? 'guest'
          const bucket = state.buckets[key] ?? emptyBucket()
          const nextNotes = { ...bucket.notes }
          if (note.trim()) nextNotes[moleculeId] = note
          else delete nextNotes[moleculeId]
          return {
            buckets: {
              ...state.buckets,
              [key]: {
                ...bucket,
                notes: nextNotes,
              },
            },
          }
        }),

      exportActiveData: () => {
        const state = get()
        const key = state.currentUser?.id ?? 'guest'
        const bucket = state.buckets[key] ?? emptyBucket()
        return JSON.stringify(
          {
            app: 'Hanno X',
            version: 1,
            exportedAt: new Date().toISOString(),
            account: state.currentUser
              ? { name: state.currentUser.name, email: state.currentUser.email, role: state.currentUser.role }
              : { name: 'Guest' },
            data: bucket,
          },
          null,
          2,
        )
      },

      importActiveData: (json: string) => {
        try {
          const parsed: unknown = JSON.parse(json)
          if (typeof parsed !== 'object' || parsed === null || !('data' in parsed)) {
            return { ok: false, error: 'Invalid Hanno X backup file.' }
          }
          const data = (parsed as { data: Partial<AccountDataBucket> }).data
          const incomingCustom = Array.isArray(data.customMolecules) ? data.customMolecules : []
          const incomingBookmarks = Array.isArray(data.bookmarks) ? data.bookmarks : []
          const incomingNotes = data.notes && typeof data.notes === 'object' ? data.notes : {}

          set((state) => {
            const key = state.currentUser?.id ?? 'guest'
            const bucket = state.buckets[key] ?? emptyBucket()
            const mergedCustom = [
              ...bucket.customMolecules,
              ...incomingCustom.filter(
                (item) => item && item.id && !bucket.customMolecules.some((c) => c.id === item.id),
              ),
            ]
            return {
              buckets: {
                ...state.buckets,
                [key]: {
                  customMolecules: mergedCustom,
                  bookmarks: Array.from(new Set([...bucket.bookmarks, ...incomingBookmarks])),
                  notes: { ...bucket.notes, ...incomingNotes },
                },
              },
            }
          })
          return { ok: true, importedCount: incomingCustom.length }
        } catch {
          return { ok: false, error: 'Could not parse JSON file.' }
        }
      },
    }),
    { name: 'hanno-x-account-store' },
  ),
)
