import { z, ZodIssue } from 'zod'

import { zStringOptional } from '@/shared/zod'

export const zGetIdeasInput = z.object({
  cursor: z.coerce.number().optional(),
  limit: z.number().min(1).max(100).default(10),
  search: zStringOptional,
})

export type GetIdeasInput = z.infer<typeof zGetIdeasInput>

export type GetIdeasOutput =
  | {
      success: true
      data: {
        ideas: {
          id: string
          nick: string
          name: string
          description: string
          text: string
          likesCount: number
        }[]
        nextCursor: number | undefined
      }
    }
  | {
      success: false
      error: string
      issues?: ZodIssue[]
    }

export type SuccessGetIdeasOutput = Extract<GetIdeasOutput, { success: true }>
