import { useState } from 'react'
import {
  Search,
  Plus,
  FolderOpen,
  Folder,
  ChevronRight,
  ChevronDown,
  MoreHorizontal,
  Trash2,
  Pin,
  FileText,
} from 'lucide-react'
import { useNoteStore, type Note, type Folder as FolderType } from '../store/noteStore'
import { useUIStore } from '../store/uiStore'
import { formatDate } from '../utils/formatDate'

function FolderItem({ folder, depth = 0 }: { folder: FolderType; depth?: number }) {
  const [isOpen, setIsOpen] = useState(true)
  const [showMenu, setShowMenu] = useState(false)
  const [isDragOver, setIsDragOver] = useState(false)
  const { folders, notes, deleteFolder, createNote, updateNote } = useNoteStore()

  const childFolders = folders.filter((f) => f.parentId === folder.id)
  const childNotes = notes.filter((n) => n.folderId === folder.id)
  const hasChildren = childFolders.length > 0 || childNotes.length > 0

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)
    const noteId = e.dataTransfer.getData('noteId')
    if (noteId) {
      updateNote(noteId, { folderId: folder.id })
    }
  }

  return (
    <div className="select-none">
      <div
        className={`flex items-center gap-1 px-2 py-1 rounded cursor-pointer group transition-colors ${
          isDragOver
            ? 'bg-violet-100 dark:bg-violet-500/30 ring-1 ring-violet-400'
            : 'hover:bg-black/5 dark:hover:bg-white/10'
        }`}
        style={{ paddingLeft: `${8 + depth * 16}px` }}
        onClick={() => setIsOpen(!isOpen)}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {hasChildren ? (
          isOpen ? (
            <ChevronDown size={14} className="text-gray-400 shrink-0" />
          ) : (
            <ChevronRight size={14} className="text-gray-400 shrink-0" />
          )
        ) : (
          <span className="w-[14px]" />
        )}
        {isOpen ? (
          <FolderOpen size={16} className="text-amber-500 shrink-0" />
        ) : (
          <Folder size={16} className="text-amber-500 shrink-0" />
        )}
        <span className="text-sm truncate flex-1 text-gray-700 dark:text-gray-300">
          {folder.name}
        </span>
        <div className="relative">
          <button
            className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-black/10 dark:hover:bg-white/10"
            onClick={(e) => {
              e.stopPropagation()
              setShowMenu(!showMenu)
            }}
          >
            <MoreHorizontal size={14} className="text-gray-400" />
          </button>
          {showMenu && (
            <div className="absolute right-0 top-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg py-1 z-50 min-w-[120px]">
              <button
                className="flex items-center gap-2 w-full px-3 py-1.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                onClick={() => {
                  createNote(folder.id)
                  setShowMenu(false)
                }}
              >
                <Plus size={14} />
                New Note
              </button>
              <button
                className="flex items-center gap-2 w-full px-3 py-1.5 text-sm text-red-500 hover:bg-gray-100 dark:hover:bg-gray-700"
                onClick={() => {
                  deleteFolder(folder.id)
                  setShowMenu(false)
                }}
              >
                <Trash2 size={14} />
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
      {isOpen && (
        <>
          {childFolders.map((child) => (
            <FolderItem key={child.id} folder={child} depth={depth + 1} />
          ))}
          {childNotes.map((note) => (
            <NoteItem key={note.id} note={note} depth={depth + 1} />
          ))}
        </>
      )}
    </div>
  )
}

function NoteItem({ note, depth = 0 }: { note: Note; depth?: number }) {
  const selectedNoteId = useNoteStore((s) => s.selectedNoteId)
  const selectNote = useNoteStore((s) => s.selectNote)
  const deleteNote = useNoteStore((s) => s.deleteNote)
  const updateNote = useNoteStore((s) => s.updateNote)

  const isSelected = selectedNoteId === note.id
  const [showMenu, setShowMenu] = useState(false)

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('noteId', note.id)
    e.dataTransfer.effectAllowed = 'move'
  }

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      className={`flex items-center gap-2 px-3 py-2 cursor-pointer rounded mx-1 transition-colors group ${
        isSelected
          ? 'bg-violet-500/10 dark:bg-violet-500/20'
          : 'hover:bg-black/5 dark:hover:bg-white/10'
      }`}
      style={{ paddingLeft: `${8 + depth * 16}px` }}
      onClick={() => selectNote(note.id)}
    >
      <FileText size={14} className="text-gray-400 shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1">
          {note.isPinned && <Pin size={10} className="text-amber-500 shrink-0" />}
          <span className={`text-sm truncate ${isSelected ? 'text-violet-600 dark:text-violet-400 font-medium' : 'text-gray-700 dark:text-gray-300'}`}>
            {note.title || 'Untitled'}
          </span>
        </div>
        <span className="text-xs text-gray-400">{formatDate(note.updatedAt)}</span>
      </div>
      <div className="relative">
        <button
          className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-black/10 dark:hover:bg-white/10"
          onClick={(e) => {
            e.stopPropagation()
            setShowMenu(!showMenu)
          }}
        >
          <MoreHorizontal size={12} className="text-gray-400" />
        </button>
        {showMenu && (
          <div className="absolute right-0 top-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg py-1 z-50 min-w-[120px]">
            <button
              className="flex items-center gap-2 w-full px-3 py-1.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
              onClick={() => {
                updateNote(note.id, { isPinned: !note.isPinned })
                setShowMenu(false)
              }}
            >
              <Pin size={14} />
              {note.isPinned ? 'Unpin' : 'Pin'}
            </button>
            <button
              className="flex items-center gap-2 w-full px-3 py-1.5 text-sm text-red-500 hover:bg-gray-100 dark:hover:bg-gray-700"
              onClick={() => {
                deleteNote(note.id)
                setShowMenu(false)
              }}
            >
              <Trash2 size={14} />
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export function Sidebar() {
  const searchQuery = useUIStore((s) => s.searchQuery)
  const setSearchQuery = useUIStore((s) => s.setSearchQuery)
  const { folders, notes, createNote, createFolder, updateNote, getNotesByFolder } = useNoteStore()

  const [showNewFolder, setShowNewFolder] = useState(false)
  const [newFolderName, setNewFolderName] = useState('')

  const rootFolders = folders.filter((f) => f.parentId === null)
  const rootNotes = getNotesByFolder(null)

  const handleCreateFolder = () => {
    if (newFolderName.trim()) {
      createFolder(newFolderName.trim())
      setNewFolderName('')
      setShowNewFolder(false)
    }
  }

  return (
    <div className="h-full flex flex-col bg-gray-50/50 dark:bg-gray-900/50 border-r border-gray-200 dark:border-gray-800">
      <div className="p-3">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500"
          />
        </div>
      </div>

      <div className="px-3 pb-2 flex gap-2">
        <button
          onClick={() => createNote(null)}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 text-sm font-medium bg-violet-500 hover:bg-violet-600 text-white rounded-lg transition-colors"
        >
          <Plus size={16} />
          New Note
        </button>
        <button
          onClick={() => setShowNewFolder(true)}
          className="flex items-center justify-center gap-1.5 py-2 px-3 text-sm font-medium bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors"
        >
          <Folder size={16} />
        </button>
      </div>

      {showNewFolder && (
        <div className="px-3 pb-2">
          <div className="flex gap-1">
            <input
              type="text"
              placeholder="Folder name"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreateFolder()}
              autoFocus
              className="flex-1 px-2 py-1.5 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded text-gray-700 dark:text-gray-300 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
            />
            <button
              onClick={handleCreateFolder}
              className="px-2 py-1.5 text-sm bg-violet-500 text-white rounded hover:bg-violet-600"
            >
              Add
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto py-2">
        {rootFolders.map((folder) => (
          <FolderItem key={folder.id} folder={folder} />
        ))}

        {rootNotes.length > 0 && (
          <div
            className="mt-2 min-h-[20px]"
            onDragOver={(e) => {
              e.preventDefault()
              e.stopPropagation()
            }}
            onDrop={(e) => {
              e.preventDefault()
              e.stopPropagation()
              const noteId = e.dataTransfer.getData('noteId')
              if (noteId) {
                updateNote(noteId, { folderId: null })
              }
            }}
          >
            {rootNotes.map((note) => (
              <NoteItem key={note.id} note={note} />
            ))}
          </div>
        )}

        {folders.length === 0 && notes.length === 0 && (
          <div className="px-4 py-8 text-center">
            <FileText size={32} className="mx-auto mb-2 text-gray-300 dark:text-gray-600" />
            <p className="text-sm text-gray-400">No notes yet</p>
            <p className="text-xs text-gray-400 mt-1">Click "New Note" to get started</p>
          </div>
        )}
      </div>
    </div>
  )
}
