'use client'

import { useInfiniteQuery } from '@tanstack/react-query'
import Link from 'next/link'
import InfiniteScroll from 'react-infinite-scroller'

import { useLayoutContentRef } from '@/context/LayoutContentRefContext'
import { getIdeasAction } from '@/lib/actions/ideas/getIdeas'
import { SuccessGetIdeasOutput } from '@/lib/actions/ideas/getIdeas/input'

interface AllIdeasProps {
  initialData: SuccessGetIdeasOutput['data']
}

export default function AllIdeas({ initialData }: AllIdeasProps) {
  const layoutContentElRef = useLayoutContentRef()

  const { data, error, isLoading, isError, hasNextPage, fetchNextPage, isFetchingNextPage, isRefetching } =
    useInfiniteQuery({
      queryKey: ['ideas', { search: '' }],
      queryFn: async ({ pageParam = undefined }: { pageParam?: number }) => {
        const response = await getIdeasAction({
          cursor: pageParam,
          limit: 10,
          search: '',
        })

        if (!response.success) {
          throw new Error(response.error)
        }

        return response.data
      },
      getNextPageParam: (lastPage) => {
        return lastPage?.nextCursor
      },
      initialData: {
        pageParams: [undefined],
        pages: [initialData],
      },
      initialPageParam: undefined,
    })

  if (isLoading || isRefetching) {
    return <div className="text-center">Loading ideas...</div>
  }

  if (isError) {
    return <div className="text-center text-red-500">Error loading ideas: {error.message}</div>
  }

  if (!data || !data.pages[0]?.ideas.length) {
    return <div className="text-center">No ideas data available.</div>
  }

  const allIdeas = data.pages.flatMap((page) => page?.ideas || [])

  return (
    <div className="mb-2 flex max-w-2xl flex-col space-y-4">
      <InfiniteScroll
        threshold={250}
        loadMore={() => {
          if (!isFetchingNextPage && hasNextPage) {
            void fetchNextPage()
          }
        }}
        hasMore={!!hasNextPage}
        loader={<div key="loader">Loading…</div>}
        getScrollParent={() => layoutContentElRef.current}
        useWindow={
          (layoutContentElRef.current && getComputedStyle(layoutContentElRef.current).overflow !== 'auto') || false
        }
      >
        {allIdeas.map((idea) => (
          <Link
            key={idea.id}
            href={`/ideas/${idea.nick}`}
            className="flex flex-col rounded-lg px-2 py-2 transition-all hover:bg-neutral-100 hover:underline dark:hover:bg-neutral-800"
          >
            <span className="text-lg font-semibold">{idea.name}</span>
            <span className="text-sm">by {idea.nick}</span>
          </Link>
        ))}
      </InfiniteScroll>
    </div>
  )
}
