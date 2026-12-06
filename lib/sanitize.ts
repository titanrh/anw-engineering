/**
 * Untrusted content handling for the admin.
 *
 * Inbound email HTML is never rendered as-is. It is reduced to a small,
 * safe allow-list (no scripts, styles, forms, iframes or remote images) and
 * every link is forced to open safely. Plain-text views strip all markup.
 */
import sanitizeHtml from 'sanitize-html'

const SAFE_TAGS = [
  'p', 'br', 'hr', 'strong', 'b', 'em', 'i', 'u', 's', 'blockquote',
  'ul', 'ol', 'li', 'a', 'code', 'pre',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'caption',
  'span', 'div',
]

export function sanitizeUntrustedHtml(input: string | null | undefined): string {
  if (!input) return ''
  return sanitizeHtml(input, {
    allowedTags: SAFE_TAGS,
    allowedAttributes: {
      a: ['href', 'title'],
      th: ['colspan', 'rowspan', 'scope'],
      td: ['colspan', 'rowspan'],
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    allowProtocolRelative: false,
    disallowedTagsMode: 'discard',
    transformTags: {
      a: (tagName, attribs) => ({
        tagName,
        attribs: {
          ...attribs,
          rel: 'noopener noreferrer nofollow',
          target: '_blank',
        },
      }),
    },
  })
}

export function sanitizeUntrustedText(input: string | null | undefined): string {
  if (!input) return ''
  return sanitizeHtml(input, { allowedTags: [], allowedAttributes: {} }).trim()
}

/** Truncate untrusted text for list previews without splitting a tag. */
export function previewText(input: string | null | undefined, max = 180): string {
  const text = sanitizeUntrustedText(input).replace(/\s+/g, ' ').trim()
  return text.length > max ? `${text.slice(0, max - 1)}…` : text
}
