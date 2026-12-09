import { useSyncExternalStore } from 'react'

import { useLiveStatus, type LiveStatus } from '@/store/liveStatus'
import { useQueuedOrders, type QueuedOrder } from '@/store/offlineQueue'
import { useStaffAccount } from '@/store/session'

/** `online`: hay red y el canal en vivo, si lo hay, está conectado; `reconnecting`: el canal se cortó; `offline`: sin red. */
export type ConnectionState = 'online' | 'reconnecting' | 'offline'

export interface Connection {
  readonly state: ConnectionState
  /** El canal en vivo de la sesión, o `null` si no hay (la cuenta de plataforma). */
  readonly live: LiveStatus | null
  /** Los pedidos de esta cuenta que esperan señal. */
  readonly pending: readonly QueuedOrder[]
}

function subscribeNetwork(listener: () => void): () => void {
  window.addEventListener('online', listener)
  window.addEventListener('offline', listener)
  return () => {
    window.removeEventListener('online', listener)
    window.removeEventListener('offline', listener)
  }
}

const hasNetwork = () => navigator.onLine

function connectionState(isOnline: boolean, live: LiveStatus | null): ConnectionState {
  if (!isOnline) {
    return 'offline'
  }
  // `connecting` es la primera apertura del canal (o la reapertura con el
  // token renovado): nada se cortó todavía, así que no se anuncia «Reconectando».
  return live === 'offline' ? 'reconnecting' : 'online'
}

/**
 * Cómo está la conexión de este equipo: la red del navegador, el canal en
 * vivo (`GET /events`) que el armazón mantiene abierto mientras hay sesión, y
 * la cola de pedidos tomados sin señal. No abre ninguna conexión propia.
 * El reintento de la cola vive en el panel, que se baja al abrirlo.
 */
export function useConnection(): Connection {
  const isOnline = useSyncExternalStore(subscribeNetwork, hasNetwork, () => true)
  const live = useLiveStatus()
  const pending = useQueuedOrders(useStaffAccount())

  return { state: connectionState(isOnline, live), live, pending }
}
