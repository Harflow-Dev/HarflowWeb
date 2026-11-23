import type {
  AccessLevel,
  AccessOption,
  HarnessId,
  HarnessOption,
  ModelId,
} from '../model'
import { ComposerHarnessFields } from './ComposerHarnessFields'
import { ComposerRepositoryPicker } from './ComposerRepositoryPicker'
import { Icon } from './Icon'
import { PillMenu } from './PillMenu'

type RepoProps = {
  readonly open: boolean
  readonly label: string
  readonly path: string
  readonly pathInvalid: boolean
  readonly recentPaths: readonly string[]
  readonly tipPath: string | null
  readonly focusPath: string | null
  readonly disabled?: boolean
  readonly onToggle: () => void
  readonly onPath: (value: string) => void
  readonly onCommit: () => void
  readonly onPickRecent: (path: string) => void
  readonly onChooseFolder: () => void
}

export function RepositoryMenu(props: RepoProps) {
  return (
    <PillMenu
      open={props.open}
      label={props.label}
      icon="folder"
      menuLabel="Repository"
      fields
      panelClassName="hd-m04-repo"
      disabled={props.disabled === true}
      onToggle={props.onToggle}
    >
      <ComposerRepositoryPicker
        path={props.path}
        pathInvalid={props.pathInvalid}
        recentPaths={props.recentPaths}
        tipPath={props.tipPath}
        focusPath={props.focusPath}
        disabled={props.disabled === true}
        onPath={props.onPath}
        onCommit={props.onCommit}
        onPickRecent={props.onPickRecent}
        onChooseFolder={props.onChooseFolder}
      />
    </PillMenu>
  )
}

type HarnessProps = {
  readonly open: boolean
  readonly harnesses: readonly HarnessOption[]
  readonly selectedHarnessId: HarnessId | null
  readonly modelText: string
  readonly modelSuggestionsOpen: boolean
  readonly qualificationHint: string | null
  readonly disabled?: boolean
  readonly onToggle: () => void
  readonly onSelectHarness: (id: HarnessId) => void
  readonly onModelText: (value: string) => void
  readonly onSelectModel: (id: ModelId) => void
  readonly onSelectDefaultModel: () => void
  readonly onModelSuggestionsOpen: (open: boolean) => void
}

export function HarnessMenu(props: HarnessProps) {
  const harness = props.harnesses.find((h) => h.id === props.selectedHarnessId)
  const modelLabel =
    props.modelText.trim() === ''
      ? 'Default'
      : (harness?.models.find((m) => m.id === props.modelText.trim())?.label ??
        props.modelText.trim())
  const label =
    harness !== undefined
      ? `${shortHarness(harness.label)} · ${modelLabel}`
      : 'Harness'
  return (
    <PillMenu
      open={props.open}
      label={label}
      icon="harness"
      menuLabel="Harness and model"
      fields
      disabled={props.disabled === true}
      onToggle={props.onToggle}
    >
      <ComposerHarnessFields
        harnesses={props.harnesses}
        selectedHarnessId={props.selectedHarnessId}
        modelText={props.modelText}
        modelSuggestionsOpen={props.modelSuggestionsOpen}
        qualificationHint={props.qualificationHint}
        disabled={props.disabled === true}
        onSelectHarness={props.onSelectHarness}
        onModelText={props.onModelText}
        onSelectModel={props.onSelectModel}
        onSelectDefaultModel={props.onSelectDefaultModel}
        onModelSuggestionsOpen={props.onModelSuggestionsOpen}
      />
    </PillMenu>
  )
}

type AccessProps = {
  readonly open: boolean
  readonly accessOptions: readonly AccessOption[]
  readonly selectedAccess: AccessLevel
  readonly selectedHarnessId: HarnessId | null
  readonly harnesses: readonly HarnessOption[]
  readonly disabled?: boolean
  readonly onToggle: () => void
  readonly onSelect: (access: AccessLevel) => void
}

export function AccessMenu(props: AccessProps) {
  const harness = props.harnesses.find((h) => h.id === props.selectedHarnessId)
  const access = props.accessOptions.find((a) => a.id === props.selectedAccess)
  return (
    <PillMenu
      open={props.open}
      label={access?.label ?? 'Access'}
      icon="shield"
      menuLabel="Access level"
      disabled={props.disabled === true}
      onToggle={props.onToggle}
    >
      {props.accessOptions.map((item) => {
        const allowed =
          item.available &&
          (harness === undefined || harness.accessLevels.includes(item.id))
        return (
          <button
            key={item.id}
            type="button"
            className="hd-menu__item"
            role="menuitem"
            disabled={!allowed}
            aria-disabled={!allowed}
            style={allowed ? undefined : { opacity: 0.45, cursor: 'default' }}
            onClick={() => {
              if (allowed) props.onSelect(item.id)
            }}
          >
            <Icon name="shield" />
            <span className="hd-menu__item-body">
              <span>{item.label}</span>
              <span className="hd-menu__item-hint">
                {allowed
                  ? `${item.hint} (requested access — not enforced here)`
                  : 'Not available for this harness'}
              </span>
            </span>
            {item.id === props.selectedAccess ? (
              <span className="hd-menu__check">
                <Icon name="check" />
              </span>
            ) : null}
          </button>
        )
      })}
    </PillMenu>
  )
}

function shortHarness(label: string): string {
  if (label === 'Claude Code') return 'Claude'
  return label
}
