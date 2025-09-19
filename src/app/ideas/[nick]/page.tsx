import { notFound } from 'next/navigation'

import { getIdeaAction } from '@/lib/actions/ideas/getIdea'

interface IdeaPageProps {
  params: {
    nick: string
  }
}

export default async function IdeaPage({ params }: IdeaPageProps) {
  const { nick } = params

  const result = await getIdeaAction({ nick })

  if (!result.success) {
    console.error(`Error fetching idea with nick '${nick}':`, result.error)
    notFound()
  }

  const idea = result.data?.idea

  return (
    <div className="mx-auto mt-8 flex min-h-screen max-w-2xl flex-col">
      {idea && (
        <article className="w-full max-w-2xl">
          <h1 className="mb-2 text-2xl font-bold sm:text-3xl md:text-4xl">{idea.name}</h1>
          <p className="text-sm sm:text-base">by {idea.authorId}</p>
          <div className="prose prose-gray prose-sm sm:prose-base lg:prose-lg mt-4 sm:mt-8">
            {idea.description || 'No content available.'}
          </div>
        </article>
      )}
    </div>
  )
}
