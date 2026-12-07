import { afterEach, beforeEach, describe, expect, it } from '@jest/globals'

import {
  generalLoginUrl,
  isPlatformBlockedAt,
  isPlatformHost,
  isTenantModeOn,
  platformHost,
  platformLoginUrl,
  restaurantSlugFromHost,
} from './tenantHost'

const LOCAL = 'elsaborcito.resthubapp.com'
const APP = 'app.resthubapp.com'
const ADMIN = 'admin.resthubapp.com'
const ENV_KEY = 'VITE_TENANT_BASE_DOMAIN'
const viteEnv = (): Record<string, unknown> => (globalThis as unknown as { __VITE_ENV__: Record<string, unknown> }).__VITE_ENV__

describe('direcciones por subdominio', () => {
  beforeEach(() => {
    viteEnv()[ENV_KEY] = 'resthubapp.com'
  })
  afterEach(() => {
    Reflect.deleteProperty(viteEnv(), ENV_KEY)
  })

  it('saca el slug de un host de local', () => {
    expect(restaurantSlugFromHost(LOCAL)).toBe('elsaborcito')
    expect(restaurantSlugFromHost('ElSaborcito.ResthubApp.com')).toBe('elsaborcito')
  })

  it.each(['app', 'admin', 'api', 'www'])('la etiqueta %s no es un local', (label) => {
    expect(restaurantSlugFromHost(`${label}.resthubapp.com`)).toBeNull()
  })

  it('no toma por local el dominio base, otro dominio ni varias etiquetas', () => {
    expect(restaurantSlugFromHost('resthubapp.com')).toBeNull()
    expect(restaurantSlugFromHost('elsaborcito.otro.com')).toBeNull()
    expect(restaurantSlugFromHost('a.b.resthubapp.com')).toBeNull()
    expect(restaurantSlugFromHost('xresthubapp.com')).toBeNull()
  })

  it('conoce el host de plataforma y las direcciones de acceso', () => {
    expect(platformHost()).toBe(ADMIN)
    expect(isPlatformHost(ADMIN)).toBe(true)
    expect(isPlatformHost(APP)).toBe(false)
    expect(platformLoginUrl()).toBe('https://admin.resthubapp.com/acceso')
    expect(generalLoginUrl()).toBe('https://app.resthubapp.com/acceso')
  })

  it('la plataforma está bloqueada en cualquier host menos admin', () => {
    expect(isPlatformBlockedAt(APP)).toBe(true)
    expect(isPlatformBlockedAt(LOCAL)).toBe(true)
    expect(isPlatformBlockedAt(ADMIN)).toBe(false)
  })

  it('sin la variable la función está apagada y nada se bloquea', () => {
    Reflect.deleteProperty(viteEnv(), ENV_KEY)

    expect(isTenantModeOn()).toBe(false)
    expect(restaurantSlugFromHost(LOCAL)).toBeNull()
    expect(platformHost()).toBe('')
    expect(isPlatformHost('')).toBe(false)
    expect(isPlatformBlockedAt('localhost')).toBe(false)
  })
})
