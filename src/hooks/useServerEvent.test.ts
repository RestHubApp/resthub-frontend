import { afterEach, describe, expect, it } from '@jest/globals'
import { renderHook, waitFor } from '@testing-library/react'

import { noticesChannel } from '#jest/channel'
import { setAuthToken } from '@/services/apiCredentials'
import { useServerEvent } from './useServerEvent'

const ORDERS = 'orders'

function listen(topic: string, enabled = true) {
  const received: string[] = []
  const view = renderHook(() => {
    useServerEvent(topic, (data) => received.push(data), enabled)
  })
  return { received, ...view }
}

afterEach(() => {
  setAuthToken(null)
})

describe('useServerEvent', () => {
  it('entrega solo los avisos de su tema', async () => {
    const channel = noticesChannel()
    setAuthToken('t')
    const { received } = listen(ORDERS)
    await waitFor(() => {
      expect(channel.connections).toHaveLength(1)
    })

    channel.issue('cash', '{"id":1}')
    channel.issue(ORDERS, '{"id":2}')

    await waitFor(() => {
      expect(received).toEqual(['{"id":2}'])
    })
  })

  it('dos escuchas en pantalla comparten la misma conexión', async () => {
    const channel = noticesChannel()
    setAuthToken('t')
    const orders = listen(ORDERS)
    const cash = listen('cash')
    await waitFor(() => {
      expect(channel.connections).toHaveLength(1)
    })

    channel.issue('cash', '{"id":1}')

    await waitFor(() => {
      expect(cash.received).toEqual(['{"id":1}'])
    })
    expect(orders.received).toEqual([])
    expect(channel.connections).toHaveLength(1)
  })

  it('desactivado no abre ninguna conexión', () => {
    const channel = noticesChannel()
    setAuthToken('t')
    listen(ORDERS, false)
    expect(channel.connections).toHaveLength(0)
  })

  it('al desmontarse deja de recibir avisos', async () => {
    const channel = noticesChannel()
    setAuthToken('t')
    const gone = listen(ORDERS)
    const stays = listen(ORDERS)
    await waitFor(() => {
      expect(channel.connections).toHaveLength(1)
    })

    gone.unmount()
    channel.issue(ORDERS, '{"id":3}')

    await waitFor(() => {
      expect(stays.received).toEqual(['{"id":3}'])
    })
    expect(gone.received).toEqual([])
  })
})
