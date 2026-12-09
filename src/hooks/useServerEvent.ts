import { useEffect, useRef } from 'react'

import { subscribeServerEvents } from '@/services/eventChannel'

/**
 * Escucha un tema del canal de avisos del servidor (`GET /events`) mientras
 * el componente está en pantalla.
 *
 * El canal es uno solo para toda la pestaña (`services/eventChannel`): esta
 * escucha se suma a él, no abre una conexión propia. `onEvent` puede cambiar
 * en cada render sin volver a suscribirse.
 */
export function useServerEvent(topic: string, onEvent: (data: string) => void, enabled = true): void {
  const callback = useRef(onEvent)
  useEffect(() => {
    callback.current = onEvent
  })

  useEffect(() => {
    if (!enabled) {
      return undefined
    }
    return subscribeServerEvents((event) => {
      if (event.type === topic) {
        callback.current(event.data)
      }
    })
  }, [topic, enabled])
}
