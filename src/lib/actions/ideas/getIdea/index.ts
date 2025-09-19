'use server'

import 'server-only'

import _ from 'lodash'

import { prisma } from '@/lib/prismaClient'

import { auth } from '../../../../../auth'

import { GetIdeaInput, zGetIdeaInput } from './input'

export const getIdeaAction = async (input: GetIdeaInput) => {
  const session = await auth()
  const userId = session?.user?.id

  const parsed = zGetIdeaInput.safeParse(input)

  if (!parsed.success) {
    return { success: false, error: 'Validation failed', issues: parsed.error.issues }
  }

  try {
    const rawIdea = await prisma.idea.findUnique({
      where: {
        nick: parsed.data.nick,
      },
      include: {
        author: {
          select: {
            id: true,
            nick: true,
            name: true,
          },
        },
        ideasLikes: {
          select: {
            id: true,
          },
          where: {
            userId: userId,
          },
        },
        _count: {
          select: {
            ideasLikes: true,
          },
        },
      },
    })

    if (!rawIdea) {
      return { success: false, error: 'Idea not found' }
    }

    if (rawIdea.blockedAt) {
      return { success: false, error: 'Idea is blocked by administrator' }
    }

    const isLikedByMe = !!rawIdea?.ideasLikes.length
    const likesCount = rawIdea?._count.ideasLikes || 0
    const idea = rawIdea && { ..._.omit(rawIdea, ['ideasLikes', '_count']), isLikedByMe, likesCount }

    return { success: true, data: { idea } }
  } catch (error) {
    console.error('Failed to get idea:', error)
    return { success: false, error: 'Failed to get idea due to a server error.' }
  }
}
