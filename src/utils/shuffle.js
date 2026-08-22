// Fisher-Yates: todas las permutaciones salen con la misma probabilidad.
//
// El atajo `sort(() => Math.random() - 0.5)` parece equivalente pero esta muy
// sesgado: el comparador es inconsistente y el resultado depende del algoritmo
// de ordenamiento. Medido en V8 sobre las 23 metricas, el primer elemento salia
// 1,65x mas seguido que el uniforme y el ultimo 0,80x — o sea que las metricas
// agregadas al final de la lista aparecian bastante menos que las viejas.
export function shuffle(items) {
  const result = [...items]

  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }

  return result
}
