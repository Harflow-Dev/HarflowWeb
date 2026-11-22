import { Icon, type IconName } from './Icon'

export function StatisticsRetryButton({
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
      aria-disabled={disabled}
      onClick={() => {
        if (!disabled) onRetry?.()
      }}
    >
      {label}
    </button>
  )
}

export function StatisticsStaleBanner({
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
        <StatisticsRetryButton
          label={retryLabel}
          disabled={retryDisabled}
          onRetry={onRetry}
          small
        />
      ) : null}
    </div>
  )
}

type EmptyProps = {
  readonly title: string
  readonly text: string | null
  readonly failed: boolean
  readonly icon: IconName
  readonly showRetry: boolean
  readonly retryLabel: string
  readonly retryDisabled: boolean
  readonly onRetry: (() => void) | null
}

export function StatisticsEmptyBody({
  title,
  text,
  failed,
  icon,
  showRetry,
  retryLabel,
  retryDisabled,
  onRetry,
}: EmptyProps) {
  const emptyClass = failed ? 'hd-empty hd-gap-empty--failed' : 'hd-empty'
  return (
    <div className="hd-card">
      <div className={emptyClass}>
        <div className="hd-empty__icon">
          <Icon name={icon} />
        </div>
        <span className="hd-empty__title">{title}</span>
        {text !== null ? <span className="hd-empty__text">{text}</span> : null}
        {showRetry ? (
          <StatisticsRetryButton
            label={retryLabel}
            disabled={retryDisabled}
            onRetry={onRetry}
          />
        ) : null}
      </div>
    </div>
  )
}
