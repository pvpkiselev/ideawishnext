'use server'

import 'server-only'

import _ from 'lodash'

import { prisma } from '@/lib/prismaClient'

import { GetIdeasInput, zGetIdeasInput } from './input'

export const getIdeasAction = async (input: GetIdeasInput) => {
  const parsed = zGetIdeasInput.safeParse(input)
  if (!parsed.success) {
    return {
      success: false,
      error: 'Validation failed',
      issues: parsed.error.issues,
    }
  }

  const whereCondition = parsed.data.search
    ? {
        OR: [
          { name: { contains: parsed.data.search, mode: 'insensitive' as const } },
          { description: { contains: parsed.data.search, mode: 'insensitive' as const } },
          { text: { contains: parsed.data.search, mode: 'insensitive' as const } },
        ],
        blockedAt: null,
      }
    : {
        blockedAt: null,
      }

  try {
    const rawIdeas = await prisma.idea.findMany({
      select: {
        id: true,
        nick: true,
        name: true,
        description: true,
        serialNumber: true,
        text: true,
        _count: {
          select: {
            ideasLikes: true,
          },
        },
      },
      where: whereCondition,
      orderBy: [
        {
          createdAt: 'desc',
        },
        {
          serialNumber: 'asc',
        },
      ],
      cursor: input.cursor ? { serialNumber: input.cursor } : undefined,
      take: input.limit + 1,
    })

    const nextIdea = rawIdeas.at(input.limit)
    const nextCursor = nextIdea?.serialNumber
    const rawIdeasExceptNext = rawIdeas.slice(0, input.limit)
    const ideasExceptNext = rawIdeasExceptNext.map((idea) => {
      return {
        ..._.omit(idea, ['_count']),
        likesCount: idea._count.ideasLikes,
      }
    })

    return { success: true, data: { ideas: ideasExceptNext, nextCursor } }
  } catch (error) {
    console.error('Failed to get ideas list:', error)
    return { success: false, error: 'Failed to get ideas list due to a server error.' }
  }
}
