// Convierte un codigo ISO 3166-1 alpha-2 (ej. "AR") en el emoji de bandera correspondiente.
export function flagEmoji(iso2) {
  return iso2
    .toUpperCase()
    .replace(/./g, (char) => String.fromCodePoint(127397 + char.charCodeAt(0)))
}
