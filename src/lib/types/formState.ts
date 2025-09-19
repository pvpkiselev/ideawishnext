import { ZodIssue } from 'zod'

export type FormState = { success: true } | { success: false; error: string; issues?: ZodIssue[] } | null
