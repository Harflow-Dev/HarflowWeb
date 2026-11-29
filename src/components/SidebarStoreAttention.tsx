import { Icon } from './Icon'

const ATTENTION_TITLE =
  'Open Settings → General to inspect the store and review recovery'

type Props = {
  readonly onOpen: () => void
}

/**
 * First main-nav item while the task store needs attention
 * (Design app-states/store-unusable). Button, not a hash link.
 */
export function SidebarStoreAttention({ onOpen }: Props) {
  return (
    <button
      type="button"
      className="hd-nav-item hd-ev-attention"
      title={ATTENTION_TITLE}
      onClick={onOpen}
    >
      <Icon name="alert" size="sm" />
      <span className="hd-nav-item__label">Task store needs attention</span>
    </button>
  )
}
