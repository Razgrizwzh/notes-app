import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type SaveStatus = 'saved' | 'saving' | 'idle'

interface UIStore {
  isDark: boolean
  searchQuery: string
  saveStatus: SaveStatus

  toggleDark: () => void
  setSearchQuery: (query: string) => void
  setSaveStatus: (status: SaveStatus) => void
}

export const useUIStore = create<UIStore>()(
  persist(
    (set) => ({
      isDark: false,
      searchQuery: '',
      saveStatus: 'idle',

      toggleDark: () => set((s) => ({ isDark: !s.isDark })),
      setSearchQuery: (query) => set({ searchQuery: query }),
      setSaveStatus: (status) => set({ saveStatus: status }),
    }),
    {
      name: 'notes-ui',
      partialize: (s) => ({ isDark: s.isDark }),
    }
  )
)
