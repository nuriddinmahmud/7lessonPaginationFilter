import { Link } from 'react-router-dom'

const BTN_COLOR = 'bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-400' // rangni shu yerda almashtiring
const BTN_BASE  = 'inline-flex items-center justify-center rounded-lg px-5 py-2.5 text-white font-medium focus:outline-none focus:ring-2 active:scale-[.98]'

function App() {
  return (
    <div className="min-h-dvh bg-gray-50">
      <header className="sticky top-0 z-10 border-b bg-white/70 backdrop-blur-sm"></header>

      <main className="min-h-[calc(100dvh-1px)] flex items-center justify-center px-4">
        <Link
          to="/recipes"
          className={`${BTN_BASE} ${BTN_COLOR}`}
        >
          Open Recipes
        </Link>
      </main>
    </div>
  )
}

export default App
