import assert from "node:assert/strict"
import path from "node:path"

import { parseMarkdownWithFrontMatter } from "@/lib/blog/frontmatter"
import { countWords, foldVietnamese, loadBlogArticles, scanClaims } from "@/lib/blog/articles-content"

// ---- front-matter parser ----
const parsed = parseMarkdownWithFrontMatter(`---
title: "Trà: loại nào?"
slug: tra-test
tags: ["Oolong", 'Chế biến', Đen]
n: 5
sources:
  - title: "Nguồn A"
    url: "https://example.com/a"
  - title: "Nguồn B: phụ"
    url: "https://example.com/b" # ghi chú
list:
  - một
  - "hai"
---
## Mục

Nội dung.
`)
assert.equal(parsed.data.title, "Trà: loại nào?")
assert.deepEqual(parsed.data.tags, ["Oolong", "Chế biến", "Đen"])
assert.equal(parsed.data.n, "5")
assert.deepEqual(parsed.data.sources, [
  { title: "Nguồn A", url: "https://example.com/a" },
  { title: "Nguồn B: phụ", url: "https://example.com/b" },
])
assert.deepEqual(parsed.data.list, ["một", "hai"])
assert.equal(parsed.body, "## Mục\n\nNội dung.")
assert.throws(() => parseMarkdownWithFrontMatter("không có front-matter"))
assert.throws(() => parseMarkdownWithFrontMatter("---\ntitle: x\n"))

// ---- folding keeps indices aligned ----
const sample = "Đây là trà ướp hương — giảm cân nhanh"
assert.equal(foldVietnamese(sample).length, sample.normalize("NFC").length)
assert.equal(foldVietnamese("Lão hoá / lão hóa"), "lao hoa / lao hoa")

// ---- claim scanner ----
const errorsOf = (text: string) => scanClaims(text).filter((i) => i.level === "error").length
assert.equal(errorsOf("Trà xanh giúp giảm cân và chống lão hoá."), 2)
// Superlatives are only a warning (fine for "nhiệt độ ngon nhất theo hội đồng nếm"); product claims are errors.
assert.equal(errorsOf("Đây là trà ngon nhất Việt Nam."), 0)
assert.ok(scanClaims("Đây là trà ngon nhất Việt Nam.").some((i) => i.level === "warning"))
assert.equal(errorsOf("Sản phẩm số 1 thị trường, đảm bảo chất lượng."), 2)
assert.equal(errorsOf("Đây là sản phẩm tốt cho sức khoẻ."), 1)
assert.equal(errorsOf("Vị trà chát nhẹ, hậu ngọt, hương cỏ non."), 0)
// negated sentences are demoted to warnings
assert.equal(errorsOf("Trà không thay thế thuốc và không có tác dụng chữa bệnh."), 0)
assert.ok(scanClaims("Trà không có tác dụng chữa bệnh.").some((i) => i.level === "warning"))

assert.equal(countWords("Một [liên kết dài](https://x.y/z) hai ba."), 6)

// ---- every real article must be valid (warnings are listed, errors fail) ----
const loaded = loadBlogArticles()
let errorCount = 0
let warningCount = 0
let totalWords = 0
for (const item of loaded) {
  const name = path.basename(item.file)
  for (const issue of item.issues) {
    if (issue.level === "error") {
      errorCount += 1
      console.error(`✖ ${name}: ${issue.message}`)
    } else {
      warningCount += 1
      if (process.env.BLOG_VERBOSE) console.warn(`⚠ ${name}: ${issue.message}`)
    }
  }
  if (item.article) totalWords += item.article.wordCount
}
assert.equal(errorCount, 0, `${errorCount} lỗi nội dung trong content/blog`)

const slugs = new Set<string>()
for (const item of loaded) {
  assert.ok(item.article, `${item.file} không đọc được`)
  assert.ok(!slugs.has(item.article.slug), `slug trùng: ${item.article.slug}`)
  slugs.add(item.article.slug)
}

console.log(`blog content ok: ${loaded.length} bài, ${totalWords} từ, ${warningCount} cảnh báo (BLOG_VERBOSE=1 để xem).`)
