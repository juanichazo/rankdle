import { flagEmoji } from '../utils/flag'
import { formatMetricValue } from '../utils/format'

export default function CountryCard({
  position,
  country,
  metric,
  status,
  revealedValue,
  onMoveUp,
  onMoveDown,
  isFirst,
  isLast,
}) {
  return (
    <li className={`country-card ${status ?? ''}`}>
      <span className="position">{position}</span>
      <span className="flag" aria-hidden="true">
        {flagEmoji(country.iso2)}
      </span>
      <span className="name">{country.name}</span>
      {revealedValue !== undefined && (
        <span className="value">{formatMetricValue(revealedValue, metric.unit)}</span>
      )}
      <span className="reorder-controls">
        <button type="button" onClick={onMoveUp} disabled={isFirst} aria-label="Subir">
          ▲
        </button>
        <button type="button" onClick={onMoveDown} disabled={isLast} aria-label="Bajar">
          ▼
        </button>
      </span>
    </li>
  )
}
