import { CapacityRetryButton } from './CapacityChrome'
import { Icon, type IconName } from './Icon'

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
          <CapacityRetryButton
            label={retryLabel}
            disabled={retryDisabled}
            onRetry={onRetry}
          />
        ) : null}
      </div>
    </div>
  )
}
