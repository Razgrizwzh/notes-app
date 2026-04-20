import { useEffect, useState } from 'react'
import {
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Code,
  Minus,
  Pilcrow,
} from 'lucide-react'

interface Command {
  id: string
  label: string
  description: string
  icon: React.ReactNode
}

const commands: Command[] = [
  {
    id: 'paragraph',
    label: 'Paragraph',
    description: 'Plain text paragraph',
    icon: <Pilcrow size={16} />,
  },
  {
    id: 'h1',
    label: 'Heading 1',
    description: 'Large section heading',
    icon: <Heading1 size={16} />,
  },
  {
    id: 'h2',
    label: 'Heading 2',
    description: 'Medium section heading',
    icon: <Heading2 size={16} />,
  },
  {
    id: 'h3',
    label: 'Heading 3',
    description: 'Small section heading',
    icon: <Heading3 size={16} />,
  },
  {
    id: 'bullet',
    label: 'Bullet List',
    description: 'Unordered list',
    icon: <List size={16} />,
  },
  {
    id: 'ordered',
    label: 'Numbered List',
    description: 'Ordered list',
    icon: <ListOrdered size={16} />,
  },
  {
    id: 'quote',
    label: 'Quote',
    description: 'Block quote',
    icon: <Quote size={16} />,
  },
  {
    id: 'code',
    label: 'Code Block',
    description: 'Code with syntax highlighting',
    icon: <Code size={16} />,
  },
  {
    id: 'divider',
    label: 'Divider',
    description: 'Horizontal rule',
    icon: <Minus size={16} />,
  },
]

interface SlashCommandMenuProps {
  position: { x: number; y: number }
  onSelect: (commandId: string) => void
  onClose: () => void
}

export function SlashCommandMenu({ position, onSelect, onClose }: SlashCommandMenuProps) {
  const [selectedIndex, setSelectedIndex] = useState(0)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex((i) => (i + 1) % commands.length)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex((i) => (i - 1 + commands.length) % commands.length)
      } else if (e.key === 'Enter') {
        e.preventDefault()
        onSelect(commands[selectedIndex].id)
      } else if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [selectedIndex, onSelect, onClose])

  return (
    <>
      {/* Backdrop to close menu */}
      <div className="fixed inset-0 z-40" onClick={onClose} />

      {/* Menu */}
      <div
        className="fixed z-50 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-2xl py-2 w-64 overflow-hidden"
        style={{ left: position.x, top: position.y }}
      >
        <div className="px-3 pb-2 text-xs font-medium text-gray-400 uppercase tracking-wide">
          Insert Block
        </div>
        {commands.map((cmd, index) => (
          <button
            key={cmd.id}
            className={`w-full flex items-center gap-3 px-3 py-2 text-left transition-colors ${
              index === selectedIndex
                ? 'bg-violet-500/10 dark:bg-violet-500/20'
                : 'hover:bg-gray-50 dark:hover:bg-gray-700/50'
            }`}
            onClick={() => onSelect(cmd.id)}
            onMouseEnter={() => setSelectedIndex(index)}
          >
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                index === selectedIndex
                  ? 'bg-violet-500/20 text-violet-600 dark:text-violet-400'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
              }`}
            >
              {cmd.icon}
            </div>
            <div>
              <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                {cmd.label}
              </div>
              <div className="text-xs text-gray-400">{cmd.description}</div>
            </div>
          </button>
        ))}
      </div>
    </>
  )
}
