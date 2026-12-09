'use client'

import { type FormEvent, useEffect, useState } from 'react'
import {
  type CalculatorMode,
  calculateCompatibilityHash,
  getScoreFromHash,
} from '@/lib/calculator'

export function useCalculator(initialMode: CalculatorMode = 'Love') {
  const [firstName, setFirstName] = useState('')
  const [secondName, setSecondName] = useState('')
  const [mode, setMode] = useState<CalculatorMode>(initialMode)
  const [resultHash, setResultHash] = useState<number | null>(null)
  const [pair, setPair] = useState('')

  useEffect(() => {
    setMode(initialMode)
    setResultHash(null)
  }, [initialMode])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!firstName.trim() || !secondName.trim()) return

    setResultHash(calculateCompatibilityHash(firstName, secondName, mode))
    setPair(`${firstName.trim()} & ${secondName.trim()}`)
  }

  function handleFirstNameChange(value: string) {
    setFirstName(value)
    setResultHash(null)
  }

  function handleSecondNameChange(value: string) {
    setSecondName(value)
    setResultHash(null)
  }

  function handleSelectMode(nextMode: CalculatorMode) {
    setMode(nextMode)
    setResultHash(null)
  }

  return {
    mode,
    firstName,
    secondName,
    pair,
    score: getScoreFromHash(resultHash),
    handleFirstNameChange,
    handleSecondNameChange,
    handleSelectMode,
    handleSubmit,
  }
}
