"use client"

import { useEffect, useState } from "react"

import type { ArticleHeading } from "@/lib/article-sanitizer"
import { cn } from "@/lib/utils"

export type { ArticleHeading }

/** Share of the article element that has been read, 0-100. */
function measureProgress(article: HTMLElement) {
  const rect = article.getBoundingClientRect()
  const range = rect.height - window.innerHeight
  if (range <= 0) return rect.bottom <= window.innerHeight ? 100 : 0
  return Math.min(100, Math.max(0, (-rect.top / range) * 100))
}

/**
 * Reading-progress bar measured against the article element (`targetId`),
 * not the whole document. Updates are coalesced into one per animation frame.
 */
export function ArticleReadingProgress({ targetId, className }: { targetId: string; className?: string }) {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const article = document.getElementById(targetId)
    if (!article) return

    let frame = 0
    const update = () => {
      frame = 0
      const next = Math.round(measureProgress(article))
      setProgress((current) => (current === next ? current : next))
    }
    const schedule = () => {
      if (frame === 0) frame = window.requestAnimationFrame(update)
    }

    schedule()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    return () => {
      if (frame !== 0) window.cancelAnimationFrame(frame)
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
    }
  }, [targetId])

  return (
    <div
      aria-label="Tiến độ đọc bài viết"
      aria-valuemax={100}
      aria-valuemin={0}
      aria-valuenow={progress}
      aria-valuetext={`Đã đọc ${progress}%`}
      className={cn("h-1.5 overflow-hidden rounded-full bg-stone-200", className)}
      role="progressbar"
    >
      <div
        className="h-full rounded-full bg-green-700 transition-[width] duration-150 motion-reduce:transition-none"
        style={{ width: `${progress}%` }}
      />
    </div>
  )
}

/** The page's only table-of-contents landmark. Renders nothing for fewer than two headings. */
export function ArticleToc({ headings, className }: { headings: ArticleHeading[]; className?: string }) {
  if (headings.length < 2) return null
  return (
    <nav aria-label="Mục lục bài viết" className={cn("rounded-xl border border-stone-200 bg-stone-50 p-4", className)}>
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-stone-700">Mục lục</p>
      <ol className="space-y-2">
        {headings.map((heading) => (
          <li key={heading.id} className={heading.level > 2 ? "pl-3" : undefined}>
            <a href={`#${heading.id}`} className="text-sm leading-5 text-stone-700 transition-colors hover:text-green-800">
              {heading.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
