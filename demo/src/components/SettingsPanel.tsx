interface SettingsPanelProps {
  itemCount: number
  loadDelayMs: number
  restoreEnabled: boolean
  lateImages: boolean
  onItemCountChange: (count: number) => void
  onLoadDelayChange: (delay: number) => void
  onRestoreChange: (enabled: boolean) => void
  onLateImagesChange: (enabled: boolean) => void
}

function Segmented<T extends number | string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: readonly { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
}) {
  return (
    <div className="segmented-control" role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={value === option.value}
          className={value === option.value ? 'segment is-active' : 'segment'}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

export function SettingsPanel(props: SettingsPanelProps) {
  return (
    <section className="panel" aria-labelledby="settings-title">
      <h2 id="settings-title">Test settings</h2>

      <div className="setting-group">
        <span className="setting-label">Item count</span>
        <Segmented
          label="Item count"
          options={[{ value: 1000, label: '1,000' }, { value: 5000, label: '5,000' }, { value: 10000, label: '10,000' }]}
          value={props.itemCount}
          onChange={props.onItemCountChange}
        />
      </div>

      <div className="setting-group">
        <span className="setting-label">Load delay</span>
        <Segmented
          label="Load delay"
          options={[{ value: 0, label: '0' }, { value: 800, label: '800 ms' }, { value: 2000, label: '2 s' }, { value: 5000, label: '5 s' }]}
          value={props.loadDelayMs}
          onChange={props.onLoadDelayChange}
        />
      </div>

      <label className="switch-row">
        <span><strong>Restore enabled</strong></span>
        <input type="checkbox" checked={props.restoreEnabled} onChange={(event) => props.onRestoreChange(event.target.checked)} />
        <span className="switch" aria-hidden="true" />
      </label>

      <label className="switch-row">
        <span><strong>Late-loading images</strong></span>
        <input type="checkbox" checked={props.lateImages} onChange={(event) => props.onLateImagesChange(event.target.checked)} />
        <span className="switch" aria-hidden="true" />
      </label>
    </section>
  )
}
