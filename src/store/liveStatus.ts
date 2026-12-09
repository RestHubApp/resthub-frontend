import { useSyncExternalStore } from 'react'

import { currentChannelStatus, subscribeChannelStatus, type ChannelStatus } from '@/services/eventChannel'

/** `connecting` al abrir, `live` con el canal activo, `offline` mientras reintenta. */
export type LiveStatus = ChannelStatus

/**
 * El estado del canal de avisos (`GET /events`), al día con cada cambio, o
 * `null` si no está abierto. El canal es uno solo para toda la sesión, así
 * que el armazón y cada pantalla leen lo mismo sin abrir conexiones propias.
 */
export function useLiveStatus(): LiveStatus | null {
  return useSyncExternalStore(subscribeChannelStatus, currentChannelStatus, () => null)
}

/** El estado para el indicador «En vivo» de una pantalla: mientras el canal no abre, está conectando. */
export function useScreenLiveStatus(): LiveStatus {
  return useLiveStatus() ?? 'connecting'
}
