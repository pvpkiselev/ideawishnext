import { z } from 'zod'

import { zStringRequired } from '@/shared/zod'

export const zGetIdeaInput = z.object({
  nick: zStringRequired,
})

export type GetIdeaInput = z.infer<typeof zGetIdeaInput>
