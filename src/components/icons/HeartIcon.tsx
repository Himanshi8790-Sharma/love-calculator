type HeartIconProps = {
  className?: string
  fill?: string
}

export function HeartIcon({ className = '', fill = 'none' }: HeartIconProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill={fill}
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <path d="M12 21S2.5 15.4 2.5 8.6a4.9 4.9 0 0 1 9.5-1.8 4.9 4.9 0 0 1 9.5 1.8C21.5 15.4 12 21 12 21Z" />
    </svg>
  )
}
