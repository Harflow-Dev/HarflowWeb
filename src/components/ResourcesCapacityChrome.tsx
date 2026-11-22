import { Icon } from './Icon'

export function ResourcesPageHead() {
  return (
    <>
      <div className="hd-page__head">
        <h1 className="hd-page__title">Resources</h1>
      </div>
      <p
        className="hd-muted"
        style={{ margin: 'calc(-1 * var(--space-3)) 0 var(--space-5)' }}
      >
        Slots limit how many tasks each harness runs at once. A task waits for a
        free slot before it starts.
      </p>
    </>
  )
}

export function ResourcesRetryButton({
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

export function ResourcesStaleBanner({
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
        <ResourcesRetryButton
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
  readonly text: string
  readonly showRetry: boolean
  readonly retryLabel: string
  readonly retryDisabled: boolean
  readonly onRetry: (() => void) | null
}

export function ResourcesEmptyPage({
  title,
  text,
  showRetry,
  retryLabel,
  retryDisabled,
  onRetry,
}: EmptyProps) {
  return (
    <div className="hd-page">
      <ResourcesPageHead />
      <div className="hd-card">
        <div className="hd-empty">
          <div className="hd-empty__icon">
            <Icon name="gauge" />
          </div>
          <span className="hd-empty__title">{title}</span>
          <span className="hd-empty__text">{text}</span>
          {showRetry ? (
            <ResourcesRetryButton
              label={retryLabel}
              disabled={retryDisabled}
              onRetry={onRetry}
            />
          ) : null}
        </div>
      </div>
    </div>
  )
}
