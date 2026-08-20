// Metricas disponibles para ordenar paises.
// `key` referencia un campo del objeto pais en countries.js.
// `order` define si el ranking "correcto" es de mayor a menor o al reves.
export const METRICS = [
  {
    id: 'population',
    key: 'population',
    label: 'Poblacion',
    unit: 'habitantes',
    order: 'desc',
  },
  {
    id: 'area',
    key: 'areaKm2',
    label: 'Superficie',
    unit: 'km2',
    order: 'desc',
  },
  {
    id: 'gdp',
    key: 'gdpUsd',
    label: 'PBI',
    unit: 'USD',
    order: 'desc',
  },
  {
    id: 'density',
    key: 'densityKm2',
    label: 'Densidad poblacional',
    unit: 'hab/km2',
    order: 'desc',
  },
]

export function getRandomMetric() {
  return METRICS[Math.floor(Math.random() * METRICS.length)]
}
