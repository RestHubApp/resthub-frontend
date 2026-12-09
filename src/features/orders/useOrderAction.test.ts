import { describe, expect, it } from '@jest/globals'
import { QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { createElement, type ReactNode } from 'react'

import { order } from '#jest/fixtures/orders'
import { queryClient } from '@/services/queryClient'
import { useOrderAction } from './useOrderAction'

const MARK = 'prueba-accion'
const ORDERS = ['orders', MARK]
const CASH = ['cash', MARK]
const CUSTOMERS = ['customers', MARK]

function wrapper({ children }: { children: ReactNode }) {
  return createElement(QueryClientProvider, { client: queryClient }, children)
}

async function run(movesMoney: boolean) {
  for (const key of [ORDERS, CASH, CUSTOMERS]) {
    queryClient.setQueryData(key, [])
  }
  const { result } = renderHook(() => useOrderAction({ mutationFn: () => Promise.resolve(order()), movesMoney }), { wrapper })
  act(() => {
    result.current.mutate()
  })
  await waitFor(() => {
    expect(result.current.isSuccess).toBe(true)
  })
}

function isStale(key: readonly string[]): boolean | undefined {
  return queryClient.getQueryState(key)?.isInvalidated
}

describe('useOrderAction', () => {
  it('una acción cualquiera relee los pedidos, pero no la caja ni los clientes', async () => {
    await run(false)

    expect(isStale(ORDERS)).toBe(true)
    expect(isStale(CASH)).toBe(false)
    expect(isStale(CUSTOMERS)).toBe(false)
  })

  it('un cobro relee además la caja y el gasto del cliente', async () => {
    await run(true)

    expect(isStale(ORDERS)).toBe(true)
    expect(isStale(CASH)).toBe(true)
    expect(isStale(CUSTOMERS)).toBe(true)
  })
})
