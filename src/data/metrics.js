import { shuffle } from '../utils/shuffle'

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
  // Metricas "inesperadas": las fuentes y anios de cada una estan documentados
  // en el encabezado de countries.js.
  { id: 'forest', key: 'forestPct', label: 'Territorio cubierto por bosques', unit: '%', order: 'desc' },
  { id: 'agriculturalLand', key: 'agriculturalPct', label: 'Territorio agropecuario', unit: '%', order: 'desc' },
  { id: 'rainfall', key: 'rainfallMmYear', label: 'Lluvia anual promedio', unit: 'mm', order: 'desc' },
  { id: 'urbanPopulation', key: 'urbanPopulationPct', label: 'Población que vive en ciudades', unit: '%', order: 'desc' },
  { id: 'mobileSubs', key: 'mobileSubsPer100', label: 'Líneas de celular cada 100 habitantes', unit: 'líneas', order: 'desc' },
  { id: 'renewableElectricity', key: 'renewableElectricityPct', label: 'Electricidad de fuentes renovables', unit: '%', order: 'desc' },
  { id: 'meatConsumption', key: 'meatKgPerCapita', label: 'Consumo de carne per cápita', unit: 'kg/año', order: 'desc' },
  { id: 'fishConsumption', key: 'fishKgPerCapita', label: 'Consumo de pescados y mariscos per cápita', unit: 'kg/año', order: 'desc' },
  { id: 'eggConsumption', key: 'eggsKgPerCapita', label: 'Consumo de huevos per cápita', unit: 'kg/año', order: 'desc' },
  { id: 'calorieSupply', key: 'caloriesPerDay', label: 'Calorías diarias disponibles por persona', unit: 'kcal/día', order: 'desc' },
  { id: 'alcoholConsumption', key: 'alcoholLitersPerCapita', label: 'Consumo de alcohol puro per cápita', unit: 'L/año', order: 'desc' },
]

// Elige `count` metricas distintas (sin repetir) para armar una sesion.
export function getRandomMetrics(count) {
  return shuffle(METRICS).slice(0, count)
}
