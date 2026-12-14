'use client'

import { History, X } from 'lucide-react'
import { type KeyboardEvent, useEffect, useId, useRef, useState } from 'react'

type NameHistoryInputProps = {
  id?: string
  value: string
  onChange: (value: string) => void
  history: readonly string[]
  onClearHistory?: () => void
  placeholder: string
  required?: boolean
  pattern?: string
  maxLength?: number
  className: string
}

/** Text input paired with a clean dropdown of previously entered names. */
export function NameHistoryInput({
  id,
  value,
  onChange,
  history,
  onClearHistory,
  placeholder,
  required,
  pattern,
  maxLength = 60,
  className,
}: NameHistoryInputProps) {
  const [isOpen, setIsOpen] = useState(false)
  const listboxId = useId()
  const containerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    function handleOutsideMouseDown(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideMouseDown)
    return () => document.removeEventListener('mousedown', handleOutsideMouseDown)
  }, [])

  const query = value.trim().toLowerCase()
  const suggestions = query
    ? history.filter(
        (item) =>
          item.toLowerCase().includes(query) && item.toLowerCase() !== query,
      )
    : history

  const showDropdown = isOpen && suggestions.length > 0

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape' || event.key === 'Enter') {
      setIsOpen(false)
    }
  }

  return (
    <div ref={containerRef} className="relative min-w-0">
      <input
        id={id}
        required={required}
        pattern={pattern}
        maxLength={maxLength}
        autoComplete="off"
        role="combobox"
        aria-expanded={showDropdown}
        aria-controls={listboxId}
        aria-autocomplete="list"
        value={value}
        onFocus={() => setIsOpen(true)}
        onClick={() => setIsOpen(true)}
        onBlur={() => setIsOpen(false)}
        onKeyDown={handleKeyDown}
        onChange={(event) => {
          onChange(event.target.value)
          setIsOpen(true)
        }}
        placeholder={placeholder}
        className={className}
      />

      {showDropdown && (
        <div
          id={listboxId}
          role="listbox"
          aria-label="Recent name suggestions"
          className="absolute left-0 right-0 top-full z-30 mt-1.5 overflow-hidden rounded-xl border border-border-soft bg-surface-card shadow-card"
        >
          <div className="flex items-center justify-between border-b border-border-soft bg-surface-page px-3.5 py-2">
            <span className="text-[11px] font-bold tracking-wider text-ink-muted uppercase">
              Recent Names
            </span>
            {onClearHistory && (
              <button
                type="button"
                onMouseDown={(event) => {
                  event.preventDefault()
                  onClearHistory()
                  setIsOpen(false)
                }}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink-muted transition hover:text-brand"
              >
                <X className="size-3" aria-hidden="true" />
                <span>Clear</span>
              </button>
            )}
          </div>

          <ul className="max-h-48 overflow-y-auto py-1">
            {suggestions.map((name) => (
              <li key={name} role="option" aria-selected={false}>
                <button
                  type="button"
                  onMouseDown={(event) => {
                    event.preventDefault()
                    onChange(name)
                    setIsOpen(false)
                  }}
                  className="flex min-h-10 w-full items-center gap-2.5 px-3.5 py-2 text-left text-sm font-medium text-ink transition hover:bg-surface-tint hover:text-brand"
                >
                  <History className="size-3.5 shrink-0 text-ink-subtle" aria-hidden="true" />
                  <span className="truncate">{name}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
