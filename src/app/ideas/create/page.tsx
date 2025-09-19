'use client'

import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'

import SignInButton from '@/components/SignInButton'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { createIdeaAction } from '@/lib/actions/ideas/createIdea'
import { zCreateIdeaInput } from '@/lib/actions/ideas/createIdea/input'
import { useForm } from '@/lib/hooks/useForm'

export default function CreateIdeaPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const { form, buttonProps, alertProps, handleSubmitWrapper } = useForm({
    initialValues: {
      name: '',
      nick: '',
      description: '',
      text: '',
    },
    validationSchema: zCreateIdeaInput,
    onFormSubmit: async (values) => {
      await createIdeaAction(values)
    },
    onSuccess: () => {
      router.push('/')
    },
    successMessage: 'Idea created',
    showValidationAlert: true,
  })

  if (status === 'loading') {
    return (
      <div className="flex h-[calc(100vh-4rem)] flex-col items-center justify-center">
        <p>Loading...</p>
      </div>
    )
  }

  if (!session?.user?.id) {
    return (
      <div className="flex h-[calc(100vh-4rem)] flex-col items-center justify-center space-y-4">
        <p>You must be signed in to create a idea.</p>
        <SignInButton />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl p-4">
      <h1 className="mb-6 text-2xl font-bold">Create New Idea</h1>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmitWrapper)} className="space-y-6">
          <FormField
            control={form.control}
            name="name"
            render={({ field, fieldState }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input {...field} className="w-full rounded-lg border px-4 py-2" />
                </FormControl>
                {fieldState.error && <FormMessage>{fieldState.error.message}</FormMessage>}
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="nick"
            render={({ field, fieldState }) => (
              <FormItem>
                <FormLabel>Nick</FormLabel>
                <FormControl>
                  <Input {...field} className="w-full rounded-lg border px-4 py-2" />
                </FormControl>
                {fieldState.error && <FormMessage>{fieldState.error.message}</FormMessage>}
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="description"
            render={({ field, fieldState }) => (
              <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Input {...field} className="w-full rounded-lg border px-4 py-2" />
                </FormControl>
                {fieldState.error && <FormMessage>{fieldState.error.message}</FormMessage>}
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="text"
            render={({ field, fieldState }) => (
              <FormItem>
                <FormLabel>Text</FormLabel>
                <FormControl>
                  <Textarea {...field} rows={6} className="w-full rounded-lg border px-4 py-2" />
                </FormControl>
                {fieldState.error && <FormMessage>{fieldState.error.message}</FormMessage>}
              </FormItem>
            )}
          />

          <Alert {...alertProps}>
            <AlertTitle>{alertProps.children}</AlertTitle>
          </Alert>

          <Button type="submit" {...buttonProps}>
            Create Idea
          </Button>
        </form>
      </Form>
    </div>
  )
}
