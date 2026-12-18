import type { CalculatorMode, Gender } from '@/lib/calculator'
import type { ZodiacSign } from '@/lib/zodiac'

const LOVE_KEY = 'lc_love_result_session'
const ZODIAC_KEY = 'lc_zodiac_session'
const FLAMES_KEY = 'lc_flames_session'

export type LoveResultSession = {
  firstName: string
  secondName: string
  firstGender: Gender
  secondGender: Gender
  mode: CalculatorMode
}

export type ZodiacSession = {
  yourSign: ZodiacSign
  theirSign: ZodiacSign
  hasResult: boolean
  shouldScroll?: boolean
}

export type FlamesSession = {
  firstName: string
  secondName: string
  hasResult: boolean
}

function writeSession<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage quota or private-mode restriction errors
  }
}

function readSession<T>(key: string): T | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.sessionStorage.getItem(key)
    if (!raw) return null
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

function removeSession(key: string): void {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.removeItem(key)
  } catch {
    // Ignore storage restriction errors
  }
}

export function saveLoveResultSession(data: LoveResultSession): void {
  writeSession(LOVE_KEY, data)
}

export function loadLoveResultSession(): LoveResultSession | null {
  return readSession<LoveResultSession>(LOVE_KEY)
}

export function clearLoveResultSession(): void {
  removeSession(LOVE_KEY)
}

export function saveZodiacSession(data: ZodiacSession): void {
  writeSession(ZODIAC_KEY, data)
}

export function loadZodiacSession(): ZodiacSession | null {
  return readSession<ZodiacSession>(ZODIAC_KEY)
}

export function clearZodiacSession(): void {
  removeSession(ZODIAC_KEY)
}

export function saveFlamesSession(data: FlamesSession): void {
  writeSession(FLAMES_KEY, data)
}

export function loadFlamesSession(): FlamesSession | null {
  return readSession<FlamesSession>(FLAMES_KEY)
}

export function clearFlamesSession(): void {
  removeSession(FLAMES_KEY)
}
