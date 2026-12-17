import {
  Icon,
  TopbarConnection,
  WorkflowEditorLoadFailed,
  WorkflowEditorView,
  WorkflowGeneratePage,
  WorkflowGenerateRunView,
  WorkflowRunForm,
  WorkflowsPage,
} from '../components'
import {
  WorkflowEditorLoadingPage,
  WorkflowsLoadingPage,
} from '../components/skeleton'
import type {
  RepositoryId,
  WorkflowId,
  WorkflowNodeId,
  WorkflowOverrideId,
  WorkflowsLoad,
} from '../model'
import {
  EMPTY_WORKFLOW_DRAFT,
  type WorkflowEditorCommand,
  type WorkflowEditorScreenState,
  type WorkflowGenerateCommand,
  type WorkflowsScreenState,
} from '../presentation'

type Props = {
  readonly state: WorkflowsScreenState
  readonly onOpenRun: (id: WorkflowId) => void
  readonly onCloseRun: () => void
  readonly onTask: (task: string) => void
  readonly onGoal: (goal: string) => void
  readonly onGoalOpen: (open: boolean) => void
  readonly onRepository: (id: RepositoryId) => void
  readonly onOverride: (id: WorkflowOverrideId) => void
  readonly onUnavailable: (label: string) => void
  readonly editor: WorkflowEditorScreenState
  readonly onEdit: (id: WorkflowId) => void
  readonly onCloseEditor: () => void
  readonly onSelectNode: (id: WorkflowNodeId) => void
  readonly onEditorCommand: (command: WorkflowEditorCommand) => void
  readonly onGenerate: (command: WorkflowGenerateCommand) => void
}

/** Workflow list, the run form for one selected definition, or Generate a workflow and its builder run. */
export function WorkflowsMain({
  state,
  onOpenRun,
  onCloseRun,
  onTask,
  onGoal,
  onGoalOpen,
  onRepository,
  onOverride,
  onUnavailable,
  editor,
  onEdit,
  onCloseEditor,
  onSelectNode,
  onEditorCommand,
  onGenerate,
}: Props) {
  if (editor.workflowId !== null) {
    return (
      <EditorBody
        editor={editor}
        listed={state.load}
        onClose={onCloseEditor}
        onSelect={onSelectNode}
        onCommand={onEditorCommand}
      />
    )
  }
  if (state.generate.run !== null) {
    return <WorkflowGenerateRunView run={state.generate.run} onReturn={() => onGenerate({ kind: 'close' })} />
  }
  const generating = state.generate.form !== null
  const running = state.runWorkflowId !== null || generating
  return (
    <>
      <div className="hd-topbar">
        {running ? (
          <button
            type="button"
            className="hd-btn hd-btn--ghost hd-btn--sm"
            onClick={generating ? () => onGenerate({ kind: 'close' }) : onCloseRun}
          >
            <Icon name="arrow-left" size="sm" />
            Workflows
          </button>
        ) : null}
        <span className="hd-topbar__spacer" />
        <TopbarConnection />
      </div>
      <div
        className="hd-scroll"
        style={
          running
            ? {
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                padding: '96px var(--space-6) var(--space-6)',
              }
            : undefined
        }
      >
        <WorkflowBody
          state={state}
          onOpenRun={onOpenRun}
          onTask={onTask}
          onGoal={onGoal}
          onGoalOpen={onGoalOpen}
          onRepository={onRepository}
          onOverride={onOverride}
          onUnavailable={onUnavailable}
          onEdit={onEdit}
          onGenerate={onGenerate}
        />
      </div>
    </>
  )
}

function WorkflowBody({
  state,
  onOpenRun,
  onTask,
  onGoal,
  onGoalOpen,
  onRepository,
  onOverride,
  onUnavailable,
  onEdit,
  onGenerate,
}: Omit<Props, 'onCloseRun' | 'editor' | 'onCloseEditor' | 'onSelectNode' | 'onEditorCommand'>) {
  if (state.generate.form !== null) {
    return <WorkflowGeneratePage form={state.generate.form} onCommand={onGenerate} />
  }
  if (state.runWorkflowId === null) {
    return state.load.kind === 'ready' ? (
      <WorkflowsPage
        workflows={state.load.workflows}
        onRun={onOpenRun}
        onEdit={onEdit}
        onUnavailable={onUnavailable}
        newMenu={{
          open: state.generate.newMenuOpen,
          onMenu: (open) => onGenerate({ kind: 'new-menu', open }),
          onGenerate: () => onGenerate({ kind: 'open' }),
        }}
      />
    ) : (
      <ListStatus state={state} />
    )
  }
  if (state.runContext.kind !== 'ready') {
    return (
      <p className="caption hd-faint" role="status">
        {state.runContext.kind === 'loading'
          ? 'Loading run context… (proposal — not a design-approved specimen)'
          : state.runContext.message}
      </p>
    )
  }
  const draft = state.drafts[state.runContext.context.workflowId]
  if (!draft) return null
  const workflows = state.load.kind === 'ready' ? state.load.workflows : []
  return (
    <WorkflowRunForm
      workflows={workflows}
      context={state.runContext.context}
      draft={draft}
      onOpen={onOpenRun}
      onTask={onTask}
      onGoal={onGoal}
      onGoalOpen={onGoalOpen}
      onRepository={onRepository}
      onOverride={onOverride}
    />
  )
}

function EditorBody({
  editor,
  listed,
  onClose,
  onSelect,
  onCommand,
}: {
  readonly editor: WorkflowEditorScreenState
  readonly listed: WorkflowsLoad
  readonly onClose: () => void
  readonly onSelect: (id: WorkflowNodeId) => void
  readonly onCommand: (command: WorkflowEditorCommand) => void
}) {
  if (editor.load.kind === 'loading') {
    return (
      <WorkflowEditorLoadingPage
        onClose={onClose}
        title={knownEditorTitle(editor, listed)}
      />
    )
  }
  if (editor.load.kind === 'failed') {
    return (
      <WorkflowEditorLoadFailed
        title={editor.load.title}
        message={editor.load.message}
        onClose={onClose}
        onRetry={() => onCommand({ kind: 'retry' })}
      />
    )
  }
  if (editor.load.kind !== 'ready') {
    return (
      <>
        <div className="hd-topbar">
          <button type="button" className="hd-btn hd-btn--ghost hd-btn--sm" onClick={onClose}>
            <Icon name="arrow-left" size="sm" />
            Workflows
          </button>
          <span className="hd-topbar__spacer" />
          <TopbarConnection />
        </div>
        <p className="caption hd-faint" role="status">
          {editor.load.message}
        </p>
      </>
    )
  }
  const id = editor.load.definition.workflowId
  return (
    <WorkflowEditorView
      definition={editor.load.definition}
      savedVersion={editor.load.savedVersion}
      draft={editor.drafts[id] ?? EMPTY_WORKFLOW_DRAFT}
      selectedId={editor.selections[id] ?? null}
      onClose={onClose}
      onSelect={onSelect}
      onCommand={onCommand}
    />
  )
}

function ListStatus({ state }: { readonly state: WorkflowsScreenState }) {
  if (state.load.kind === 'loading') {
    return <WorkflowsLoadingPage />
  }
  return (
    <div className="hd-page">
      <div className="hd-page__head">
        <h1 className="hd-page__title">Workflows</h1>
      </div>
      <p className="caption hd-faint" role="status">
        {state.load.kind === 'unavailable' ? state.load.message : null}
      </p>
    </div>
  )
}

/**
 * The workflow's name while its definition loads (Design
 * `workflow-editor/loading-known-title`): the load's own title, else the row of
 * the Workflows list it was opened from. Null while neither has been read.
 */
function knownEditorTitle(
  editor: WorkflowEditorScreenState,
  listed: WorkflowsLoad,
): string | null {
  if (editor.load.kind !== 'loading') return null
  if (editor.load.title) return editor.load.title
  if (editor.workflowId === null || listed.kind !== 'ready') return null
  const row = listed.workflows.find((workflow) => workflow.id === editor.workflowId)
  return row?.title ?? null
}
