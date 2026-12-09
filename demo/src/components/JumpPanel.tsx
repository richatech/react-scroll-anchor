interface JumpPanelProps {
  itemCount: number
  onJump: (id: number | '25%' | '50%' | '75%' | 'bottom') => void
}

export function JumpPanel({ itemCount, onJump }: JumpPanelProps) {
  const itemAtPercent = (percent: number) => Math.max(1, Math.ceil(itemCount * percent))

  return (
    <section className="panel" aria-labelledby="jump-title">
      <h2 id="jump-title">Jump to</h2>
      <div className="jump-grid">
        <button type="button" title="Jump to target item 1" onClick={() => onJump(1)}>Item 1</button>
        <button type="button" title={`Jump to target item ${itemAtPercent(0.25)}`} onClick={() => onJump('25%')}>25%</button>
        <button type="button" title={`Jump to target item ${itemAtPercent(0.5)}`} onClick={() => onJump('50%')}>50%</button>
        <button type="button" title={`Jump to target item ${itemAtPercent(0.75)}`} onClick={() => onJump('75%')}>75%</button>
        <button type="button" title={`Jump to target item ${itemCount}`} onClick={() => onJump(itemCount)}>Last item</button>
        <button className="primary-action" type="button" title={`Scroll to the bottom, near target item ${itemCount}`} onClick={() => onJump('bottom')}>Scroll to bottom</button>
      </div>
    </section>
  )
}
