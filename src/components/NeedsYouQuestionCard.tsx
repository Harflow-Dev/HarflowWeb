import type {
  NeedsYouQuestionBody,
  NeedsYouQuestionCardView,
} from '../presentation/needsYouQuestionCardView'
import { WORKFLOW_QUESTION_COPY as COPY } from '../presentation/needsYouQuestionCopy'
import { Icon } from './Icon'
import type { NeedsYouCardActions } from './NeedsYouCard'
import { OpenLink } from './NeedsYouCardChrome'

/**
 * Workflow question card (Design needs-you/workflow-question*). Send answer
 * and offered answers stay disabled: answers are not sent in this slice.
 */
export function WorkflowQuestionNeedsYouCard({
  itemId,
  view,
  unavailableId,
  actions,
}: {
  readonly itemId: string
  readonly view: NeedsYouQuestionCardView
  readonly unavailableId: string
  readonly actions: NeedsYouCardActions
}) {
  return (
    <section className="hd-approval hf-question" aria-label="Workflow question">
      <div className="hd-approval__head">
        <Icon name="hand" />
        <span>{view.head}</span>
        <span className="hd-approval__src">{view.source}</span>
      </div>
      <div className="hd-approval__body">
        <p className="hf-question__text">{view.prompt}</p>
        {view.body.kind === 'answered' ? (
          <QuestionReceipt body={view.body} />
        ) : (
          <QuestionAsk
            itemId={itemId}
            body={view.body}
            unavailableId={unavailableId}
            actions={actions}
          />
        )}
      </div>
      <div className="hd-approval__actions">
        <OpenLink link={view.openLink} actions={actions} />
      </div>
    </section>
  )
}

function QuestionReceipt({
  body,
}: {
  readonly body: Extract<NeedsYouQuestionBody, { kind: 'answered' }>
}) {
  return (
    <div className="hf-question__receipt" tabIndex={-1}>
      <h2>{body.title}</h2>
      <p>{body.time}</p>
      {body.answer === null ? null : <p>{body.answer}</p>}
      {body.draft === null ? null : (
        <>
          <h3>{COPY.savedDraft}</h3>
          <p>{body.draft}</p>
        </>
      )}
    </div>
  )
}

function QuestionAsk({
  itemId,
  body,
  unavailableId,
  actions,
}: {
  readonly itemId: string
  readonly body: Extract<NeedsYouQuestionBody, { kind: 'ask' }>
  readonly unavailableId: string
  readonly actions: NeedsYouCardActions
}) {
  const answerId = `workflow-question-answer-${itemId}`
  return (
    <>
      <p className="hd-approval__meta">{body.shared}</p>
      {body.unavailable === null ? null : (
        <div className="hf-question__notice" role="status">
          {body.unavailable.text}{' '}
          <button
            type="button"
            className="hd-btn hd-btn--secondary"
            onClick={() => actions.onQuestionReread(itemId)}
          >
            {COPY.tryAgain}
          </button>
          <span>{body.unavailable.rereadResult ?? ''}</span>
        </div>
      )}
      <form onSubmit={(event) => event.preventDefault()}>
        <fieldset disabled={body.disabled}>
          <legend className="hd-sr">{COPY.answerLabel}</legend>
          {body.form.kind === 'offered' ? (
            <>
              <p className="hd-approval__meta">{body.form.lead}</p>
              <div className="hf-question__actions">
                {body.form.answers.map((answer) => (
                  <button
                    key={answer}
                    type="button"
                    className="hd-btn hd-btn--secondary"
                    disabled
                    aria-describedby={unavailableId}
                  >
                    {answer}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <label htmlFor={answerId}>{COPY.answerLabel}</label>
              <textarea
                id={answerId}
                className="hd-input hf-question__answer"
                rows={4}
                placeholder={COPY.answerPlaceholder}
                value={body.form.draft}
                onChange={(event) =>
                  actions.onQuestionDraft(itemId, event.target.value)
                }
              />
              <button
                type="submit"
                className="hd-btn hd-btn--primary"
                disabled
                aria-describedby={unavailableId}
              >
                {COPY.send}
              </button>
            </>
          )}
        </fieldset>
      </form>
    </>
  )
}
