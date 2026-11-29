import type { SettingsRowGlyph as GlyphKind } from '../presentation/settingsGeneralRowTypes'
import { Icon } from './Icon'

/** Glyphs for Settings General engine rows (aria-hidden; StatusRegion announces). */
export function SettingsRowGlyph({
  glyph,
}: {
  readonly glyph: GlyphKind
}) {
  if (glyph === 'busy') {
    return <span className="hd-glyph hd-glyph--running" aria-hidden="true" />
  }
  if (glyph === 'failed') {
    return (
      <span className="hd-glyph hd-glyph--failed" aria-hidden="true">
        <Icon name="x" size="sm" />
      </span>
    )
  }
  if (glyph === 'attention') {
    return (
      <span className="hd-ev-warn" aria-hidden="true">
        <Icon name="alert" size="sm" />
      </span>
    )
  }
  if (glyph === 'done') {
    return (
      <span className="hd-glyph hd-glyph--done" aria-hidden="true">
        <Icon name="check" size="sm" />
      </span>
    )
  }
  return null
}
