import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { flagEmoji } from '../utils/flag'
import { formatMetricValue } from '../utils/format'

const REVEAL_STEP_MS = 110

export default function CountryCard({
  position,
  country,
  metric,
  status,
  revealedValue,
  revealIndex = 0,
  locked = false,
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: country.iso2, disabled: locked })

  // dnd-kit mueve la fila (<li>); el "levantar" (escala/rotación/sombra) vive
  // en la tarjeta interna vía CSS, así ninguna transformación pisa a la otra.
  const rowStyle = {
    transform: CSS.Translate.toString(transform),
    transition,
    zIndex: isDragging ? 2 : undefined,
    '--reveal-delay': `${revealIndex * REVEAL_STEP_MS}ms`,
  }

  const classes = ['country-card']
  if (status) classes.push(status)
  if (isDragging) classes.push('is-dragging')
  if (locked) classes.push('is-locked')

  return (
    <li ref={setNodeRef} className="country-row" style={rowStyle}>
      <div
        ref={setActivatorNodeRef}
        className={classes.join(' ')}
        {...attributes}
        {...listeners}
        tabIndex={locked ? -1 : 0}
        aria-roledescription="fila ordenable"
        aria-label={`${country.name}, posición ${position}`}
      >
        <span className="position">{position}</span>
        <span className="flag" aria-hidden="true">
          {flagEmoji(country.iso2)}
        </span>
        <span className="name">{country.name}</span>
        {revealedValue !== undefined && (
          <span className="value">{formatMetricValue(revealedValue, metric.unit)}</span>
        )}
        {!locked && (
          <span className="grip" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        )}
      </div>
    </li>
  )
}
