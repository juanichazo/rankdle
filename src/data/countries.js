import { shuffle } from '../utils/shuffle'

// Base de datos chica de paises con metricas para el juego.
// Fuente: valores aproximados (poblacion, PBI, esperanza de vida, etc. ~2023).
// A futuro esto podria reemplazarse por una API externa.
//
// Campos agregados en la tanda de metricas "inesperadas". Cada uno usa una
// unica fuente y un unico anio para los 20 paises, asi los valores son
// comparables entre si:
//
// - forestPct               Superficie forestal (% del area de tierra)
//                           Banco Mundial AG.LND.FRST.ZS (FAO), 2022
// - agriculturalPct         Superficie agropecuaria (% del area de tierra)
//                           Banco Mundial AG.LND.AGRI.ZS (FAO), 2023
// - rainfallMmYear          Precipitacion media anual (mm)
//                           Banco Mundial AG.LND.PRCP.MM (FAO AQUASTAT),
//                           promedio climatico de largo plazo
// - urbanPopulationPct      Poblacion urbana (% del total)
//                           Banco Mundial SP.URB.TOTL.IN.ZS (ONU WUP), 2023
// - mobileSubsPer100        Lineas moviles cada 100 habitantes
//                           Banco Mundial IT.CEL.SETS.P2 (UIT), 2023
// - renewableElectricityPct Electricidad de fuentes renovables (%)
//                           Ember via Our World in Data, 2024
// - meatKgPerCapita         Consumo de carne per capita (kg/anio, suma de
//                           vacuna, porcina, aviar, ovina/caprina y otras)
//                           FAO Food Balances via Our World in Data, 2022
// - fishKgPerCapita         Consumo de pescados y mariscos per capita (kg/anio)
//                           FAO Food Balances via Our World in Data, 2022
// - eggsKgPerCapita         Consumo de huevos per capita (kg/anio)
//                           FAO Food Balances via Our World in Data, 2022
// - caloriesPerDay          Suministro calorico diario per capita (kcal/dia)
//                           FAO Food Balances via Our World in Data, 2022
// - alcoholLitersPerCapita  Consumo de alcohol puro per capita (L/anio, +15 anios)
//                           OMS via Our World in Data, 2020
export const COUNTRIES = [
  { name: 'Argentina', iso2: 'AR', population: 45810000, areaKm2: 2780400, gdpUsd: 640000000000, lifeExpectancyYears: 76.5, medianAgeYears: 32.0, coastlineKm: 4989, numLandBorders: 5, highestPointM: 6961, co2PerCapitaTons: 3.6, forestPct: 10.36, agriculturalPct: 42.4, rainfallMmYear: 591, urbanPopulationPct: 92.19, mobileSubsPer100: 137.7, renewableElectricityPct: 34.38, meatKgPerCapita: 113.9, fishKgPerCapita: 7.1, eggsKgPerCapita: 18.4, caloriesPerDay: 3355.1, alcoholLitersPerCapita: 8.05 },
  { name: 'Brasil', iso2: 'BR', population: 216400000, areaKm2: 8515767, gdpUsd: 2170000000000, lifeExpectancyYears: 76.0, medianAgeYears: 34.0, coastlineKm: 7491, numLandBorders: 10, highestPointM: 2995, co2PerCapitaTons: 2.2, forestPct: 59.13, agriculturalPct: 28.3, rainfallMmYear: 1761, urbanPopulationPct: 87.62, mobileSubsPer100: 101, renewableElectricityPct: 87.33, meatKgPerCapita: 101.2, fishKgPerCapita: 8.2, eggsKgPerCapita: 12.5, caloriesPerDay: 3419.5, alcoholLitersPerCapita: 7.7 },
  { name: 'Estados Unidos', iso2: 'US', population: 339996000, areaKm2: 9833517, gdpUsd: 27360000000000, lifeExpectancyYears: 79.0, medianAgeYears: 38.5, coastlineKm: 19924, numLandBorders: 2, highestPointM: 6190, co2PerCapitaTons: 14.9, forestPct: 33.87, agriculturalPct: 46.1, rainfallMmYear: 715, urbanPopulationPct: 80.07, mobileSubsPer100: 112.4, renewableElectricityPct: 24.06, meatKgPerCapita: 122.5, fishKgPerCapita: 22.1, eggsKgPerCapita: 15.7, caloriesPerDay: 3937, alcoholLitersPerCapita: 9.9 },
  { name: 'Canada', iso2: 'CA', population: 38930000, areaKm2: 9984670, gdpUsd: 2140000000000, lifeExpectancyYears: 82.0, medianAgeYears: 41.0, coastlineKm: 202080, numLandBorders: 1, highestPointM: 5959, co2PerCapitaTons: 14.3, forestPct: 39.47, agriculturalPct: 6.5, rainfallMmYear: 537, urbanPopulationPct: 82.53, mobileSubsPer100: 94.1, renewableElectricityPct: 64.27, meatKgPerCapita: 90.8, fishKgPerCapita: 21.1, eggsKgPerCapita: 15.6, caloriesPerDay: 3581.9, alcoholLitersPerCapita: 9.89 },
  { name: 'Mexico', iso2: 'MX', population: 128455000, areaKm2: 1964375, gdpUsd: 1790000000000, lifeExpectancyYears: 75.0, medianAgeYears: 29.0, coastlineKm: 9330, numLandBorders: 3, highestPointM: 5636, co2PerCapitaTons: 3.0, forestPct: 33.66, agriculturalPct: 50.7, rainfallMmYear: 758, urbanPopulationPct: 79.47, mobileSubsPer100: 111.7, renewableElectricityPct: 21.12, meatKgPerCapita: 76.8, fishKgPerCapita: 13.7, eggsKgPerCapita: 21.3, caloriesPerDay: 3263.4, alcoholLitersPerCapita: 4.79 },
  { name: 'China', iso2: 'CN', population: 1410710000, areaKm2: 9596960, gdpUsd: 17790000000000, lifeExpectancyYears: 78.0, medianAgeYears: 39.0, coastlineKm: 14500, numLandBorders: 14, highestPointM: 8849, co2PerCapitaTons: 8.4, forestPct: 23.83, agriculturalPct: 55.4, rainfallMmYear: 645, urbanPopulationPct: 65.53, mobileSubsPer100: 128.2, renewableElectricityPct: 33.7, meatKgPerCapita: 69.9, fishKgPerCapita: 41.6, eggsKgPerCapita: 22.3, caloriesPerDay: 3472.3, alcoholLitersPerCapita: 4.58 },
  { name: 'India', iso2: 'IN', population: 1428628000, areaKm2: 3287263, gdpUsd: 3730000000000, lifeExpectancyYears: 70.0, medianAgeYears: 28.0, coastlineKm: 7000, numLandBorders: 6, highestPointM: 8586, co2PerCapitaTons: 1.9, forestPct: 24.45, agriculturalPct: 60.1, rainfallMmYear: 1083, urbanPopulationPct: 35.07, mobileSubsPer100: 80.6, renewableElectricityPct: 19.81, meatKgPerCapita: 8, fishKgPerCapita: 8.8, eggsKgPerCapita: 4.6, caloriesPerDay: 2594.9, alcoholLitersPerCapita: 4.1 },
  { name: 'Japon', iso2: 'JP', population: 123290000, areaKm2: 377975, gdpUsd: 4210000000000, lifeExpectancyYears: 84.5, medianAgeYears: 49.0, coastlineKm: 29751, numLandBorders: 0, highestPointM: 3776, co2PerCapitaTons: 8.5, forestPct: 68.41, agriculturalPct: 12.6, rainfallMmYear: 1668, urbanPopulationPct: 92.08, mobileSubsPer100: 178.4, renewableElectricityPct: 22.94, meatKgPerCapita: 59.9, fishKgPerCapita: 45, eggsKgPerCapita: 19.8, caloriesPerDay: 2670.1, alcoholLitersPerCapita: 6.38 },
  { name: 'Rusia', iso2: 'RU', population: 144444000, areaKm2: 17098242, gdpUsd: 2060000000000, lifeExpectancyYears: 73.0, medianAgeYears: 40.0, coastlineKm: 37653, numLandBorders: 14, highestPointM: 5642, co2PerCapitaTons: 11.4, forestPct: 49.78, agriculturalPct: 13.2, rainfallMmYear: 460, urbanPopulationPct: 74.98, mobileSubsPer100: 180.8, renewableElectricityPct: 18.1, meatKgPerCapita: 81.5, fishKgPerCapita: 22.8, eggsKgPerCapita: 16.7, caloriesPerDay: 3501.6, alcoholLitersPerCapita: 10.53 },
  { name: 'Alemania', iso2: 'DE', population: 84548000, areaKm2: 357022, gdpUsd: 4530000000000, lifeExpectancyYears: 81.0, medianAgeYears: 45.5, coastlineKm: 2389, numLandBorders: 9, highestPointM: 2962, co2PerCapitaTons: 7.7, forestPct: 32.69, agriculturalPct: 47.5, rainfallMmYear: 700, urbanPopulationPct: 81.9, mobileSubsPer100: 124.7, renewableElectricityPct: 58.64, meatKgPerCapita: 71.1, fishKgPerCapita: 13.1, eggsKgPerCapita: 15.5, caloriesPerDay: 3600.3, alcoholLitersPerCapita: 11.84 },
  { name: 'Francia', iso2: 'FR', population: 68171000, areaKm2: 551695, gdpUsd: 3050000000000, lifeExpectancyYears: 82.5, medianAgeYears: 42.0, coastlineKm: 4853, numLandBorders: 8, highestPointM: 4808, co2PerCapitaTons: 4.6, forestPct: 32.32, agriculturalPct: 52.5, rainfallMmYear: 867, urbanPopulationPct: 78.78, mobileSubsPer100: 116.7, renewableElectricityPct: 27.18, meatKgPerCapita: 82.8, fishKgPerCapita: 32.7, eggsKgPerCapita: 13.4, caloriesPerDay: 3532.3, alcoholLitersPerCapita: 10.32 },
  { name: 'Reino Unido', iso2: 'GB', population: 67736000, areaKm2: 243610, gdpUsd: 3340000000000, lifeExpectancyYears: 81.0, medianAgeYears: 40.5, coastlineKm: 12429, numLandBorders: 1, highestPointM: 1345, co2PerCapitaTons: 4.9, forestPct: 13.26, agriculturalPct: 70.3, rainfallMmYear: 1220, urbanPopulationPct: 83.16, mobileSubsPer100: 122.8, renewableElectricityPct: 50.65, meatKgPerCapita: 83.8, fishKgPerCapita: 17.8, eggsKgPerCapita: 10.2, caloriesPerDay: 3337.9, alcoholLitersPerCapita: 10.73 },
  { name: 'Italia', iso2: 'IT', population: 58871000, areaKm2: 301340, gdpUsd: 2190000000000, lifeExpectancyYears: 83.0, medianAgeYears: 47.5, coastlineKm: 7600, numLandBorders: 6, highestPointM: 4808, co2PerCapitaTons: 5.5, forestPct: 32.71, agriculturalPct: 44.3, rainfallMmYear: 832, urbanPopulationPct: 69.54, mobileSubsPer100: 131.9, renewableElectricityPct: 50.17, meatKgPerCapita: 72.2, fishKgPerCapita: 29.3, eggsKgPerCapita: 13.8, caloriesPerDay: 3709.3, alcoholLitersPerCapita: 6.97 },
  { name: 'Espana', iso2: 'ES', population: 47910000, areaKm2: 505990, gdpUsd: 1580000000000, lifeExpectancyYears: 83.5, medianAgeYears: 44.5, coastlineKm: 4964, numLandBorders: 4, highestPointM: 3715, co2PerCapitaTons: 4.6, forestPct: 37.18, agriculturalPct: 49.6, rainfallMmYear: 636, urbanPopulationPct: 80.13, mobileSubsPer100: 127.7, renewableElectricityPct: 57.34, meatKgPerCapita: 100.5, fishKgPerCapita: 36.9, eggsKgPerCapita: 14.8, caloriesPerDay: 3355.2, alcoholLitersPerCapita: 9.16 },
  { name: 'Australia', iso2: 'AU', population: 26439000, areaKm2: 7692024, gdpUsd: 1730000000000, lifeExpectancyYears: 83.0, medianAgeYears: 38.0, coastlineKm: 25760, numLandBorders: 0, highestPointM: 2228, co2PerCapitaTons: 15.0, forestPct: 17.42, agriculturalPct: 47.2, rainfallMmYear: 534, urbanPopulationPct: 87.49, mobileSubsPer100: 112.5, renewableElectricityPct: 35.08, meatKgPerCapita: 113.3, fishKgPerCapita: 24.5, eggsKgPerCapita: 7.1, caloriesPerDay: 3539.6, alcoholLitersPerCapita: 10.29 },
  { name: 'Egipto', iso2: 'EG', population: 112717000, areaKm2: 1002450, gdpUsd: 380000000000, lifeExpectancyYears: 71.5, medianAgeYears: 24.5, coastlineKm: 2450, numLandBorders: 3, highestPointM: 2629, co2PerCapitaTons: 2.2, forestPct: 0.05, agriculturalPct: 4.1, rainfallMmYear: 18, urbanPopulationPct: 42.71, mobileSubsPer100: 92.8, renewableElectricityPct: 11.2, meatKgPerCapita: 27.1, fishKgPerCapita: 20.9, eggsKgPerCapita: 4, caloriesPerDay: 3107.9, alcoholLitersPerCapita: 0.13 },
  { name: 'Nigeria', iso2: 'NG', population: 223800000, areaKm2: 923768, gdpUsd: 390000000000, lifeExpectancyYears: 55.0, medianAgeYears: 18.5, coastlineKm: 853, numLandBorders: 4, highestPointM: 2419, co2PerCapitaTons: 0.6, forestPct: 23.39, agriculturalPct: 76.2, rainfallMmYear: 1150, urbanPopulationPct: 62.17, mobileSubsPer100: 98.5, renewableElectricityPct: 25, meatKgPerCapita: 7.4, fishKgPerCapita: 7, eggsKgPerCapita: 2.7, caloriesPerDay: 2520.6, alcoholLitersPerCapita: 3.78 },
  { name: 'Sudafrica', iso2: 'ZA', population: 60414000, areaKm2: 1221037, gdpUsd: 400000000000, lifeExpectancyYears: 65.0, medianAgeYears: 28.0, coastlineKm: 2798, numLandBorders: 6, highestPointM: 3450, co2PerCapitaTons: 6.9, forestPct: 14, agriculturalPct: 79.4, rainfallMmYear: 495, urbanPopulationPct: 63.58, mobileSubsPer100: 171.5, renewableElectricityPct: 12.51, meatKgPerCapita: 60.1, fishKgPerCapita: 5.7, eggsKgPerCapita: 6.9, caloriesPerDay: 2724.2, alcoholLitersPerCapita: 7.13 },
  { name: 'Indonesia', iso2: 'ID', population: 277534000, areaKm2: 1904569, gdpUsd: 1370000000000, lifeExpectancyYears: 68.0, medianAgeYears: 30.0, coastlineKm: 54716, numLandBorders: 3, highestPointM: 4884, co2PerCapitaTons: 2.3, forestPct: 48.04, agriculturalPct: 29.1, rainfallMmYear: 2702, urbanPopulationPct: 58.12, mobileSubsPer100: 125.2, renewableElectricityPct: 18.09, meatKgPerCapita: 19.3, fishKgPerCapita: 40.8, eggsKgPerCapita: 19.3, caloriesPerDay: 2906.8, alcoholLitersPerCapita: 0.07 },
  { name: 'Arabia Saudita', iso2: 'SA', population: 36947000, areaKm2: 2149690, gdpUsd: 1070000000000, lifeExpectancyYears: 77.0, medianAgeYears: 30.5, coastlineKm: 2640, numLandBorders: 7, highestPointM: 3133, co2PerCapitaTons: 18.0, forestPct: 0.45, agriculturalPct: 80.8, rainfallMmYear: 59, urbanPopulationPct: 84.3, mobileSubsPer100: 157.8, renewableElectricityPct: 2.16, meatKgPerCapita: 66, fishKgPerCapita: 13.3, eggsKgPerCapita: 10.6, caloriesPerDay: 3720.5, alcoholLitersPerCapita: 0 },
].map((country) => ({
  ...country,
  densityKm2: Math.round((country.population / country.areaKm2) * 10) / 10,
  gdpPerCapitaUsd: Math.round(country.gdpUsd / country.population),
}))

function shuffledCountries() {
  return shuffle(COUNTRIES)
}

// Elige `count` paises al azar que tengan valores distintos para la metrica
// dada, para que siempre exista un unico orden "correcto" posible.
// Recorre una permutacion al azar y descarta los valores ya vistos: asi el
// resultado nunca tiene empates, en vez de reintentar y terminar aceptandolos.
export function getRandomCountriesForMetric(metric, count) {
  const picked = []
  const seen = new Set()

  for (const country of shuffledCountries()) {
    const value = country[metric.key]
    if (seen.has(value)) continue
    seen.add(value)
    picked.push(country)
    if (picked.length === count) break
  }

  return picked
}
