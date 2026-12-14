'use client'

import { type FormEvent, useEffect, useState } from 'react'
import {
  type CalculatorMode,
  type Gender,
  getModeSlug,
  validateCoupleNames,
} from '@/lib/calculator'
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

    const error = validateCoupleNames(firstName, secondName)
    if (error) {
      setValidationError(error)
      return
    }

    const trimmedFirst = firstName.trim().replace(/\s+/g, ' ')
    const trimmedSecond = secondName.trim().replace(/\s+/g, ' ')

    setValidationError(null)
    setFirstName(trimmedFirst)
    setSecondName(trimmedSecond)
    setSubmittedPair({
      firstName: trimmedFirst,
      secondName: trimmedSecond,
      firstGender,
      secondGender,
      mode,
    })
  }

  function handleReset() {
    setFirstName('')
    setSecondName('')
    setValidationError(null)
    setSubmittedPair(null)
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
    handleReset,
  }
}
