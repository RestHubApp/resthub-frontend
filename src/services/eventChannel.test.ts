import { afterEach, describe, expect, it, jest } from '@jest/globals'
import { waitFor } from '@testing-library/react'

import { noticesChannel, type FakeChannel } from '#jest/channel'
import { setAuthToken } from './apiCredentials'
import { currentChannelStatus, subscribeChannelStatus, subscribeServerEvents, type ServerEvent } from './eventChannel'

const READY = '{"retry_ms":3000}'

const stops: (() => void)[] = []

/** Suma una escucha al canal y anota lo que recibe; se quita sola al terminar la prueba. */
function listen(): ServerEvent[] {
  const received: ServerEvent[] = []
  stops.push(subscribeServerEvents((event) => received.push(event)))
  return received
}

async function connected(channel: FakeChannel, count = 1) {
  await waitFor(() => {
    expect(channel.connections).toHaveLength(count)
  })
}

// Adelanta el reloj falso y deja correr la red: MSW responde en el socket de
// Node a lo largo de varias vueltas de `setImmediate` (que no se falsea).
const { setImmediate: nextTurn } = globalThis as unknown as { setImmediate: (callback: () => void) => void }

async function advance(ms: number) {
  await jest.advanceTimersByTimeAsync(ms)
  for (let turn = 0; turn < 20; turn += 1) {
    await new Promise<void>((resolve) => {
      nextTurn(resolve)
    })
  }
}

function fakeClock() {
  jest.useFakeTimers({ doNotFake: ['setImmediate', 'nextTick', 'queueMicrotask'] })
}

afterEach(() => {
  for (const stop of stops.splice(0)) {
    stop()
  }
  setAuthToken(null)
  jest.useRealTimers()
})

describe('el canal de avisos', () => {
  it('abre una sola conexión por más escuchas que haya, y todas reciben el aviso', async () => {
    const channel = noticesChannel()
    setAuthToken('token-secreto')
    const first = listen()
    const second = listen()
    await connected(channel)
    expect(channel.connections[0]).toEqual({ url: 'http://localhost/api/v1/events', authorization: 'Bearer token-secreto' })

    channel.issue('orders', '{"id":2}')

    await waitFor(() => {
      expect(second).toEqual([{ type: 'orders', data: '{"id":2}' }])
    })
    expect(first).toEqual(second)
    expect(channel.connections).toHaveLength(1)
  })

  it('pasa de «conectando» a «en vivo» con el aviso ready, y avisa del cambio', async () => {
    const channel = noticesChannel()
    setAuthToken('t')
    const onStatus = jest.fn()
    stops.push(subscribeChannelStatus(onStatus))
    expect(currentChannelStatus()).toBeNull()

    listen()
    expect(currentChannelStatus()).toBe('connecting')
    await connected(channel)
    channel.issue('ready', READY)

    await waitFor(() => {
      expect(currentChannelStatus()).toBe('live')
    })
    expect(onStatus).toHaveBeenCalledTimes(2)
  })

  it('la conexión sigue mientras quede una escucha y se cierra con la última', async () => {
    fakeClock()
    const channel = noticesChannel()
    setAuthToken('t')
    const stopFirst = subscribeServerEvents(() => undefined)
    const stopSecond = subscribeServerEvents(() => undefined)
    await advance(0)

    stopFirst()
    expect(currentChannelStatus()).toBe('connecting')
    stopSecond()
    expect(currentChannelStatus()).toBeNull()

    // Cerrada a propósito: no reintenta.
    await advance(10_000)
    expect(channel.connections).toHaveLength(1)
  })

  it('sin sesión no abre nada, y se abre cuando llega el token', async () => {
    const channel = noticesChannel()
    listen()
    expect(currentChannelStatus()).toBeNull()
    expect(channel.connections).toHaveLength(0)

    setAuthToken('token-recuperado')

    await connected(channel)
    expect(channel.connections[0]?.authorization).toBe('Bearer token-recuperado')
  })

  it('con un token nuevo cierra la conexión y abre otra con él', async () => {
    const channel = noticesChannel()
    setAuthToken('viejo')
    listen()
    await connected(channel)

    setAuthToken('renovado')

    await connected(channel, 2)
    expect(channel.connections[1]?.authorization).toBe('Bearer renovado')
  })
})

describe('el canal de avisos cuando se corta', () => {
  it('queda «sin conexión» y reintenta a los tres segundos', async () => {
    fakeClock()
    const channel = noticesChannel()
    setAuthToken('t')
    const received = listen()
    await advance(0)
    channel.issue('ready', READY)
    await advance(0)

    channel.cut()
    await advance(2999)
    expect(currentChannelStatus()).toBe('offline')
    expect(channel.connections).toHaveLength(1)

    await advance(1)
    expect(channel.connections).toHaveLength(2)
    channel.issue('ready', READY)
    await advance(0)
    expect(currentChannelStatus()).toBe('live')
    // El segundo `ready` también llega: quien escucha sabe que hubo un corte.
    expect(received.map((event) => event.type)).toEqual(['ready', 'ready'])
  })

  it('con 401 o `forbidden` no reintenta: la credencial no va a mejorar sola', async () => {
    fakeClock()
    const channel = noticesChannel()
    channel.respondWith(401, 'unauthenticated')
    setAuthToken('vencido')
    listen()
    await advance(10_000)
    expect(channel.connections).toHaveLength(1)
    expect(currentChannelStatus()).toBe('offline')

    channel.respondWith(403, 'forbidden')
    setAuthToken('sin-permiso')
    await advance(10_000)
    expect(channel.connections).toHaveLength(2)
  })

  it('un error que no es de acceso sí se reintenta', async () => {
    fakeClock()
    const channel = noticesChannel()
    channel.respondWith(503, 'database_unavailable')
    setAuthToken('t')
    listen()
    await advance(0)
    expect(channel.connections).toHaveLength(1)

    await advance(3000)
    expect(channel.connections).toHaveLength(2)
  })
})
