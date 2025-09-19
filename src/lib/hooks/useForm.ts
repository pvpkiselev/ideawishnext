'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo, useState } from 'react'
import { useForm as useRHF } from 'react-hook-form'
import { z } from 'zod'

import { AlertPropsType } from '@/components/ui/alert'

export const useForm = <TZodSchema extends z.ZodTypeAny>({
  successMessage = false,
  showValidationAlert = false,
  initialValues = {},
  validationSchema,
  onFormSubmit,
  onSuccess,
}: {
  successMessage?: string | false
  showValidationAlert?: boolean
  initialValues?: z.infer<TZodSchema>
  validationSchema: TZodSchema
  onFormSubmit?: (values: z.infer<TZodSchema>) => Promise<void> | void
  onSuccess?: () => void
}) => {
  const [submittingError, setSubmittingError] = useState<Error | null>(null)
  const [isSubmittedSuccessfully, setIsSubmittedSuccessfully] = useState(false)

  const form = useRHF<z.infer<TZodSchema>>({
    resolver: validationSchema ? zodResolver(validationSchema) : undefined,
    defaultValues: initialValues,
  })

  const handleSubmitWrapper = async (values: z.infer<TZodSchema>) => {
    if (!onFormSubmit) {
      return
    }

    try {
      setSubmittingError(null)
      setIsSubmittedSuccessfully(false)

      await onFormSubmit(values)

      form.reset(initialValues)
      setIsSubmittedSuccessfully(true)

      if (onSuccess) {
        onSuccess()
      }

      setTimeout(() => {
        setIsSubmittedSuccessfully(false)
      }, 3000)
    } catch (error) {
      if (error instanceof Error) {
        setSubmittingError(error)
      } else {
        setSubmittingError(new Error('An unknown error occurred.'))
      }

      setIsSubmittedSuccessfully(false)
    }
  }

  const alertProps: AlertPropsType = useMemo(() => {
    if (submittingError) {
      return { hidden: false, children: submittingError.message, variant: 'destructive' }
    }

    if (isSubmittedSuccessfully && successMessage) {
      return { hidden: false, children: successMessage, variant: 'success' }
    }

    if (showValidationAlert && !form.formState.isValid && form.formState.isSubmitted) {
      return { hidden: false, children: 'Some fields are invalid', variant: 'destructive' }
    }

    return { hidden: true, children: null, variant: 'default' }
  }, [
    submittingError,
    isSubmittedSuccessfully,
    successMessage,
    showValidationAlert,
    form.formState.isValid,
    form.formState.isSubmitted,
  ])

  const buttonProps = useMemo(() => {
    return {
      disabled: form.formState.isSubmitting,
    }
  }, [form.formState.isSubmitting])

  return {
    form,
    alertProps,
    buttonProps,
    handleSubmitWrapper,
  }
}
