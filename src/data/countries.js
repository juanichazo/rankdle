// Base de datos chica de paises con metricas para el juego.
// Fuente: valores aproximados (poblacion, PBI, esperanza de vida, etc. ~2023).
// A futuro esto podria reemplazarse por una API externa.
export const COUNTRIES = [
  { name: 'Argentina', iso2: 'AR', population: 45810000, areaKm2: 2780400, gdpUsd: 640000000000, lifeExpectancyYears: 76.5, medianAgeYears: 32.0, coastlineKm: 4989, numLandBorders: 5, highestPointM: 6961, co2PerCapitaTons: 3.6 },
  { name: 'Brasil', iso2: 'BR', population: 216400000, areaKm2: 8515767, gdpUsd: 2170000000000, lifeExpectancyYears: 76.0, medianAgeYears: 34.0, coastlineKm: 7491, numLandBorders: 10, highestPointM: 2995, co2PerCapitaTons: 2.2 },
  { name: 'Estados Unidos', iso2: 'US', population: 339996000, areaKm2: 9833517, gdpUsd: 27360000000000, lifeExpectancyYears: 79.0, medianAgeYears: 38.5, coastlineKm: 19924, numLandBorders: 2, highestPointM: 6190, co2PerCapitaTons: 14.9 },
  { name: 'Canada', iso2: 'CA', population: 38930000, areaKm2: 9984670, gdpUsd: 2140000000000, lifeExpectancyYears: 82.0, medianAgeYears: 41.0, coastlineKm: 202080, numLandBorders: 1, highestPointM: 5959, co2PerCapitaTons: 14.3 },
  { name: 'Mexico', iso2: 'MX', population: 128455000, areaKm2: 1964375, gdpUsd: 1790000000000, lifeExpectancyYears: 75.0, medianAgeYears: 29.0, coastlineKm: 9330, numLandBorders: 3, highestPointM: 5636, co2PerCapitaTons: 3.0 },
  { name: 'China', iso2: 'CN', population: 1410710000, areaKm2: 9596960, gdpUsd: 17790000000000, lifeExpectancyYears: 78.0, medianAgeYears: 39.0, coastlineKm: 14500, numLandBorders: 14, highestPointM: 8849, co2PerCapitaTons: 8.4 },
  { name: 'India', iso2: 'IN', population: 1428628000, areaKm2: 3287263, gdpUsd: 3730000000000, lifeExpectancyYears: 70.0, medianAgeYears: 28.0, coastlineKm: 7000, numLandBorders: 6, highestPointM: 8586, co2PerCapitaTons: 1.9 },
  { name: 'Japon', iso2: 'JP', population: 123290000, areaKm2: 377975, gdpUsd: 4210000000000, lifeExpectancyYears: 84.5, medianAgeYears: 49.0, coastlineKm: 29751, numLandBorders: 0, highestPointM: 3776, co2PerCapitaTons: 8.5 },
  { name: 'Rusia', iso2: 'RU', population: 144444000, areaKm2: 17098242, gdpUsd: 2060000000000, lifeExpectancyYears: 73.0, medianAgeYears: 40.0, coastlineKm: 37653, numLandBorders: 14, highestPointM: 5642, co2PerCapitaTons: 11.4 },
  { name: 'Alemania', iso2: 'DE', population: 84548000, areaKm2: 357022, gdpUsd: 4530000000000, lifeExpectancyYears: 81.0, medianAgeYears: 45.5, coastlineKm: 2389, numLandBorders: 9, highestPointM: 2962, co2PerCapitaTons: 7.7 },
  { name: 'Francia', iso2: 'FR', population: 68171000, areaKm2: 551695, gdpUsd: 3050000000000, lifeExpectancyYears: 82.5, medianAgeYears: 42.0, coastlineKm: 4853, numLandBorders: 8, highestPointM: 4808, co2PerCapitaTons: 4.6 },
  { name: 'Reino Unido', iso2: 'GB', population: 67736000, areaKm2: 243610, gdpUsd: 3340000000000, lifeExpectancyYears: 81.0, medianAgeYears: 40.5, coastlineKm: 12429, numLandBorders: 1, highestPointM: 1345, co2PerCapitaTons: 4.9 },
  { name: 'Italia', iso2: 'IT', population: 58871000, areaKm2: 301340, gdpUsd: 2190000000000, lifeExpectancyYears: 83.0, medianAgeYears: 47.5, coastlineKm: 7600, numLandBorders: 6, highestPointM: 4808, co2PerCapitaTons: 5.5 },
  { name: 'Espana', iso2: 'ES', population: 47910000, areaKm2: 505990, gdpUsd: 1580000000000, lifeExpectancyYears: 83.5, medianAgeYears: 44.5, coastlineKm: 4964, numLandBorders: 4, highestPointM: 3715, co2PerCapitaTons: 4.6 },
  { name: 'Australia', iso2: 'AU', population: 26439000, areaKm2: 7692024, gdpUsd: 1730000000000, lifeExpectancyYears: 83.0, medianAgeYears: 38.0, coastlineKm: 25760, numLandBorders: 0, highestPointM: 2228, co2PerCapitaTons: 15.0 },
  { name: 'Egipto', iso2: 'EG', population: 112717000, areaKm2: 1002450, gdpUsd: 380000000000, lifeExpectancyYears: 71.5, medianAgeYears: 24.5, coastlineKm: 2450, numLandBorders: 3, highestPointM: 2629, co2PerCapitaTons: 2.2 },
  { name: 'Nigeria', iso2: 'NG', population: 223800000, areaKm2: 923768, gdpUsd: 390000000000, lifeExpectancyYears: 55.0, medianAgeYears: 18.5, coastlineKm: 853, numLandBorders: 4, highestPointM: 2419, co2PerCapitaTons: 0.6 },
  { name: 'Sudafrica', iso2: 'ZA', population: 60414000, areaKm2: 1221037, gdpUsd: 400000000000, lifeExpectancyYears: 65.0, medianAgeYears: 28.0, coastlineKm: 2798, numLandBorders: 6, highestPointM: 3450, co2PerCapitaTons: 6.9 },
  { name: 'Indonesia', iso2: 'ID', population: 277534000, areaKm2: 1904569, gdpUsd: 1370000000000, lifeExpectancyYears: 68.0, medianAgeYears: 30.0, coastlineKm: 54716, numLandBorders: 3, highestPointM: 4884, co2PerCapitaTons: 2.3 },
  { name: 'Arabia Saudita', iso2: 'SA', population: 36947000, areaKm2: 2149690, gdpUsd: 1070000000000, lifeExpectancyYears: 77.0, medianAgeYears: 30.5, coastlineKm: 2640, numLandBorders: 7, highestPointM: 3133, co2PerCapitaTons: 18.0 },
].map((country) => ({
  ...country,
  densityKm2: Math.round((country.population / country.areaKm2) * 10) / 10,
  gdpPerCapitaUsd: Math.round(country.gdpUsd / country.population),
}))

function shuffledCountries() {
  return [...COUNTRIES].sort(() => Math.random() - 0.5)
}

// Elige `count` paises al azar que tengan valores distintos para la metrica
// dada, para que siempre exista un unico orden "correcto" posible.
export function getRandomCountriesForMetric(metric, count, attempts = 20) {
  for (let i = 0; i < attempts; i += 1) {
    const candidate = shuffledCountries().slice(0, count)
    const values = candidate.map((country) => country[metric.key])
    if (new Set(values).size === values.length) return candidate
  }
  return shuffledCountries().slice(0, count)
}
