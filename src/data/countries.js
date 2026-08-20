// Base de datos chica de paises con metricas para el juego.
// Fuente: valores aproximados (poblacion y PBI ~2023, superficie constante).
// A futuro esto podria reemplazarse por una API externa.
export const COUNTRIES = [
  { name: 'Argentina', iso2: 'AR', population: 45810000, areaKm2: 2780400, gdpUsd: 640000000000 },
  { name: 'Brasil', iso2: 'BR', population: 216400000, areaKm2: 8515767, gdpUsd: 2170000000000 },
  { name: 'Estados Unidos', iso2: 'US', population: 339996000, areaKm2: 9833517, gdpUsd: 27360000000000 },
  { name: 'Canada', iso2: 'CA', population: 38930000, areaKm2: 9984670, gdpUsd: 2140000000000 },
  { name: 'Mexico', iso2: 'MX', population: 128455000, areaKm2: 1964375, gdpUsd: 1790000000000 },
  { name: 'China', iso2: 'CN', population: 1410710000, areaKm2: 9596960, gdpUsd: 17790000000000 },
  { name: 'India', iso2: 'IN', population: 1428628000, areaKm2: 3287263, gdpUsd: 3730000000000 },
  { name: 'Japon', iso2: 'JP', population: 123290000, areaKm2: 377975, gdpUsd: 4210000000000 },
  { name: 'Rusia', iso2: 'RU', population: 144444000, areaKm2: 17098242, gdpUsd: 2060000000000 },
  { name: 'Alemania', iso2: 'DE', population: 84548000, areaKm2: 357022, gdpUsd: 4530000000000 },
  { name: 'Francia', iso2: 'FR', population: 68171000, areaKm2: 551695, gdpUsd: 3050000000000 },
  { name: 'Reino Unido', iso2: 'GB', population: 67736000, areaKm2: 243610, gdpUsd: 3340000000000 },
  { name: 'Italia', iso2: 'IT', population: 58871000, areaKm2: 301340, gdpUsd: 2190000000000 },
  { name: 'Espana', iso2: 'ES', population: 47910000, areaKm2: 505990, gdpUsd: 1580000000000 },
  { name: 'Australia', iso2: 'AU', population: 26439000, areaKm2: 7692024, gdpUsd: 1730000000000 },
  { name: 'Egipto', iso2: 'EG', population: 112717000, areaKm2: 1002450, gdpUsd: 380000000000 },
  { name: 'Nigeria', iso2: 'NG', population: 223800000, areaKm2: 923768, gdpUsd: 390000000000 },
  { name: 'Sudafrica', iso2: 'ZA', population: 60414000, areaKm2: 1221037, gdpUsd: 400000000000 },
  { name: 'Indonesia', iso2: 'ID', population: 277534000, areaKm2: 1904569, gdpUsd: 1370000000000 },
  { name: 'Arabia Saudita', iso2: 'SA', population: 36947000, areaKm2: 2149690, gdpUsd: 1070000000000 },
].map((country) => ({
  ...country,
  densityKm2: Math.round((country.population / country.areaKm2) * 10) / 10,
}))

export function getRandomCountries(count) {
  const shuffled = [...COUNTRIES].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count)
}
