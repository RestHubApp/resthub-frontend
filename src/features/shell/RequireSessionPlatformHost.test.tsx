import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals'
import { screen } from '@testing-library/react'

import { buildAccount, mountRoutes, PERMISSIONS_WAITER } from '#jest/harness'
import { currentHostname } from '@/services/currentHostname'
import { useSession } from '@/store/session'
import { RequireSession } from './RequireSession'

jest.mock('@/services/currentHostname', () => ({ currentHostname: jest.fn() }))

const hostname = jest.mocked(currentHostname)
const viteEnv = (): Record<string, unknown> => (globalThis as unknown as { __VITE_ENV__: Record<string, unknown> }).__VITE_ENV__
const KEY = 'VITE_TENANT_BASE_DOMAIN'
const NOTICE = 'La administración del sistema no se abre desde esta dirección.'
const PLATFORM_PATH = '/plataforma'

function openPlatform() {
  useSession.setState({ account: buildAccount(PERMISSIONS_WAITER), token: 't' })
  return mountRoutes(
    [{ element: <RequireSession permission="platform.restaurants.read" />, children: [{ path: PLATFORM_PATH, element: <p>Restaurantes de RestHub</p> }] }],
    PLATFORM_PATH,
  )
}

describe('RequireSession: rutas de plataforma y subdominios', () => {
  beforeEach(() => {
    viteEnv()[KEY] = 'resthubapp.com'
  })
  afterEach(() => {
    Reflect.deleteProperty(viteEnv(), KEY)
  })

  it('fuera de admin.<base> muestra el aviso con el enlace al acceso de la administración', () => {
    hostname.mockReturnValue('app.resthubapp.com')
    openPlatform()

    expect(screen.getByText(NOTICE)).toBeVisible()
    expect(screen.getByRole('link', { name: 'Ir a la administración del sistema' })).toHaveAttribute(
      'href',
      'https://admin.resthubapp.com/acceso',
    )
    expect(screen.queryByText('Restaurantes de RestHub')).not.toBeInTheDocument()
  })

  it('con la función apagada no bloquea la ruta', () => {
    Reflect.deleteProperty(viteEnv(), KEY)
    hostname.mockReturnValue('localhost')
    openPlatform()

    expect(screen.queryByText(NOTICE)).not.toBeInTheDocument()
  })
})
