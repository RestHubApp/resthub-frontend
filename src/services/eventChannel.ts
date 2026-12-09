import { currentAuthToken, subscribeAuthToken } from './apiCredentials'
import { isDenied } from './apiError'
import { apiUrl } from './apiRouting'
import { EventStreamError, readEventStream } from './eventStream'
import { logger } from './logger'

/** `connecting` al abrir, `live` con el canal activo, `offline` mientras reintenta. */
export type ChannelStatus = 'connecting' | 'live' | 'offline'

/** Un aviso del servidor: su tema y el dato que trae (el id de lo que cambió). */
export interface ServerEvent {
  readonly type: string
  readonly data: string
}

type EventListener = (event: ServerEvent) => void

// El mismo plazo que anuncia el servidor en el aviso `ready`.
const RETRY_MS = 3000

const channelLogger = logger.child({ module: 'realtime' })

// El canal de avisos del servidor (`GET /events`) es uno solo por pestaña,
// por más pantallas y avisos que lo escuchen: antes cada escucha abría su
// propia conexión (hasta cuatro en la caja) y cada una decidía por su cuenta
// cuándo dejar de reintentar.
const eventListeners = new Set<EventListener>()
const statusListeners = new Set<() => void>()
let status: ChannelStatus | null = null
let connection: { readonly controller: AbortController; timer: number | undefined } | null = null
let stopFollowingToken: (() => void) | null = null

function setStatus(next: ChannelStatus | null): void {
  if (status === next) {
    return
  }
  status = next
  for (const listener of statusListeners) {
    listener()
  }
}

function deliver(event: ServerEvent): void {
  if (event.type === 'ready') {
    setStatus('live')
  }
  for (const listener of eventListeners) {
    listener(event)
  }
}

function close(): void {
  connection?.controller.abort()
  window.clearTimeout(connection?.timer)
  connection = null
}

/**
 * Abre el canal con el token vigente, cerrando antes el anterior: se llama al
 * llegar la primera escucha y cada vez que cambia el token (al recuperarlo de
 * la cookie tras recargar, y con cada renovación).
 *
 * Si se corta, reintenta cada tres segundos. Un 401 o un 403 no se
 * reintentan: la credencial no va a mejorar sola, y el canal vuelve a abrirse
 * cuando llegue otra.
 */
function open(): void {
  close()
  const token = currentAuthToken()
  // eslint-disable-next-line security/detect-possible-timing-attacks -- compara con null, no con un secreto: el cliente no verifica credenciales
  if (token === null) {
    setStatus(null)
    return
  }
  const current: { readonly controller: AbortController; timer: number | undefined } = {
    controller: new AbortController(),
    timer: undefined,
  }
  connection = current
  setStatus('connecting')

  const retry = (error?: unknown): void => {
    if (current.controller.signal.aborted) {
      return
    }
    setStatus('offline')
    if (error instanceof EventStreamError && isDenied(error.code)) {
      return
    }
    channelLogger.warn({ err: error }, 'realtime.disconnected')
    current.timer = window.setTimeout(connect, RETRY_MS)
  }

  function connect(): void {
    readEventStream({ url: apiUrl('/events'), token: token ?? '', signal: current.controller.signal, onEvent: deliver }).then(() => {
      retry()
    }, retry)
  }

  connect()
}

/**
 * Escucha los avisos del servidor; devuelve cómo dejar de hacerlo.
 *
 * La conexión se abre con la primera escucha y se cierra con la última. El
 * aviso `ready` también llega: lo manda el servidor al conectar, y después de
 * un corte dice que pudo perderse algún aviso.
 */
export function subscribeServerEvents(listener: EventListener): () => void {
  eventListeners.add(listener)
  if (eventListeners.size === 1) {
    stopFollowingToken = subscribeAuthToken(open)
    open()
  }
  return () => {
    eventListeners.delete(listener)
    if (eventListeners.size === 0) {
      stopFollowingToken?.()
      stopFollowingToken = null
      close()
      setStatus(null)
    }
  }
}

/** Avisa cada vez que cambia el estado del canal (forma de `useSyncExternalStore`). */
export function subscribeChannelStatus(listener: () => void): () => void {
  statusListeners.add(listener)
  return () => {
    statusListeners.delete(listener)
  }
}

/** El estado del canal, o `null` si nadie lo escucha o no hay sesión. */
export function currentChannelStatus(): ChannelStatus | null {
  return status
}
