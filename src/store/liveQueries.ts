import { type QueryClient, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'

import { subscribeServerEvents } from '@/services/eventChannel'
import { KEYS_BY_TOPIC, LIVE_KEYS } from './liveTopics'

function invalidate(queryClient: QueryClient, keys: readonly (readonly unknown[])[]): void {
  for (const queryKey of keys) {
    void queryClient.invalidateQueries({ queryKey })
  }
}

/**
 * Arma el manejador de avisos del canal en vivo.
 *
 * Un aviso invalida las consultas de su tema y TanStack Query vuelve a pedir
 * solo las que están en pantalla; las demás quedan marcadas y se piden al
 * abrir su pantalla. El primer `ready` no pide nada. Los siguientes son una
 * reconexión: pudo perderse un aviso en el corte, así que se pide todo.
 */
export function createLiveEventHandler(queryClient: QueryClient): (event: { type: string }) => void {
  let hasConnected = false
  return (event) => {
    if (event.type !== 'ready') {
      invalidate(queryClient, KEYS_BY_TOPIC[event.type] ?? [])
      return
    }
    if (hasConnected) {
      invalidate(queryClient, LIVE_KEYS)
    }
    hasConnected = true
  }
}

/**
 * Mantiene al día los datos del local mientras haya sesión: lo monta el
 * armazón una sola vez, así que cualquier pantalla se actualiza sola cuando
 * otra persona cambia algo, no solo las de pedidos.
 */
export function useLiveQueries(enabled: boolean): void {
  const queryClient = useQueryClient()
  useEffect(() => {
    if (!enabled) {
      return undefined
    }
    return subscribeServerEvents(createLiveEventHandler(queryClient))
  }, [enabled, queryClient])
}
