/**
 * Shared contact-form validation (used by the client form and the API route).
 * Sanitisation = strip HTML tags and trim; length limits via zod.
 */
import { z } from 'zod'

// Avoid runtime `Function("")` probing so strict CSP without `unsafe-eval` passes cleanly.
z.config({ jitless: true })

export const projectTypes = [
  'work-package',
  'fixed-price',
  'dedicated-centre',
  'catalogue',
  'other',
] as const

export type ProjectType = (typeof projectTypes)[number]

const sanitize = (v: string) => v.replace(/<[^>]*>/g, '').trim()
const sanitizeLine = (v: string) => sanitize(v).replace(/[\r\n]+/g, ' ')

export const contactSchema = z.object({
  name: z.string().min(2, 'Name is required').max(100).transform(sanitizeLine),
  company: z.string().min(2, 'Company is required').max(150).transform(sanitizeLine),
  role: z.string().max(100).optional().transform((v) => (v ? sanitizeLine(v) : v)),
  email: z
    .string()
    .email('A valid email is required')
    .max(150)
    .refine((v) => !/[\r\n<>]/.test(v), 'A valid email is required')
    .transform(sanitizeLine),
  phone: z.string().max(40).optional().transform((v) => (v ? sanitizeLine(v) : v)),
  projectType: z.enum(projectTypes),
  message: z.string().min(10, 'Please add a few details about your project').max(5000).transform(sanitize),
  consent: z.boolean().refine((v) => v === true, { message: 'Consent is required' }),
  website: z.string().max(200).optional(), // honeypot — must stay empty
})

export type ContactInput = z.infer<typeof contactSchema>

/**
 * Attribution captured with the form (not user-editable). Kept separate from
 * contactSchema so the client-side field validation stays unchanged.
 */
export const submissionMetaSchema = z.object({
  sourcePage: z.string().max(300).optional(),
  referrer: z.string().max(1000).optional(),
  utmSource: z.string().max(200).optional(),
  utmMedium: z.string().max(200).optional(),
  utmCampaign: z.string().max(200).optional(),
  utmTerm: z.string().max(200).optional(),
  utmContent: z.string().max(200).optional(),
})

export type SubmissionMeta = z.infer<typeof submissionMetaSchema>
