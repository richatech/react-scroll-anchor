import type { Anchor } from '../../../src'

interface AnchorPanelProps {
  anchor: Anchor | null
  scrollTop: number
  onReset: () => void
}

export function AnchorPanel({ anchor, scrollTop, onReset }: AnchorPanelProps) {
  const ageSeconds = anchor ? Math.max(0, Math.floor((Date.now() - anchor.savedAt) / 1000)) : 0

  return (
    <section className="panel" aria-labelledby="anchor-title">
      <div className="panel-heading-row">
        <div>
          <h2 id="anchor-title">Saved anchor</h2>
        </div>
        <span className={anchor ? 'live-dot is-live' : 'live-dot'} aria-label={anchor ? 'Anchor saved' : 'No saved anchor'} />
      </div>
      {anchor ? (
        <dl className="anchor-list">
          <div><dt>key</dt><dd>{anchor.key}</dd></div>
          <div><dt>offset</dt><dd>{Math.round(anchor.offset)}px</dd></div>
          <div><dt>scrollTop</dt><dd>{Math.round(scrollTop)}px</dd></div>
          <div><dt>saved</dt><dd>{ageSeconds}s ago</dd></div>
        </dl>
      ) : (
        <p className="muted-none">none</p>
      )}
      <button className="secondary-action" type="button" onClick={onReset}>Reset saved position</button>
    </section>
  )
}
