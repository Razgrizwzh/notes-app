import { useEffect } from 'react'
import { Sidebar } from './components/Sidebar'
import { Editor } from './components/Editor'
import { ThemeToggle } from './components/ThemeToggle'
import { useUIStore } from './store/uiStore'
import './index.css'

function App() {
  const isDark = useUIStore((s) => s.isDark)

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [isDark])

  return (
    <div className="h-full flex">
      {/* Sidebar */}
      <div className="w-[260px] shrink-0 flex flex-col h-full">
        {/* Sidebar Header */}
        <div className="h-14 flex items-center justify-between px-4 border-b border-gray-200 dark:border-gray-800">
          <h1 className="text-base font-semibold text-gray-900 dark:text-white">
            Notes
          </h1>
          <ThemeToggle />
        </div>
        <Sidebar />
      </div>

      {/* Main Content */}
      <Editor />
    </div>
  )
}

export default App
