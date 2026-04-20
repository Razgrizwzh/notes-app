import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface Note {
  id: string
  title: string
  content: string
  folderId: string | null
  tags: string[]
  isPinned: boolean
  createdAt: number
  updatedAt: number
}

export interface Folder {
  id: string
  name: string
  parentId: string | null
  sortOrder: number
}

interface NoteStore {
  notes: Note[]
  folders: Folder[]
  selectedNoteId: string | null
  isDark: boolean
  searchQuery: string

  // Note actions
  createNote: (folderId?: string | null) => Note
  updateNote: (id: string, updates: Partial<Note>) => void
  deleteNote: (id: string) => void
  selectNote: (id: string | null) => void
  getSelectedNote: () => Note | null

  // Folder actions
  createFolder: (name: string, parentId?: string | null) => Folder
  updateFolder: (id: string, updates: Partial<Folder>) => void
  deleteFolder: (id: string) => void

  // UI actions
  toggleDark: () => void
  setSearchQuery: (query: string) => void

  // Computed
  getNotesByFolder: (folderId: string | null) => Note[]
  getFilteredNotes: () => Note[]
}

const generateId = () => Math.random().toString(36).substring(2, 15)

export const useNoteStore = create<NoteStore>()(
  persist(
    (set, get) => ({
      notes: [],
      folders: [],
      selectedNoteId: null,
      isDark: false,
      searchQuery: '',

      createNote: (folderId = null) => {
        const note: Note = {
          id: generateId(),
          title: 'Untitled',
          content: '',
          folderId,
          tags: [],
          isPinned: false,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        }
        set((state) => ({ notes: [note, ...state.notes], selectedNoteId: note.id }))
        return note
      },

      updateNote: (id, updates) => {
        set((state) => ({
          notes: state.notes.map((n) =>
            n.id === id ? { ...n, ...updates, updatedAt: Date.now() } : n
          ),
        }))
      },

      deleteNote: (id) => {
        set((state) => ({
          notes: state.notes.filter((n) => n.id !== id),
          selectedNoteId: state.selectedNoteId === id ? null : state.selectedNoteId,
        }))
      },

      selectNote: (id) => set({ selectedNoteId: id }),

      getSelectedNote: () => {
        const { notes, selectedNoteId } = get()
        return notes.find((n) => n.id === selectedNoteId) || null
      },

      createFolder: (name, parentId = null) => {
        const folder: Folder = {
          id: generateId(),
          name,
          parentId,
          sortOrder: get().folders.filter((f) => f.parentId === parentId).length,
        }
        set((state) => ({ folders: [...state.folders, folder] }))
        return folder
      },

      updateFolder: (id, updates) => {
        set((state) => ({
          folders: state.folders.map((f) => (f.id === id ? { ...f, ...updates } : f)),
        }))
      },

      deleteFolder: (id) => {
        set((state) => ({
          folders: state.folders.filter((f) => f.id !== id && f.parentId !== id),
          notes: state.notes.map((n) => (n.folderId === id ? { ...n, folderId: null } : n)),
        }))
      },

      toggleDark: () => set((state) => ({ isDark: !state.isDark })),

      setSearchQuery: (query) => set({ searchQuery: query }),

      getNotesByFolder: (folderId) => {
        const { notes } = get()
        return notes
          .filter((n) => n.folderId === folderId)
          .sort((a, b) => {
            if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1
            return b.updatedAt - a.updatedAt
          })
      },

      getFilteredNotes: () => {
        const { notes, searchQuery } = get()
        if (!searchQuery.trim()) return notes
        const q = searchQuery.toLowerCase()
        return notes.filter(
          (n) =>
            n.title.toLowerCase().includes(q) ||
            n.content.toLowerCase().includes(q) ||
            n.tags.some((t) => t.toLowerCase().includes(q))
        )
      },
    }),
    {
      name: 'notes-storage',
    }
  )
)
