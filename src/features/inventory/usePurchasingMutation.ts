import type { QueryKey } from '@tanstack/react-query'

import { STOCK_KEYS } from '@/store/liveTopics'
import { useNotifiedMutation } from '@/store/useNotifiedMutation'

interface PurchasingMutationOptions<TVariables, TResult> {
  readonly mutationFn: (variables: TVariables) => Promise<TResult>
  readonly success: (result: TResult) => string
  readonly failure: string
  readonly onSuccess?: (result: TResult) => void
  /** Lo que se relee si el servidor lo rechaza (p. ej. otro ya cambió la orden). */
  readonly invalidateOnError?: readonly QueryKey[]
}

/**
 * Un cambio en compras: proveedores u órdenes.
 *
 * Relee de fondo todo lo que depende del stock: recibir una orden cambia las
 * alertas, las sugerencias y los platos que la carta puede ofrecer.
 */
export function usePurchasingMutation<TVariables, TResult>({
  mutationFn,
  success,
  failure,
  onSuccess,
  invalidateOnError = [],
}: PurchasingMutationOptions<TVariables, TResult>) {
  return useNotifiedMutation({
    mutationFn,
    success,
    failure,
    invalidate: STOCK_KEYS,
    invalidateOnError,
    ...(onSuccess === undefined ? {} : { onSuccess }),
  })
}
