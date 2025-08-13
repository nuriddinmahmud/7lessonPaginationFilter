import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

interface Recipe {
  id: number
  name: string
  image: string
  tags: string[]
  rating: number
  cuisine: string
}
interface RecipesResponse {
  recipes: Recipe[]
  total: number
  skip: number
  limit: number
}

const PAGE_SIZE = 12

function useRecipes(tag: string | null, page: number) {
  const [data, setData] = useState<RecipesResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    const fetchRecipes = async () => {
      setLoading(true)
      setError(null)
      try {
        const skip = (page - 1) * PAGE_SIZE
        const base = tag ? 'https://dummyjson.com/recipes/search' : 'https://dummyjson.com/recipes'
        const url = new URL(base)
        url.searchParams.set('limit', String(PAGE_SIZE))
        url.searchParams.set('skip', String(skip))
        if (tag) url.searchParams.set('q', tag)

        const res = await fetch(url.toString(), { signal: controller.signal })
        if (!res.ok) throw new Error('Failed to fetch')
        const json = (await res.json()) as RecipesResponse
        setData(json)
      } catch (e: any) {
        if (e.name !== 'AbortError') setError(e.message ?? 'Error')
      } finally {
        setLoading(false)
      }
    }

    fetchRecipes()
    return () => controller.abort()
  }, [tag, page])

  return { data, loading, error }
}

function useAllTags() {
  const [tags, setTags] = useState<string[]>([])
  useEffect(() => {
    let mounted = true
    fetch('https://dummyjson.com/recipes?limit=200')
      .then((r) => r.json())
      .then((j: RecipesResponse) => {
        if (!mounted) return
        const uniq = Array.from(new Set(
          j.recipes.flatMap((r) => r.tags.map((t) => t.trim()).filter(Boolean))
        )).sort((a, b) => a.localeCompare(b))
        setTags(uniq)
      })
      .catch(() => setTags([]))
    return () => { mounted = false }
  }, [])
  return tags
}

export default function RecipesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const tag = searchParams.get('tag')
  const page = Math.max(1, Number(searchParams.get('page') || '1'))

  const { data, loading, error } = useRecipes(tag, page)
  const tags = useAllTags()

  const totalPages = useMemo(() => {
    if (!data) return 1
    return Math.max(1, Math.ceil(data.total / PAGE_SIZE))
  }, [data])

  const apply = (next: { tag?: string | null; page?: number }) => {
    const sp = new URLSearchParams(searchParams)
    if (next.tag !== undefined) {
      if (next.tag) sp.set('tag', next.tag)
      else sp.delete('tag')
      sp.delete('page')
    }
    if (next.page !== undefined) {
      if (next.page <= 1) sp.delete('page')
      else sp.set('page', String(next.page))
    }
    setSearchParams(sp, { replace: true })
  }

  // 1..7 oralig'ida sahifalar ko'rsatiladi
  const pageButtons = Array.from({ length: Math.min(7, totalPages) }, (_, i) => i + 1)

  return (
    <div className="min-h-dvh bg-white">
      {/* TOP: markazdagi Home / Recipes pill-nav */}
      <header className="sticky top-0 z-10 border-b bg-white/85 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 py-4 flex justify-center">
          <nav className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-white px-2 py-1 shadow-sm">
            <Link
              to="/"
              className="px-3 py-1.5 text-sm rounded-full text-emerald-700 hover:bg-emerald-50"
            >
              Home
            </Link>
            <span className="px-3 py-1.5 text-sm rounded-full bg-emerald-600 text-white">
              Recipes
            </span>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        {/* TAGS: eski holatda scroll (overflow-x-auto + min-w-max) — faqat dizayn yangilandi */}
        <div className="mb-6 overflow-x-auto tag-scroll">
          <div className="min-w-max flex items-center gap-2 px-1 py-1">
            <button
              onClick={() => apply({ tag: null })}
              className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-sm transition
                ${!tag
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50'}`}
            >
              All
            </button>
            {tags.map((t) => (
              <button
                key={t}
                onClick={() => apply({ tag: t })}
                className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-sm transition
                  ${tag === t
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50'}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {loading &&
            Array.from({ length: PAGE_SIZE }).map((_, idx) => (
              <div key={idx} className="h-48 rounded-xl border border-emerald-100 bg-white animate-pulse" />
            ))}

          {!loading && data?.recipes.map((r) => (
            <article
              key={r.id}
              className="overflow-hidden rounded-xl border border-emerald-100 bg-white shadow-sm hover:shadow-md transition"
            >
              <div className="h-44 w-full overflow-hidden">
                <img
                  src={r.image}
                  alt={r.name}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="p-4">
                <h3 className="text-sm font-semibold line-clamp-1 text-gray-800">{r.name}</h3>
                <p className="text-xs text-gray-500 mt-1">
                  {r.cuisine} <span className="text-amber-500">★</span> {r.rating}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {r.tags.slice(0, 3).map((t) => (
                    <span
                      key={t}
                      className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] text-emerald-800 border border-emerald-100"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* PAGINATION: Prev | 1..7 | Next */}
        <div className="mt-10 flex items-center justify-center gap-2">
          <button
            className="rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-sm text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
            onClick={() => apply({ page: Math.max(1, page - 1) })}
            disabled={page <= 1 || loading}
          >
            Prev
          </button>

          {pageButtons.map((p) => (
            <button
              key={p}
              onClick={() => apply({ page: p })}
              disabled={p > totalPages || loading}
              className={`h-9 min-w-9 px-3 rounded-lg text-sm border transition
                ${page === p
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50'}
                ${p > totalPages ? 'opacity-40 cursor-not-allowed' : ''}`}
            >
              {p}
            </button>
          ))}

          <button
            className="rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-sm text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
            onClick={() => apply({ page: Math.min(totalPages, page + 1) })}
            disabled={page >= totalPages || loading}
          >
            Next
          </button>
        </div>
      </main>
    </div>
  )
}
