'use client'

import { type FormEvent, useState } from 'react'
import { FlamesInteractiveCard } from '@/components/flames/FlamesInteractiveCard'
import { type FlamesResultDetails, calculateFlamesResult } from '@/lib/flames'
import { useNameHistory } from '@/lib/useNameHistory'

export function FlamesCalculatorTab() {
  const [firstName, setFirstName] = useState('')
  const [secondName, setSecondName] = useState('')
  const [validationError, setValidationError] = useState<string | null>(null)
  const [submittedPair, setSubmittedPair] = useState<{
    firstName: string
    secondName: string
  } | null>(null)
  const { history, saveNames, clearHistory } = useNameHistory()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmedFirst = firstName.trim().replace(/\s+/g, ' ')
    const trimmedSecond = secondName.trim().replace(/\s+/g, ' ')

    if (!trimmedFirst || !trimmedSecond) {
      setValidationError('Please enter both names to calculate your FLAMES result.')
      return
    }

    setValidationError(null)
    saveNames(trimmedFirst, trimmedSecond)
    setSubmittedPair({ firstName: trimmedFirst, secondName: trimmedSecond })
  }

  function handleReset() {
    setSubmittedPair(null)
    setValidationError(null)
  }

  const result: FlamesResultDetails | null = submittedPair
    ? calculateFlamesResult(submittedPair.firstName, submittedPair.secondName)
    : null

  return (
    <FlamesInteractiveCard
      variant="tab"
      firstName={firstName}
      secondName={secondName}
      onFirstNameChange={(value) => {
        setFirstName(value)
        if (validationError) setValidationError(null)
      }}
      onSecondNameChange={(value) => {
        setSecondName(value)
        if (validationError) setValidationError(null)
      }}
      result={result}
      validationError={validationError}
      onSubmit={handleSubmit}
      onReset={handleReset}
      nameHistory={history}
      onClearHistory={clearHistory}
    />
  )
}
