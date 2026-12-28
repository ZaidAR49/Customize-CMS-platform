const HTML_BLOCK_TAG = /<(h[1-6]|p|div|ul|ol|li|blockquote|table|br)\b/i

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function decodeHtmlEntities(text: string): string {
  if (!text.includes('&lt;') && !text.includes('&gt;') && !text.includes('&amp;')) {
    return text
  }
  return text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
}

function sanitizeUrl(url: string): string {
  const trimmed = url.trim()
  if (/^(https?:\/\/|\/|mailto:|tel:)/i.test(trimmed)) {
    return trimmed
  }
  return '#'
}

/** Convert inline markdown (links, bold, italic, inline code) to safe HTML. */
function renderInlineMarkdown(raw: string): string {
  let html = escapeHtml(raw)

  // Inline code: `code`
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>')

  // Links: [label](url)
  html = html.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, label: string, url: string) => {
    const safeUrl = sanitizeUrl(url)
    return `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer">${label}</a>`
  })

  // Bold: **text** or __text__
  html = html.replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>')
  html = html.replace(/__([^_]+?)__/g, '<strong>$1</strong>')

  // Italic: *text* or _text_
  html = html.replace(/(^|[^*\w])\*([^*\n]+?)\*(?!\*)/g, '$1<em>$2</em>')
  html = html.replace(/(^|[^_\w])_([^_\n]+?)_(?!_)/g, '$1<em>$2</em>')

  // Strikethrough: ~~text~~
  html = html.replace(/~~([^~]+?)~~/g, '<del>$1</del>')

  return html
}

function plainTextToHtml(text: string): string {
  const lines = text.split(/\r?\n/)
  const blocks: string[] = []
  let listType: 'ul' | 'ol' | null = null
  let quoteLines: string[] = []

  const closeList = () => {
    if (listType) {
      blocks.push(`</${listType}>`)
      listType = null
    }
  }

  const closeQuote = () => {
    if (quoteLines.length > 0) {
      const content = quoteLines.map((l) => `<p>${renderInlineMarkdown(l)}</p>`).join('\n')
      blocks.push(`<blockquote>${content}</blockquote>`)
      quoteLines = []
    }
  }

  for (const line of lines) {
    const trimmed = line.trim()

    if (!trimmed) {
      closeList()
      closeQuote()
      continue
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      closeList()
      closeQuote()
      blocks.push('<hr />')
      continue
    }

    // Headings (# .. ######)
    const heading = trimmed.match(/^(#{1,6})\s+(.+)$/)
    if (heading) {
      closeList()
      closeQuote()
      const level = heading[1].length
      blocks.push(`<h${level}>${renderInlineMarkdown(heading[2])}</h${level}>`)
      continue
    }

    // Blockquote (> ...)
    const quote = trimmed.match(/^>\s?(.*)$/)
    if (quote) {
      closeList()
      quoteLines.push(quote[1])
      continue
    }
    closeQuote()

    // Unordered list (- item / * item)
    const ulItem = trimmed.match(/^[-*+]\s+(.+)$/)
    if (ulItem) {
      if (listType !== 'ul') {
        closeList()
        blocks.push('<ul>')
        listType = 'ul'
      }
      blocks.push(`<li>${renderInlineMarkdown(ulItem[1])}</li>`)
      continue
    }

    // Ordered list (1. item)
    const olItem = trimmed.match(/^\d+\.\s+(.+)$/)
    if (olItem) {
      if (listType !== 'ol') {
        closeList()
        blocks.push('<ol>')
        listType = 'ol'
      }
      blocks.push(`<li>${renderInlineMarkdown(olItem[1])}</li>`)
      continue
    }

    closeList()
    blocks.push(`<p>${renderInlineMarkdown(trimmed)}</p>`)
  }

  closeList()
  closeQuote()

  return blocks.join('\n')
}

/** Normalize post body for dangerouslySetInnerHTML (HTML or markdown). */
export function preparePostHtml(raw: string | null | undefined): string {
  const text = decodeHtmlEntities((raw ?? '').trim())
  if (!text) return ''

  if (HTML_BLOCK_TAG.test(text)) {
    return text
  }

  return plainTextToHtml(text)
}

/** Strip markdown symbols for plain-text previews and meta descriptions. */
export function stripMarkdown(raw: string | null | undefined): string {
  return (raw ?? '')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^>\s?/gm, '')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/(\*\*|__|~~|\*|_)/g, '')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
}
