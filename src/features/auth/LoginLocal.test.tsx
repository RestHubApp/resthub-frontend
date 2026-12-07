import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals'
import { screen } from '@testing-library/react'

import { buildAccount, mountScreen, PERMISSIONS_WAITER, ErrorResponse, server } from '#jest/harness'
import { currentHostname } from '@/services/currentHostname'
import { useSession } from '@/store/session'
import { LoginView } from './LoginView'

jest.mock('@/services/currentHostname', () => ({ currentHostname: jest.fn() }))

const hostname = jest.mocked(currentHostname)
const viteEnv = (): Record<string, unknown> => (globalThis as unknown as { __VITE_ENV__: Record<string, unknown> }).__VITE_ENV__
const LOGIN = '/auth/login'
const LOCAL_HOST = 'elsaborcito.resthubapp.com'
const APP_HOST = 'app.resthubapp.com'
const TEST_EMAIL = 'ana@resthub.dev'
const EMAIL_LABEL = 'Correo'
const SECRET_LABEL = 'Contraseña'
const SIGN_IN = { name: 'Entrar' }
const PUBLIC_LOCAL = '/public/restaurants/elsaborcito'
// Contraseña de prueba, no una credencial real.
const TEST_SECRET = 'resthub123'

function openAccess(host: string) {
  hostname.mockReturnValue(host)
  const api = server()
  return { api, ...mountScreen(<LoginView />, { path: '/acceso' }) }
}

describe('LoginView en un host de local', () => {
  beforeEach(() => {
    viteEnv()['VITE_TENANT_BASE_DOMAIN'] = 'resthubapp.com'
  })
  afterEach(() => {
    delete viteEnv()['VITE_TENANT_BASE_DOMAIN']
  })

  it('muestra el nombre del local y manda su slug al entrar', async () => {
    const { api, user } = openAccess(LOCAL_HOST)
    api.on('get', PUBLIC_LOCAL, { name: 'El Saborcito', slug: 'elsaborcito' })
    const { kind, user: account, restaurant, permissions, preview } = buildAccount(PERMISSIONS_WAITER)
    api.on('post', LOGIN, { access_token: 't', token_type: 'bearer', expires_in: 3600, kind, user: account, restaurant, permissions, preview })

    expect(await screen.findByRole('heading', { name: 'Entrar a El Saborcito' })).toBeVisible()
    await user.type(screen.getByLabelText(EMAIL_LABEL), 'mesero@resthub.dev')
    await user.type(screen.getByLabelText(SECRET_LABEL), TEST_SECRET)
    await user.click(screen.getByRole('button', SIGN_IN))

    await screen.findByRole('status', { name: 'Ruta actual' })
    expect(api.calls('post', LOGIN)[0]?.body).toEqual({
      email: 'mesero@resthub.dev',
      password: TEST_SECRET,
      restaurant_slug: 'elsaborcito',
    })
  })

  it('con 404 avisa que no es un local, enlaza a la entrada general y no muestra el formulario', async () => {
    const { api } = openAccess(LOCAL_HOST)
    api.on('get', PUBLIC_LOCAL, new ErrorResponse(404, 'No existe'))

    expect(await screen.findByText('Esta dirección no corresponde a ningún local.')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Ir a la entrada general de RestHub' })).toHaveAttribute(
      'href',
      'https://app.resthubapp.com/acceso',
    )
    expect(screen.queryByLabelText(EMAIL_LABEL)).not.toBeInTheDocument()
  })

  it('en app.<base> no pide ningún local ni manda slug', async () => {
    const { api, user } = openAccess(APP_HOST)
    api.on('post', LOGIN, new ErrorResponse(401, 'Correo o contraseña incorrectos.'))

    expect(screen.getByRole('heading', { name: 'Iniciar sesión' })).toBeVisible()
    await user.type(screen.getByLabelText(EMAIL_LABEL), TEST_EMAIL)
    await user.type(screen.getByLabelText(SECRET_LABEL), TEST_SECRET)
    await user.click(screen.getByRole('button', SIGN_IN))

    await screen.findByText('Correo o contraseña incorrectos.')
    expect(api.calls('post', LOGIN)[0]?.body).toEqual({ email: TEST_EMAIL, password: TEST_SECRET })
  })

  it('una cuenta de plataforma que entra en app.<base> no abre sesión y ve el enlace a admin', async () => {
    const { api, user } = openAccess(APP_HOST)
    api.on('post', LOGIN, {
      access_token: 'token-plataforma',
      token_type: 'bearer',
      expires_in: 3600,
      kind: 'platform',
      admin: { id: 1, email: 'plataforma@resthub.dev', full_name: 'Equipo RestHub' },
      permissions: ['platform.restaurants.read'],
      preview: false,
    })

    await user.type(screen.getByLabelText(EMAIL_LABEL), 'plataforma@resthub.dev')
    await user.type(screen.getByLabelText(SECRET_LABEL), TEST_SECRET)
    await user.click(screen.getByRole('button', SIGN_IN))

    expect(await screen.findByRole('link', { name: 'Ir a la administración del sistema' })).toHaveAttribute(
      'href',
      'https://admin.resthubapp.com/acceso',
    )
    expect(useSession.getState().token).toBeNull()
  })
})
