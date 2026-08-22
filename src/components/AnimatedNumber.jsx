import { useEffect, useRef, useState } from 'react'

const DEFAULT_DURATION = 700

function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

// Contador que "sube" hasta el valor nuevo en vez de saltar de golpe.
// Mientras corre expone data-counting="true" para que el CSS lo destaque.
export default function AnimatedNumber({
  value,
  from,
  duration = DEFAULT_DURATION,
  className,
}) {
  const [reduce] = useState(prefersReducedMotion)
  // `from` permite arrancar desde otro numero al montar (el resumen final
  // sube desde 0 en vez de aparecer ya con el puntaje puesto).
  const [display, setDisplay] = useState(from ?? value)
  const fromRef = useRef(from ?? value)
  const displayRef = useRef(from ?? value)
  const frameRef = useRef(0)

  useEffect(() => {
    const from = fromRef.current
    if (reduce || from === value) {
      fromRef.current = value
      return undefined
    }

    const start = performance.now()

    const step = (now) => {
      // rAF puede entregar el timestamp del frame en curso, anterior a `start`;
      // sin acotar, `t` da negativo y el contador parpadea en negativo.
      const t = Math.min(1, Math.max(0, (now - start) / duration))
      const eased = 1 - (1 - t) ** 3
      const next = Math.round(from + (value - from) * eased)
      displayRef.current = next
      setDisplay(next)
      if (t < 1) {
        frameRef.current = requestAnimationFrame(step)
        return
      }
      fromRef.current = value
    }

    frameRef.current = requestAnimationFrame(step)

    // Si el valor cambia a mitad de la animacion, la proxima tiene que arrancar
    // desde el numero que quedo en pantalla. Sin esto `fromRef` sigue apuntando
    // al origen de la animacion anterior y el contador pega un salto para atras.
    return () => {
      cancelAnimationFrame(frameRef.current)
      fromRef.current = displayRef.current
    }
  }, [value, duration, reduce])

  // `display` siempre es entero, asi que comparamos contra el valor redondeado:
  // con un `value` decimal, `shown === value` nunca daria true y el contador
  // quedaria marcado como "contando" para siempre.
  const target = Math.round(value)
  const shown = reduce ? target : display

  return (
    <span className={className} data-counting={shown === target ? undefined : 'true'}>
      {shown}
    </span>
  )
}
