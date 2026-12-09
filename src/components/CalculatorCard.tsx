import type { FormEvent } from 'react'
import { HeartIcon } from '@/components/icons/HeartIcon'
import { PRIMARY_BUTTON_CLASS } from '@/data/content'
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
      label: mode === 'Love' ? 'Their name' : 'Your friend’s name',
      placeholder: 'e.g. Jamie',
    },
  ]

  return (
    <div
      id="calculator"
      className="relative scroll-mt-24 rounded-[30px] border border-white bg-white p-6 shadow-[0_20px_65px_#84204120] sm:p-9"
    >
      <div className="text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#fbe6ee] text-[#9a2450]">
          <HeartIcon className="size-7" />
        </span>
        <h2 className="mt-3 font-serif text-4xl">
          Find Your {mode === 'Love' ? 'Love Score' : 'Friendship Score'}
        </h2>
        <p className="mt-2 text-[#674354]">Enter two names to see how they match.</p>
      </div>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        {fields.map(({ value, onChange, label, placeholder }) => (
          <label className="block text-sm font-semibold" key={label}>
            {label}
            <input
              required
              pattern=".*\S.*"
              maxLength={60}
              autoComplete="off"
              value={value}
              onChange={(event) => onChange(event.target.value)}
              placeholder={placeholder}
              className="mt-2 block w-full rounded-xl border border-[#ead3dd] bg-[#fff9fb] px-4 py-3.5 text-base font-normal placeholder:text-[#795764]"
            />
          </label>
        ))}

        <button type="submit" className={`${PRIMARY_BUTTON_CLASS} w-full rounded-xl py-3.5`}>
          <HeartIcon className="size-5" /> Calculate {mode} Percentage{' '}
          <span aria-hidden="true">→</span>
        </button>
      </form>

      <div aria-live="polite">
        {score !== null && (
          <div className="mt-5 rounded-2xl bg-[#fff1f6] p-4 text-center">
            <p className="break-words font-semibold">{pair}</p>
            <p className="font-serif text-5xl text-[#861b41]">{score}%</p>
            <meter
              min={0}
              max={100}
              value={score}
              aria-label={`${mode} percentage`}
              className="my-2 block h-4 w-full accent-[#861b41]"
            />
            <p>{getCompatibilityMessage(mode, score)}!</p>
          </div>
        )}
      </div>

      <p className="mt-4 text-center text-sm text-[#674354]">
        ♡ Just for fun. Your names stay in this browser session.
      </p>
    </div>
  )
}
