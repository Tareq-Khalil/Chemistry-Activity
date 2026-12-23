import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type Progress = Record<string, { completed: boolean; attempts: number; completedAt?: string }>

interface AppState {
  progress: Progress
  markAttempt: (id: string) => void
  markComplete: (id: string) => void
  resetProgress: () => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      progress: {},
      markAttempt: (id) => set((state) => ({
        progress: {
          ...state.progress,
          [id]: { completed: state.progress[id]?.completed ?? false, attempts: (state.progress[id]?.attempts ?? 0) + 1 },
        },
      })),
      markComplete: (id) => set((state) => ({
        progress: {
          ...state.progress,
          [id]: { completed: true, attempts: state.progress[id]?.attempts ?? 1, completedAt: new Date().toISOString() },
        },
      })),
      resetProgress: () => set({ progress: {} }),
    }),
    { name: 'atoms-progress' },
  ),
)
