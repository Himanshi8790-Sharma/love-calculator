import type { FormEvent } from 'react'
import { HeartIcon } from '@/components/icons/HeartIcon'
import { MODE_SECOND_LABELS, PRIMARY_BUTTON_CLASS } from '@/data/content'
import { type CalculatorMode, getCompatibilityMessage } from '@/lib/calculator'

type CalculatorCardProps = {
  mode: CalculatorMode
  firstName: string
  secondName: string
  pair: string
  score: number | null
  onFirstNameChange: (value: string) => void
  onSecondNameChange: (value: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

export function CalculatorCard({
  mode,
  firstName,
  secondName,
  pair,
  score,
  onFirstNameChange,
  onSecondNameChange,
  onSubmit,
}: CalculatorCardProps) {
  const fields = [
    {
      value: firstName,
      onChange: onFirstNameChange,
      label: 'Your name',
      placeholder: 'e.g. Alex',
    },
    {
      value: secondName,
      onChange: onSecondNameChange,
      label: MODE_SECOND_LABELS[mode],
      placeholder: 'e.g. Jamie',
    },
  ]

  return (
    <div
      id="calculator"
      className="relative w-full min-w-0 scroll-mt-24 rounded-[24px] border border-white bg-surface-card p-5 shadow-calculator sm:rounded-[30px] sm:p-9"
    >
      <div className="text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-surface-pill text-brand-icon">
          <HeartIcon className="size-7" />
        </span>
        <h2 className="mt-4 break-words text-2xl font-bold tracking-tight text-ink sm:text-4xl">
          Find Your {mode} Score
        </h2>
        <p className="mt-2 text-sm text-ink-muted sm:text-base">
          Enter two names to see how they match.
        </p>
      </div>

      <form onSubmit={onSubmit} className="mt-6 min-w-0 space-y-4">
        {fields.map(({ value, onChange, label, placeholder }) => (
          <label className="block min-w-0 text-sm font-semibold text-ink" key={label}>
            {label}
            <input
              required
              pattern=".*\S.*"
              maxLength={60}
              autoComplete="off"
              value={value}
              onChange={(event) => onChange(event.target.value)}
              placeholder={placeholder}
              className="mt-2 block w-full min-w-0 rounded-xl border border-border-input bg-surface-input px-4 py-3.5 text-base font-normal text-ink placeholder:text-ink-placeholder transition focus:border-brand focus:bg-white focus:outline-none"
            />
          </label>
        ))}

        <button
          type="submit"
          className={`${PRIMARY_BUTTON_CLASS} w-full rounded-xl px-4 py-3.5 text-center text-sm sm:px-6 sm:text-base`}
        >
          <HeartIcon className="size-5 shrink-0" />
          <span>Calculate {mode} Percentage</span>
          <span aria-hidden="true">→</span>
        </button>
      </form>

      <div aria-live="polite">
        {score !== null && (
          <div className="mt-5 rounded-2xl border border-border-soft bg-surface-tint p-4 text-center sm:p-5">
            <p className="font-semibold text-ink [overflow-wrap:anywhere]">{pair}</p>
            <p className="mt-1 text-5xl font-bold tracking-tight text-brand">{score}%</p>
            <meter
              min={0}
              max={100}
              value={score}
              aria-label={`${mode} percentage`}
              className="my-3 block h-4 w-full accent-brand"
            />
            <p className="font-medium text-ink">{getCompatibilityMessage(mode, score)}!</p>
          </div>
        )}
      </div>

      <p className="mt-4 text-center text-xs text-ink-muted sm:text-sm">
        ♡ Just for fun. Your names stay in this browser session.
      </p>
    </div>
  )
}
