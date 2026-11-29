import { Fragment } from 'react'
import { splitCodeSpans } from '../presentation/splitCodeSpans'

/** Render backtick-delimited spans as `<code>`; unmatched backticks stay literal. */
export function CodeSpans({ text }: { readonly text: string }) {
  return (
    <>
      {splitCodeSpans(text).map((span, index) =>
        span.code ? (
          <code key={index}>{span.text}</code>
        ) : (
          <Fragment key={index}>{span.text}</Fragment>
        ),
      )}
    </>
  )
}
