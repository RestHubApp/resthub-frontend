import { describe, expect, it, jest } from '@jest/globals'
import { QueryClient } from '@tanstack/react-query'

import { currentUserQueryKey } from '@/api/auth'
import { cashQueryKey } from '@/api/cash'
import { lowStockQuery } from '@/api/insights'
import { inventoryQueryKey } from '@/api/inventory'
import { menuQueryKey } from '@/api/menu'
import { ordersQueryKey } from '@/api/orders'
import { tablesQueryKey } from '@/api/tables'
import { createLiveEventHandler } from './liveQueries'
import { LIVE_KEYS } from './liveTopics'

function handler() {
  const queryClient = new QueryClient()
  const invalidate = jest.spyOn(queryClient, 'invalidateQueries')
  return { invalidate, handle: createLiveEventHandler(queryClient) }
}

describe('createLiveEventHandler', () => {
  it('un aviso de pedidos invalida lo que depende de un pedido, y nada más', () => {
    const { invalidate, handle } = handler()

    handle({ type: 'orders' })

    expect(invalidate).toHaveBeenCalledWith({ queryKey: ordersQueryKey })
    expect(invalidate).toHaveBeenCalledWith({ queryKey: tablesQueryKey })
    expect(invalidate).toHaveBeenCalledWith({ queryKey: cashQueryKey })
    expect(invalidate).not.toHaveBeenCalledWith({ queryKey: menuQueryKey })
  })

  it('un aviso de stock relee el inventario, la carta (platos sin insumos) y lo que hay que reponer', () => {
    const { invalidate, handle } = handler()

    handle({ type: 'stock' })

    expect(invalidate).toHaveBeenCalledWith({ queryKey: inventoryQueryKey })
    expect(invalidate).toHaveBeenCalledWith({ queryKey: menuQueryKey })
    expect(invalidate).toHaveBeenCalledWith({ queryKey: lowStockQuery.queryKey })
  })

  it('un cambio de permisos relee la cuenta', () => {
    const { invalidate, handle } = handler()

    handle({ type: 'permissions' })

    expect(invalidate).toHaveBeenCalledWith({ queryKey: currentUserQueryKey })
  })

  it('un tema desconocido no invalida nada', () => {
    const { invalidate, handle } = handler()

    handle({ type: 'otro' })

    expect(invalidate).not.toHaveBeenCalled()
  })

  it('el primer ready no pide nada; los siguientes, al reconectar, piden todo de nuevo', () => {
    const { invalidate, handle } = handler()

    handle({ type: 'ready' })
    expect(invalidate).not.toHaveBeenCalled()

    handle({ type: 'ready' })
    expect(invalidate).toHaveBeenCalledTimes(LIVE_KEYS.length)
    expect(invalidate).toHaveBeenCalledWith({ queryKey: menuQueryKey })
  })

  it('al reconectar no pide dos veces la misma consulta', () => {
    const keys = LIVE_KEYS.map((key) => key.join('/'))

    expect(new Set(keys).size).toBe(keys.length)
  })
})
