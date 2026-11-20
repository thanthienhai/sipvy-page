/**
 * Minimal front-matter parser for `content/blog/*.md`.
 *
 * Supported subset (this is the whole format the blog uses):
 *   key: "quoted string" | bare string | 123
 *   key: ["a", "b"]                       (inline list)
 *   key:                                  (block list of strings or of {title,url} maps)
 *     - item
 *     - title: "x"
 *       url: "https://..."
 * Anything else throws, so a malformed article fails loudly instead of being
 * published half-parsed. No runtime dependency on a YAML library on purpose.
 */

export type FrontMatterValue = string | string[] | Array<Record<string, string>>

export interface ParsedMarkdown {
  data: Record<string, FrontMatterValue>
  body: string
}

function unquote(raw: string): string {
  const value = raw.trim()
  if (value.length >= 2 && value.startsWith('"') && value.endsWith('"')) {
    return value.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, "\\")
  }
  if (value.length >= 2 && value.startsWith("'") && value.endsWith("'")) {
    return value.slice(1, -1).replace(/''/g, "'")
  }
  return value
}

/** Strips a trailing ` # comment` that is not inside quotes. */
function stripComment(line: string): string {
  let quote: string | null = null
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i]
    if (quote) {
      if (ch === "\\" && quote === '"') i += 1
      else if (ch === quote) quote = null
    } else if (ch === '"' || ch === "'") {
      quote = ch
    } else if (ch === "#" && (i === 0 || /\s/.test(line[i - 1]))) {
      return line.slice(0, i).trimEnd()
    }
  }
  return line
}

function splitInlineList(inner: string): string[] {
  const items: string[] = []
  let current = ""
  let quote: string | null = null
  for (let i = 0; i < inner.length; i += 1) {
    const ch = inner[i]
    if (quote) {
      current += ch
      if (ch === "\\" && quote === '"') {
        current += inner[i + 1] ?? ""
        i += 1
      } else if (ch === quote) quote = null
    } else if (ch === '"' || ch === "'") {
      quote = ch
      current += ch
    } else if (ch === ",") {
      items.push(current)
      current = ""
    } else {
      current += ch
    }
  }
  if (current.trim()) items.push(current)
  return items.map((item) => unquote(item)).filter((item) => item.length > 0)
}

export function parseMarkdownWithFrontMatter(source: string): ParsedMarkdown {
  const text = source.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n")
  if (!text.startsWith("---\n")) throw new Error("Thiếu khối front-matter mở đầu bằng '---'")
  const end = text.indexOf("\n---", 4)
  if (end === -1) throw new Error("Front-matter không có dấu '---' đóng")
  const header = text.slice(4, end)
  const afterClose = text.indexOf("\n", end + 4)
  const body = (afterClose === -1 ? "" : text.slice(afterClose + 1)).replace(/^\n+/, "").trimEnd()

  const data: Record<string, FrontMatterValue> = {}
  const lines = header.split("\n")
  let index = 0

  while (index < lines.length) {
    const rawLine = lines[index]
    const line = stripComment(rawLine)
    if (!line.trim()) {
      index += 1
      continue
    }
    if (/^\s/.test(line)) throw new Error(`Dòng front-matter thụt lề ngoài ý muốn: "${rawLine}"`)
    const match = /^([A-Za-z_][\w-]*):(?:\s+(.*))?$/.exec(line)
    if (!match) throw new Error(`Dòng front-matter không hợp lệ: "${rawLine}"`)
    const key = match[1]
    const rest = (match[2] ?? "").trim()
    index += 1

    if (rest === "") {
      // Block list (or empty value).
      const items: Array<string | Record<string, string>> = []
      while (index < lines.length) {
        const next = stripComment(lines[index])
        if (!next.trim()) {
          index += 1
          continue
        }
        const item = /^\s+-\s+(.*)$/.exec(next)
        if (!item) break
        index += 1
        const first = item[1].trim()
        const kv = /^([A-Za-z_][\w-]*):\s*(.*)$/.exec(first)
        if (kv && !first.startsWith('"') && !first.startsWith("'")) {
          const map: Record<string, string> = { [kv[1]]: unquote(kv[2]) }
          while (index < lines.length) {
            const cont = stripComment(lines[index])
            const contMatch = /^\s{3,}([A-Za-z_][\w-]*):\s*(.*)$/.exec(cont)
            if (!contMatch) break
            map[contMatch[1]] = unquote(contMatch[2])
            index += 1
          }
          items.push(map)
        } else {
          items.push(unquote(first))
        }
      }
      if (items.length === 0) {
        data[key] = ""
      } else if (items.every((it) => typeof it === "string")) {
        data[key] = items as string[]
      } else if (items.every((it) => typeof it === "object")) {
        data[key] = items as Array<Record<string, string>>
      } else {
        throw new Error(`Danh sách "${key}" trộn lẫn chuỗi và đối tượng`)
      }
    } else if (rest.startsWith("[")) {
      if (!rest.endsWith("]")) throw new Error(`Danh sách "${key}" thiếu dấu ']'`)
      data[key] = splitInlineList(rest.slice(1, -1))
    } else {
      data[key] = unquote(rest)
    }
  }

  return { data, body }
}
