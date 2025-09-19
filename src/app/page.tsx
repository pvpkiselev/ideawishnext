import Link from 'next/link'

import AllIdeas from '@/components/ideas/AllIdeas'
import { getIdeasAction } from '@/lib/actions/ideas/getIdeas'

export default async function HomePage() {
  const initialIdeas = await getIdeasAction({
    search: '',
    limit: 10,
  })

  if (!initialIdeas.success) {
    return (
      <div className="mx-auto mt-8 flex min-h-screen max-w-2xl flex-col p-4">
        <div className="text-center text-red-500">Error: {initialIdeas.error}</div>
        <Link href="/ideas/create" className="mt-4 text-center text-blue-500 hover:underline">
          Try creating a new idea
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto mt-8 flex min-h-screen max-w-2xl flex-col">
      <h1 className="mb-8 text-4xl font-bold">Ideas</h1>

      {initialIdeas.data && <AllIdeas initialData={initialIdeas.data} />}

      <Link
        href="/ideas/create"
        className="inline-block rounded-lg border-2 border-current px-4 py-2 text-current transition-all hover:scale-[0.98]"
      >
        Create New Idea
      </Link>
    </div>
  )
}
