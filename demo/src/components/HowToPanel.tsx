export function HowToPanel() {
  return (
    <details className="panel how-panel">
      <summary>How to test</summary>
      <p className="panel-helper">A repeatable restoration check.</p>
      <ol className="checklist">
        <li>Scroll to a position with offscreen items.</li>
        <li>Click an item, then press browser Back.</li>
        <li>Compare position with Restore off.</li>
      </ol>
    </details>
  )
}
