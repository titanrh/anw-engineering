import { NextResponse } from 'next/server'

export function seeOther(_request: Request, path: string): NextResponse {
  const safePath = path.startsWith('/') && !path.startsWith('//') && !/[\r\n]/.test(path) ? path : '/admin'
  return new NextResponse(null, {
    status: 303,
    headers: {
      Location: safePath,
      'Cache-Control': 'no-store, max-age=0',
    },
  })
}

export function formText(form: FormData, key: string, max = 500): string {
  const value = form.get(key)
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[char]!)
}

/** One-time HTML responses (TOTP enrolment, generated passwords). */
export function adminHtml(title: string, body: string, status = 200): NextResponse {
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow,noarchive">
<title>${escapeHtml(title)} | ANW Admin</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#F3F4F8;color:#1B2233;font:15px/1.6 "Inter Tight",system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:760px;margin:0 auto;padding:48px 24px 80px}
.card{background:#fff;border:1px solid rgba(10,31,75,.12);border-radius:2px;padding:28px}
.eyebrow{font:11px/1.5 ui-monospace,SFMono-Regular,monospace;letter-spacing:.08em;text-transform:uppercase;color:#5B6478;margin:0 0 8px}
h1{font-size:26px;line-height:1.2;margin:0 0 16px;color:#0A1F4B;font-weight:600}
h2{font-size:16px;margin:24px 0 8px;color:#0A1F4B}
p{margin:0 0 14px}
code,.code{display:block;background:#F3F4F8;border:1px solid rgba(10,31,75,.12);border-radius:2px;padding:12px;font:13px/1.6 ui-monospace,SFMono-Regular,Menlo,monospace;word-break:break-all;color:#0A1F4B}
.codes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0 20px;padding:0;list-style:none}
.codes li{background:#F3F4F8;border:1px solid rgba(10,31,75,.12);padding:8px 10px;font:13px/1.4 ui-monospace,SFMono-Regular,Menlo,monospace}
label{display:block;margin:16px 0 6px;font:11px/1.5 ui-monospace,SFMono-Regular,monospace;letter-spacing:.08em;text-transform:uppercase;color:#5B6478}
input{width:100%;padding:10px 12px;border:1px solid rgba(10,31,75,.2);border-radius:2px;font:inherit;background:#fff;color:#1B2233}
input:focus-visible{outline:2px solid #1A3A8A;outline-offset:2px}
button,.button{display:inline-flex;align-items:center;justify-content:center;min-height:42px;margin-top:20px;padding:0 20px;border:0;border-radius:2px;background:#0A1F4B;color:#fff;font:600 14px/1 inherit;cursor:pointer;text-decoration:none}
a{color:#1A3A8A}
.muted{color:#5B6478;font-size:13px}
</style>
</head>
<body><main><div class="card">${body}</div></main></body>
</html>`
  return new NextResponse(html, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store, max-age=0',
      'X-Robots-Tag': 'noindex, nofollow, noarchive',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
    },
  })
}
