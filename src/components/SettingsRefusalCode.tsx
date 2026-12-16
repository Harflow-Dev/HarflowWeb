/**
 * An engine refusal's code on its own "Code" detail line, as the approved
 * engine and runtime gate draws it (owner answer 6 there; HarflowDesign
 * harness-settings.md "Refusals"). The message stays in the main text.
 */
export function SettingsRefusalCode({ code }: { readonly code: string }) {
  return (
    <span className="hd-ev-details">
      <span className="hd-ev-detail">
        <span className="caption hd-faint">Code</span>
        <span className="hd-ev-mono">{code}</span>
      </span>
    </span>
  )
}
