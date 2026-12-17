'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowRight, CheckCircle2, Loader2, Paperclip } from 'lucide-react'
import { motion } from 'framer-motion'
import { contactSchema, projectTypes } from '@/lib/validation'
import type { Content } from '@/lib/content'
import type { Locale } from '@/lib/i18n'

type Status = 'idle' | 'loading' | 'success' | 'error'

const UTM_FIELDS = [
  ['utmSource', 'utm_source'],
  ['utmMedium', 'utm_medium'],
  ['utmCampaign', 'utm_campaign'],
  ['utmTerm', 'utm_term'],
  ['utmContent', 'utm_content'],
] as const

function appendAttribution(data: FormData) {
  try {
    data.set('sourcePage', window.location.pathname.slice(0, 300))
    data.set('referrer', document.referrer.slice(0, 1000))
    const search = new URLSearchParams(window.location.search)
    for (const [field, param] of UTM_FIELDS) {
      data.set(field, (search.get(param) ?? '').slice(0, 200))
    }
  } catch {
    /* Attribution is best-effort; never block submission. */
  }
}

/**
 * Contact / RFQ form. Posts multipart data (optional PDF ≤ 10 MB) to
 * /api/contact. Client-side zod validation with inline messages; the
 * server re-validates everything. Supports ?type=<projectType> preselect.
 */
type ContactFormContent = Pick<Content['contact'], 'form' | 'honeypotLabel'>

export function ContactForm({ content, lang }: { content: ContactFormContent; lang: Locale }) {
  const c = content.form
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [fileName, setFileName] = useState('')
  const [projectType, setProjectType] = useState('')
  const submittingRef = useRef(false)

  useEffect(() => {
    const preset = new URLSearchParams(window.location.search).get('type')
    if (preset && (projectTypes as readonly string[]).includes(preset)) {
      setProjectType(preset)
    }
  }, [])

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (submittingRef.current) return
    const form = e.currentTarget
    const data = new FormData(form)
    appendAttribution(data)

    const uploadedFile = data.get('file')
    if (uploadedFile instanceof File && uploadedFile.size > 0) {
      if (uploadedFile.size > 10 * 1024 * 1024) {
        setFieldErrors({ file: c.validation.fileSize })
        setStatus('error')
        setError(c.errorMessage)
        return
      }
      if (uploadedFile.type && uploadedFile.type !== 'application/pdf') {
        setFieldErrors({ file: c.validation.fileType })
        setStatus('error')
        setError(c.errorMessage)
        return
      }
    }

    /* Client-side validation (same schema as the server). */
    const parsed = contactSchema.safeParse({
      name: data.get('name'),
      company: data.get('company'),
      role: data.get('role') ?? '',
      email: data.get('email'),
      phone: data.get('phone') ?? '',
      projectType: data.get('projectType'),
      message: data.get('message'),
      consent: data.get('consent') === 'true' || data.get('consent') === 'on',
      website: data.get('website') ?? '',
    })
    if (!parsed.success) {
      const errs: Record<string, string> = {}
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form')
        const validation = c.validation
        const message = key === 'email'
          ? validation.email
          : key === 'projectType'
            ? validation.projectType
            : key === 'message'
              ? validation.message
              : key === 'consent'
                ? validation.consent
                : validation.required
        if (!errs[key]) errs[key] = message
      }
      setFieldErrors(errs)
      setStatus('error')
      setError(c.errorMessage)
      return
    }

    setFieldErrors({})
    submittingRef.current = true
    setStatus('loading')
    setError('')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        body: data,
        headers: { 'x-site-locale': lang },
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok || !json.ok) {
        setStatus('error')
        setError(json.error || c.errorMessage)
        return
      }
      setStatus('success')
      form.reset()
      setFileName('')
      setProjectType('')
    } catch {
      setStatus('error')
      setError(c.errorMessage)
    } finally {
      submittingRef.current = false
    }
  }

  if (status === 'success') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="panel p-8 sm:p-10"
        role="status"
      >
        <span className="relative grid h-14 w-14 place-items-center rounded-full bg-accent/10 text-accent">
          <span aria-hidden data-loop="" className="absolute inset-0 animate-pulse-ring rounded-full bg-accent/20" />
          <CheckCircle2 size={30} aria-hidden />
        </span>
        <h3 className="mt-6 font-display wide text-h3 text-fg">{c.successTitle}</h3>
        <p className="mt-3 max-w-measure text-copy text-fg-body">{c.successMessage}</p>
      </motion.div>
    )
  }

  const inputCls =
    'field w-full rounded-none border-b border-fg/25 bg-transparent py-3 text-copy text-fg placeholder:text-fg-muted/60 transition-colors duration-200 hover:border-fg/50 focus:border-accent focus:outline-none aria-[invalid=true]:border-danger'
  const labelCls = 'block text-small font-semibold text-fg'
  const errCls = 'mt-2 text-small font-medium text-danger'

  const fieldError = (key: string) =>
    fieldErrors[key] ? <p id={`error-${key}`} className={errCls} role="alert">{fieldErrors[key]}</p> : null

  return (
    <form onSubmit={onSubmit} className="space-y-8" noValidate>
      <input type="hidden" name="lang" value={lang} />
      {/* Honeypot — invisible to humans, filled by bots. */}
      <div className="hidden" aria-hidden="true">
        <label>
          {content.honeypotLabel}
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-8 sm:grid-cols-2">
        <div className="field-wrap">
          <label className={labelCls} htmlFor="name">
            {c.name} *
          </label>
          <input id="name" name="name" required maxLength={100} className={inputCls} autoComplete="name" aria-invalid={Boolean(fieldErrors.name)} aria-describedby={fieldErrors.name ? 'error-name' : undefined} />
          {fieldError('name')}
        </div>
        <div className="field-wrap">
          <label className={labelCls} htmlFor="company">
            {c.company} *
          </label>
          <input id="company" name="company" required maxLength={150} className={inputCls} autoComplete="organization" aria-invalid={Boolean(fieldErrors.company)} aria-describedby={fieldErrors.company ? 'error-company' : undefined} />
          {fieldError('company')}
        </div>
      </div>

      <div className="grid gap-8 sm:grid-cols-2">
        <div className="field-wrap">
          <label className={labelCls} htmlFor="role">
            {c.role}
          </label>
          <input id="role" name="role" maxLength={100} className={inputCls} />
        </div>
        <div className="field-wrap">
          <label className={labelCls} htmlFor="phone">
            {c.phone}
          </label>
          <input id="phone" name="phone" type="tel" maxLength={40} className={inputCls} autoComplete="tel" />
        </div>
      </div>

      <div className="field-wrap">
        <label className={labelCls} htmlFor="email">
          {c.email} *
        </label>
        <input id="email" name="email" type="email" required maxLength={150} className={inputCls} autoComplete="email" aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? 'error-email' : undefined} />
        {fieldError('email')}
      </div>

      <div className="field-wrap">
        <label className={labelCls} htmlFor="projectType">
          {c.projectType} *
        </label>
        <select
          id="projectType"
          name="projectType"
          required
          value={projectType}
          onChange={(e) => setProjectType(e.target.value)}
          className={`${inputCls} min-w-0 max-w-full`}
          aria-invalid={Boolean(fieldErrors.projectType)}
          aria-describedby={fieldErrors.projectType ? 'error-projectType' : undefined}
        >
          <option value="" disabled>
            {c.projectTypePlaceholder}
          </option>
          {projectTypes.map((t) => (
            <option key={t} value={t}>
              {c.projectTypes[t]}
            </option>
          ))}
        </select>
        {fieldError('projectType')}
      </div>

      <div className="field-wrap">
        <label className={labelCls} htmlFor="message">
          {c.message} *
        </label>
        <textarea id="message" name="message" required minLength={10} maxLength={5000} rows={4} className={inputCls} aria-invalid={Boolean(fieldErrors.message)} aria-describedby={fieldErrors.message ? 'error-message' : undefined} />
        {fieldError('message')}
      </div>

      <div>
        <span className={labelCls} id="file-label">
          {c.file}
        </span>
        <label
          className="mt-3 flex min-h-[56px] min-w-0 max-w-full cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-fg/30 px-4 py-3 text-copy text-fg-muted transition-colors duration-200 hover:border-accent hover:bg-accent/[0.04] focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent"
        >
          <Paperclip size={18} className="shrink-0 text-accent" aria-hidden />
          <span id="file-hint" className="min-w-0 flex-1 truncate">{fileName || c.fileHint}</span>
          <input
            id="file"
            name="file"
            type="file"
            accept="application/pdf,.pdf"
            className="sr-only"
            aria-labelledby="file-label"
            aria-invalid={Boolean(fieldErrors.file)}
            aria-describedby={fieldErrors.file ? 'file-hint error-file' : 'file-hint'}
            onChange={(e) => setFileName(e.target.files?.[0]?.name ?? '')}
          />
        </label>
        {fieldError('file')}
      </div>

      <div>
        <label className="flex items-start gap-3 text-copy leading-relaxed text-fg-body">
          <input id="consent" type="checkbox" name="consent" value="true" required aria-invalid={Boolean(fieldErrors.consent)} aria-describedby={fieldErrors.consent ? 'error-consent' : undefined} className="mt-1 h-5 w-5 shrink-0 accent-accent" />
          <span>{c.consent} *</span>
        </label>
        {fieldError('consent')}
      </div>

      {status === 'error' && !Object.keys(fieldErrors).length && (
        <p role="alert" className="text-copy text-danger">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={status === 'loading'}
        data-magnetic=""
        className="btn btn-primary"
      >
        {c.submit}
        <span aria-hidden className="btn-arrow">
          {status === 'loading' ? <Loader2 size={16} className="animate-spin" /> : <ArrowRight size={16} />}
        </span>
      </button>
      <p className="text-small text-fg-muted">{c.privacyNote}</p>
    </form>
  )
}
