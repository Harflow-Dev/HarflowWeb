import { useId } from 'react'
import { REPOSITORY_MISSING_STATUS } from '../presentation/repositoryPath'

type Props = {
  readonly path: string
  readonly pathInvalid: boolean
  readonly disabled: boolean
  readonly onPath: (value: string) => void
  readonly onCommit: () => void
}

/** Path input and missing-folder hint for the New task repository picker. */
export function ComposerRepositoryPathField(props: Props) {
  const errorId = useId()
  return (
    <div className="hd-m04-repo__field">
      <input
        className={`hd-m04-repo__path${props.pathInvalid ? ' is-invalid' : ''}`}
        type="text"
        value={props.path}
        placeholder="/path/to/repo"
        aria-label="Repository path"
        aria-invalid={props.pathInvalid ? true : undefined}
        aria-describedby={props.pathInvalid ? errorId : undefined}
        disabled={props.disabled}
        onChange={(event) => props.onPath(event.target.value)}
        onBlur={() => props.onCommit()}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            props.onCommit()
          }
        }}
      />
      {props.pathInvalid ? (
        <span className="hd-field__hint hd-m04-repo__error" id={errorId}>
          {REPOSITORY_MISSING_STATUS}
        </span>
      ) : null}
    </div>
  )
}
