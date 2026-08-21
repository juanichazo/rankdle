// Metricas disponibles para ordenar paises.
// `key` referencia un campo del objeto pais en countries.js.
// `order` define si el ranking "correcto" es de mayor a menor o al reves.
export const METRICS = [
  { id: 'population', key: 'population', label: 'Población', unit: 'habitantes', order: 'desc' },
  { id: 'area', key: 'areaKm2', label: 'Superficie', unit: 'km2', order: 'desc' },
  { id: 'gdp', key: 'gdpUsd', label: 'PBI', unit: 'USD', order: 'desc' },
  { id: 'density', key: 'densityKm2', label: 'Densidad poblacional', unit: 'hab/km2', order: 'desc' },
  { id: 'gdpPerCapita', key: 'gdpPerCapitaUsd', label: 'PBI per cápita', unit: 'USD', order: 'desc' },
  { id: 'lifeExpectancy', key: 'lifeExpectancyYears', label: 'Esperanza de vida', unit: 'años', order: 'desc' },
  { id: 'medianAge', key: 'medianAgeYears', label: 'Edad mediana', unit: 'años', order: 'desc' },
  { id: 'coastline', key: 'coastlineKm', label: 'Longitud de costa', unit: 'km', order: 'desc' },
  { id: 'landBorders', key: 'numLandBorders', label: 'Fronteras terrestres', unit: 'países limítrofes', order: 'desc' },
  { id: 'highestPoint', key: 'highestPointM', label: 'Altura máxima', unit: 'm', order: 'desc' },
  { id: 'co2PerCapita', key: 'co2PerCapitaTons', label: 'Emisiones de CO2 per cápita', unit: 't', order: 'desc' },
]

// Elige `count` metricas distintas (sin repetir) para armar una sesion.
export function getRandomMetrics(count) {
  const shuffled = [...METRICS].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count)
}
