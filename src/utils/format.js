export function formatMetricValue(value, unit) {
  const formatted = new Intl.NumberFormat('es-AR').format(value)
  return unit === 'USD' ? `US$ ${formatted}` : `${formatted} ${unit}`
}
