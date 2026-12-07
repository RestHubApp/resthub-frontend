import { paths } from './paths'

/**
 * Direcciones por subdominio: cada local entra por `<slug>.<base>`, la
 * administración del sistema por `admin.<base>` y la entrada general por
 * `app.<base>`. La función se enciende al construir con
 * `VITE_TENANT_BASE_DOMAIN`; sin valor (local, vistas previas) todo sigue como
 * siempre, en un solo host.
 */

/** Subdominios que no son de un local. */
const RESERVED_LABELS: readonly string[] = ['app', 'admin', 'api', 'www']

/** El dominio base configurado, en minúsculas; vacío si la función está apagada. */
export function tenantBaseDomain(): string {
  return (import.meta.env.VITE_TENANT_BASE_DOMAIN ?? '').trim().toLowerCase()
}

/** Si la dirección por subdominios está encendida. */
export function isTenantModeOn(): boolean {
  return tenantBaseDomain() !== ''
}

/** El slug del local si `hostname` es `<una etiqueta>.<base>` y la etiqueta no está reservada; si no, `null`. */
export function restaurantSlugFromHost(hostname: string): string | null {
  const base = tenantBaseDomain()
  const host = hostname.trim().toLowerCase()
  const suffix = `.${base}`
  if (base === '' || !host.endsWith(suffix)) return null
  const label = host.slice(0, -suffix.length)
  if (label === '' || label.includes('.') || RESERVED_LABELS.includes(label)) return null
  return label
}

/** El host de la administración del sistema (`admin.<base>`); vacío con la función apagada. */
export function platformHost(): string {
  const base = tenantBaseDomain()
  return base === '' ? '' : `admin.${base}`
}

/** Si `hostname` es el de la administración del sistema. */
export function isPlatformHost(hostname: string): boolean {
  const host = platformHost()
  return host !== '' && hostname.trim().toLowerCase() === host
}

/** Si la administración del sistema no se puede usar en `hostname`: función encendida y otro host que `admin.<base>`. */
export function isPlatformBlockedAt(hostname: string): boolean {
  return isTenantModeOn() && !isPlatformHost(hostname)
}

/** El acceso de la administración del sistema (`https://admin.<base>/acceso`). */
export function platformLoginUrl(): string {
  return `https://${platformHost()}${paths.login}`
}

/** El acceso de la entrada general (`https://app.<base>/acceso`). */
export function generalLoginUrl(): string {
  return `https://app.${tenantBaseDomain()}${paths.login}`
}
