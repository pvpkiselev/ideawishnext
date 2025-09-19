'use server'

import 'server-only'

import { prisma } from '@/lib/prismaClient'
import { FormState } from '@/lib/types/formState'

import { auth } from '../../../../../auth'

import { CreateIdeaInput, zCreateIdeaInput } from './input'

export const createIdeaAction = async (values: CreateIdeaInput): Promise<FormState> => {
  const session = await auth()
  if (!session?.user?.id) {
    return { success: false, error: 'Unauthorized' }
  }

  const parsed = zCreateIdeaInput.safeParse(values)

  if (!parsed.success) {
    return {
      success: false,
      error: 'Validation failed',
      issues: parsed.error.issues,
    }
  }

  const { name, nick, description, text } = parsed.data

  try {
    const existingIdea = await prisma.idea.findUnique({
      where: {
        nick: nick,
      },
    })

    if (existingIdea) {
      return { success: false, error: 'Idea with this nick already exists' }
    }

    await prisma.idea.create({
      data: {
        name,
        nick,
        description,
        text,
        author: {
          connect: { id: session.user?.id },
        },
      },
    })
    return { success: true }
  } catch (error) {
    console.error('Failed to create idea:', error)
    return { success: false, error: 'Failed to create idea due to a server error.' }
  }
}
