'use client'

import { type FormEvent, useEffect, useState } from 'react'
import { type CalculatorMode, type Gender, getModeSlug } from '@/lib/calculator'
import { type LoveResultDetails, getLoveResultDetails } from '@/lib/resultDetails'

export function useCalculator(initialMode: CalculatorMode = 'Love') {
  const [firstName, setFirstName] = useState('')
  const [secondName, setSecondName] = useState('')
  const [firstGender, setFirstGender] = useState<Gender>('male')
  const [secondGender, setSecondGender] = useState<Gender>('female')
  const [mode, setMode] = useState<CalculatorMode>(initialMode)
  const [validationError, setValidationError] = useState<string | null>(null)
  const [submittedPair, setSubmittedPair] = useState<{
    firstName: string
    secondName: string
    firstGender: Gender
    secondGender: Gender
    mode: CalculatorMode
  } | null>(null)

  useEffect(() => {
    setMode(initialMode)
    setValidationError(null)
    setSubmittedPair(null)
  }, [initialMode])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!firstName.trim() || !secondName.trim()) {
      setValidationError('Please enter both names to calculate your score.')
      return
    }

    setValidationError(null)
    setSubmittedPair({
      firstName,
      secondName,
      firstGender,
      secondGender,
      mode,
    })
  }

  function handleFirstNameChange(value: string) {
    setFirstName(value)
    if (validationError) setValidationError(null)
    if (submittedPair) setSubmittedPair(null)
  }

  function handleSecondNameChange(value: string) {
    setSecondName(value)
    if (validationError) setValidationError(null)
    if (submittedPair) setSubmittedPair(null)
  }

  function handleFirstGenderChange(gender: Gender) {
    setFirstGender(gender)
    if (submittedPair) {
      setSubmittedPair({ ...submittedPair, firstGender: gender })
    }
  }

  function handleSecondGenderChange(gender: Gender) {
    setSecondGender(gender)
    if (submittedPair) {
      setSubmittedPair({ ...submittedPair, secondGender: gender })
    }
  }

  function handleSelectMode(nextMode: CalculatorMode) {
    setMode(nextMode)
    setValidationError(null)
    setSubmittedPair(null)
  }

  const previewDetails: LoveResultDetails | null = submittedPair
    ? getLoveResultDetails(
        submittedPair.firstName,
        submittedPair.secondName,
        submittedPair.mode,
        submittedPair.firstGender,
        submittedPair.secondGender,
      )
    : null

  const fullResultHref = submittedPair
    ? `/result?${new URLSearchParams({
        first: submittedPair.firstName,
        second: submittedPair.secondName,
        fg: submittedPair.firstGender,
        sg: submittedPair.secondGender,
        mode: getModeSlug(submittedPair.mode),
      }).toString()}`
    : null

  return {
    mode,
    firstName,
    secondName,
    firstGender,
    secondGender,
    validationError,
    previewDetails,
    fullResultHref,
    handleFirstNameChange,
    handleSecondNameChange,
    handleFirstGenderChange,
    handleSecondGenderChange,
    handleSelectMode,
    handleSubmit,
  }
}
