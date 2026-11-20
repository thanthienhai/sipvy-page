"use client"

import { useMemo, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Calendar, Search } from "lucide-react"

import { cn } from "@/lib/utils"

export interface ArticleCardData {
  slug: string
  title: string
  excerpt: string
  category: string
  image: string
  readTime: string
  dateLabel: string
}

const PAGE_SIZE = 12

/** Bản tĩnh không có máy chủ nên lọc theo chủ đề và từ khoá ngay trên trình duyệt. */
export default function ArticleBrowser({ articles }: { articles: ArticleCardData[] }) {
  const [category, setCategory] = useState<string | null>(null)
  const [query, setQuery] = useState("")
  const [visible, setVisible] = useState(PAGE_SIZE)

  const categories = useMemo(() => {
    const counts = new Map<string, number>()
    for (const a of articles) counts.set(a.category, (counts.get(a.category) ?? 0) + 1)
    return [...counts.entries()]
  }, [articles])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return articles.filter(
      (a) => (!category || a.category === category) && (!q || a.title.toLowerCase().includes(q) || a.excerpt.toLowerCase().includes(q)),
    )
  }, [articles, category, query])

  const shown = filtered.slice(0, visible)

  const chip = (active: boolean) =>
    cn(
      "flex h-10 items-center rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2",
      active ? "border-green-900 bg-green-900 text-white" : "border-stone-300 bg-white text-stone-800 hover:border-stone-400",
    )

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label="Chủ đề bài viết" className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={!category} className={chip(!category)} onClick={() => { setCategory(null); setVisible(PAGE_SIZE) }}>
            Tất cả <span className="ml-1.5 text-xs opacity-75">{articles.length}</span>
          </button>
          {categories.map(([name, count]) => (
            <button key={name} type="button" aria-pressed={category === name} className={chip(category === name)} onClick={() => { setCategory(name); setVisible(PAGE_SIZE) }}>
              {name} <span className="ml-1.5 text-xs opacity-75">{count}</span>
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-600" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setVisible(PAGE_SIZE) }}
            placeholder="Tìm bài viết..."
            aria-label="Tìm bài viết"
            className="h-10 w-full rounded-lg border border-stone-300 bg-white pl-9 pr-3 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-stone-200"
          />
        </div>
      </div>

      <p className="mt-5 text-sm text-stone-600" aria-live="polite">
        {filtered.length === 0 ? "Không tìm thấy bài viết phù hợp." : `${filtered.length} bài viết`}
      </p>

      {filtered.length === 0 ? (
        <button type="button" className="mt-3 text-sm font-medium text-green-800 hover:underline" onClick={() => { setCategory(null); setQuery("") }}>
          Xem tất cả bài viết
        </button>
      ) : (
        <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((a, i) => (
            <li key={a.slug}>
              <Link
                href={`/tin-tuc/${a.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-stone-200 bg-white transition-all hover:border-green-700 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-stone-100">
                  <Image
                    src={a.image}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    priority={i < 3 && !category && !query}
                    className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-xs text-stone-600">{a.category} · {a.readTime}</p>
                  <h2 className="mt-2 line-clamp-2 text-[17px] font-semibold leading-snug text-stone-950 transition-colors group-hover:text-green-800">{a.title}</h2>
                  <p className="mt-2 line-clamp-3 flex-1 text-sm text-stone-600">{a.excerpt}</p>
                  <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-xs text-stone-500">
                    <span className="flex items-center gap-1"><Calendar className="h-3 w-3" aria-hidden="true" /> {a.dateLabel}</span>
                    <span className="font-medium text-green-800">Đọc tiếp →</span>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {filtered.length > visible && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => setVisible((v) => v + PAGE_SIZE)}
            className="flex h-11 items-center rounded-full border border-stone-300 bg-white px-6 text-sm font-semibold text-stone-800 transition-colors hover:border-stone-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2"
          >
            Xem thêm {Math.min(PAGE_SIZE, filtered.length - visible)} bài
          </button>
        </div>
      )}
    </div>
  )
}
