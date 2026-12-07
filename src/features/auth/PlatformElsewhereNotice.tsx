import type { AccessTokenResponse } from '@/api/types'
import { FormMessage } from '@/components/FormMessage'
import { currentHostname } from '@/services/currentHostname'
import { isPlatformBlockedAt, platformLoginUrl } from '@/services/tenantHost'

/**
 * Aviso de que la administración del sistema entra por su propia dirección
 * (`admin.<base>`). Solo aparece si el acceso fue de una cuenta de plataforma
 * fuera de ese host: `useLogin` no le abre la sesión.
 */
export function PlatformElsewhereNotice({ response }: { readonly response: AccessTokenResponse | undefined }) {
  if (response?.kind !== 'platform' || !isPlatformBlockedAt(currentHostname())) return null
  return (
    <FormMessage tone="error">
      La administración del sistema entra por otra dirección.{' '}
      <a className="font-medium underline underline-offset-4" href={platformLoginUrl()}>
        Ir a la administración del sistema
      </a>
    </FormMessage>
  )
}
