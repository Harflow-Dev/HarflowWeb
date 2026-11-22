import { Icon } from './Icon'

export function CapacityRetryButton({
  label,
  disabled,
  onRetry,
  small = false,
}: {
  readonly label: string
  readonly disabled: boolean
  readonly onRetry: (() => void) | null
  readonly small?: boolean
}) {
  const size = small ? ' hd-btn--sm' : ''
  return (
    <button
      type="button"
      className={`hd-btn hd-btn--secondary${size}`}
      disabled={disabled}
      onClick={() => {
        if (!disabled) onRetry?.()
      }}
    >
      {label}
    </button>
  )
}

export function CapacityStaleBanner({
  text,
  showRetry,
  retryLabel,
  retryDisabled,
  onRetry,
}: {
  readonly text: string
  readonly showRetry: boolean
  readonly retryLabel: string
  readonly retryDisabled: boolean
  readonly onRetry: (() => void) | null
}) {
  return (
    <div className="hd-banner hd-banner--warning hd-gap-banner" role="status">
      <Icon name="alert" size="sm" />
      <div className="hd-banner__body">{text}</div>
      {showRetry ? (
        <CapacityRetryButton
          label={retryLabel}
          disabled={retryDisabled}
          onRetry={onRetry}
          small
        />
      ) : null}
    </div>
  )
}
